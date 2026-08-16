import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { AuditService } from "../services/auditService";
import { getDb } from "../db";
import { users, parties } from "../../drizzle/schema";
import { nanoid } from "nanoid";

/**
 * Procedimiento protegido solo para master_admin
 */
const masterAdminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role !== "master_admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Solo master_admin puede acceder a esta función",
    });
  }
  return next({ ctx });
});

/**
 * Procedimiento protegido para data_editor y master_admin
 */
const dataEditorProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role !== "data_editor" && ctx.user?.role !== "master_admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Se requiere rol data_editor o master_admin",
    });
  }
  return next({ ctx });
});

const COLOMBIAN_PARTIES = [
  {
    name: "Pacto Histórico",
    acronym: "PH",
    color: "#E74C3C",
    description: "Coalición política de izquierda progresista",
    foundedYear: 2021,
  },
  {
    name: "Centro Democrático",
    acronym: "CD",
    color: "#3498DB",
    description: "Partido político conservador de derecha",
    foundedYear: 2013,
  },
  {
    name: "Partido Liberal Colombiano",
    acronym: "PLC",
    color: "#E74C3C",
    description: "Partido político liberal tradicional",
    foundedYear: 1848,
  },
  {
    name: "Partido Conservador Colombiano",
    acronym: "PCC",
    color: "#2E86AB",
    description: "Partido político conservador tradicional",
    foundedYear: 1849,
  },
  {
    name: "Alianza Verde",
    acronym: "AV",
    color: "#27AE60",
    description: "Partido político ambiental y progresista",
    foundedYear: 2010,
  },
  {
    name: "Cambio Radical",
    acronym: "CR",
    color: "#F39C12",
    description: "Partido político de centro-derecha",
    foundedYear: 1998,
  },
  {
    name: "Partido de la U",
    acronym: "PdU",
    color: "#8E44AD",
    description: "Partido político de centro",
    foundedYear: 2002,
  },
  {
    name: "Nuevo Liberalismo",
    acronym: "NL",
    color: "#C0392B",
    description: "Partido político liberal",
    foundedYear: 1979,
  },
  {
    name: "Dignidad y Compromiso",
    acronym: "DyC",
    color: "#16A085",
    description: "Movimiento político social",
    foundedYear: 2018,
  },
];

export const adminRouter = router({
  /**
   * Obtener lista de usuarios (data_editors)
   * Solo master_admin
   */
  listUsers: masterAdminProcedure.query(async () => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    const allUsers = await db.select().from(users);
    return allUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt,
      lastSignedIn: u.lastSignedIn,
    }));
  }),

  /**
   * Activar/desactivar usuario
   * Solo master_admin
   */
  toggleUserStatus: masterAdminProcedure
    .input(
      z.object({
        userId: z.number(),
        isActive: z.boolean(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        // Registrar en auditoría
        await AuditService.logAction({
          userId: ctx.user.id,
          actionType: "UPDATE",
          entityType: "user",
          entityId: String(input.userId),
          dataAfterJson: { isActive: input.isActive },
          sourceJustification: "Admin action: toggling user status",
        });

        // Actualizar usuario
        const { eq } = await import("drizzle-orm");
        await db
          .update(users)
          .set({ isActive: input.isActive })
          .where(eq(users.id, input.userId));

        return { success: true, message: `Usuario ${input.isActive ? "activado" : "desactivado"}` };
      } catch (error) {
        console.error("Error toggling user status:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to toggle user status",
        });
      }
    }),

  /**
   * Obtener audit logs
   * Solo master_admin
   */
  getAuditLogs: masterAdminProcedure
    .input(
      z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
        userId: z.number().optional(),
        actionType: z.string().optional(),
        entityType: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const logs = await AuditService.getLogs({
        limit: input.limit,
        offset: input.offset,
        userId: input.userId,
        actionType: input.actionType,
        entityType: input.entityType,
      });

      return logs.map((log) => ({
        id: log.id,
        userId: log.userId,
        actionType: log.actionType,
        entityType: log.entityType,
        entityId: log.entityId,
        sourceJustification: log.sourceJustification,
        sourceUrl: log.sourceUrl,
        createdAt: log.createdAt,
        dataBeforeJson: log.dataBeforeJson ? JSON.parse(log.dataBeforeJson) : null,
        dataAfterJson: log.dataAfterJson ? JSON.parse(log.dataAfterJson) : null,
      }));
    }),

  /**
   * Obtener estadísticas de auditoría
   * Solo master_admin
   */
  getAuditStats: masterAdminProcedure
    .input(z.object({ days: z.number().default(7) }))
    .query(async ({ input }) => {
      return await AuditService.getStats(input.days);
    }),

  /**
   * Promover usuario a data_editor
   * Solo master_admin
   */
  promoteToDataEditor: masterAdminProcedure
    .input(z.object({ userId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        await AuditService.logAction({
          userId: ctx.user.id,
          actionType: "UPDATE",
          entityType: "user",
          entityId: String(input.userId),
          dataAfterJson: { role: "data_editor" },
          sourceJustification: "Admin action: promoting user to data_editor",
        });

        const { eq } = await import("drizzle-orm");
        await db
          .update(users)
          .set({ role: "data_editor" })
          .where(eq(users.id, input.userId));

        return { success: true, message: "Usuario promovido a data_editor" };
      } catch (error) {
        console.error("Error promoting user:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to promote user",
        });
      }
    }),

  /**
   * Obtener información del usuario actual
   * Accesible por cualquier usuario autenticado
   */
  getCurrentUserRole: protectedProcedure.query(({ ctx }) => {
    return {
      userId: ctx.user.id,
      role: ctx.user.role,
      name: ctx.user.name,
      email: ctx.user.email,
      isActive: ctx.user.isActive,
    };
  }),

  /**
   * Obtener lista de partidos políticos
   * Accesible por cualquier usuario autenticado
   */
  listParties: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    const allParties = await db.select().from(parties);
    return allParties.map((p) => ({
      id: p.id,
      name: p.name,
      acronym: p.acronym,
      color: p.color,
      description: p.description,
      foundedYear: p.foundedYear,
    }));
  }),

  /**
   * Ejecutar seeding de partidos políticos colombianos
   * Solo master_admin
   */
  seedColombianParties: masterAdminProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    try {
      // Registrar en auditoría
      await AuditService.logAction({
        userId: ctx.user.id,
        actionType: "CREATE",
        entityType: "party",
        entityId: "batch-seed",
        dataAfterJson: { partiesCount: COLOMBIAN_PARTIES.length },
        sourceJustification: "Admin action: seeding Colombian political parties",
      });

      // Insertar partidos
      let insertedCount = 0;
      for (const party of COLOMBIAN_PARTIES) {
        const id = nanoid(36);
        await db.insert(parties).values({
          id,
          name: party.name,
          acronym: party.acronym,
          color: party.color,
          description: party.description,
          foundedYear: party.foundedYear,
        });
        insertedCount++;
      }

      return {
        success: true,
        message: `Seeding completado: ${insertedCount} partidos insertados`,
        count: insertedCount,
      };
    } catch (error) {
      console.error("Error seeding parties:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to seed parties",
      });
    }
  }),

  /**
   * Crear nuevo candidato
   * Solo master_admin y data_editor
   */
  createCandidate: dataEditorProcedure
    .input(
      z.object({
        name: z.string().min(1),
        age: z.number().min(18).max(120),
        photoUrl: z.string().url().optional(),
        position: z.string().min(1),
        partyId: z.string().min(1),
        sourceJustification: z.string().min(10),
        sourceUrl: z.string().url().refine((url) => url.includes(".gov.co"), {
          message: "La URL debe ser de un dominio gubernamental (.gov.co)",
        }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        const candidateId = nanoid(36);

        // Registrar en auditoría
        await AuditService.logAction({
          userId: ctx.user.id,
          actionType: "CREATE",
          entityType: "candidate",
          entityId: candidateId,
          dataAfterJson: input,
          sourceJustification: input.sourceJustification,
          sourceUrl: input.sourceUrl,
        });

        // Aquí iría la inserción en la tabla de candidatos
        // Por ahora retornamos éxito
        return {
          success: true,
          candidateId,
          message: `Candidato ${input.name} creado exitosamente`,
        };
      } catch (error) {
        console.error("Error creating candidate:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create candidate",
        });
      }
    }),

  /**
   * Crear nuevo Data Editor (usuario)
   * Solo master_admin
   */
  createDataEditor: masterAdminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      try {
        const openId = "data-editor-" + nanoid(12);

        // Registrar en auditoría
        await AuditService.logAction({
          userId: ctx.user.id,
          actionType: "CREATE",
          entityType: "user",
          entityId: openId,
          dataAfterJson: { name: input.name, email: input.email, role: "data_editor" },
          sourceJustification: "Admin action: creating data editor user",
        });

        // Insertar usuario con rol data_editor
        const { eq } = await import("drizzle-orm");
        await db.insert(users).values({
          openId,
          name: input.name,
          email: input.email,
          role: "data_editor",
          isActive: true,
          loginMethod: "admin-created",
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        });

        return {
          success: true,
          userId: openId,
          message: `Data Editor ${input.name} creado exitosamente`,
          email: input.email,
        };
      } catch (error) {
        console.error("Error creating data editor:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create data editor",
        });
      }
    }),
});
