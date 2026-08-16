import { nanoid } from "nanoid";
import { getDb } from "../db";
import { auditLogs } from "../../drizzle/schema";
import type { InsertAuditLog } from "../../drizzle/schema";

export interface AuditLogInput {
  userId: number;
  actionType: "CREATE" | "UPDATE" | "DELETE" | "VIEW";
  entityType: "candidate" | "party" | "promise" | "investigation" | "user";
  entityId: string;
  dataBeforeJson?: Record<string, unknown>;
  dataAfterJson?: Record<string, unknown>;
  sourceJustification: string;
  sourceUrl?: string;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Servicio de auditoría transparente para gobernanza de datos
 * Registra todas las acciones de data_editors en la BD
 */
export class AuditService {
  /**
   * Registra una acción en el audit log
   * Obligatorio para cualquier creación, edición o eliminación de datos políticos
   */
  static async logAction(input: AuditLogInput): Promise<void> {
    const db = await getDb();
    if (!db) {
      console.warn("[Audit] Database not available");
      return;
    }

    try {
      const auditEntry: InsertAuditLog = {
        id: nanoid(36),
        userId: input.userId,
        actionType: input.actionType,
        entityType: input.entityType,
        entityId: input.entityId,
        dataBeforeJson: input.dataBeforeJson ? JSON.stringify(input.dataBeforeJson) : null,
        dataAfterJson: input.dataAfterJson ? JSON.stringify(input.dataAfterJson) : null,
        sourceJustification: input.sourceJustification,
        sourceUrl: input.sourceUrl,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      };

      await db.insert(auditLogs).values(auditEntry);
      console.log(`[Audit] Logged ${input.actionType} action on ${input.entityType}:${input.entityId}`);
    } catch (error) {
      console.error("[Audit] Failed to log action:", error);
      throw error;
    }
  }

  /**
   * Obtiene logs de auditoría con filtros opcionales
   * Solo accesible por master_admin
   */
  static async getLogs(filters?: {
    userId?: number;
    actionType?: string;
    entityType?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }) {
    const db = await getDb();
    if (!db) {
      console.warn("[Audit] Database not available");
      return [];
    }

    try {
      const results = await db
        .select()
        .from(auditLogs)
        .limit(filters?.limit || 100)
        .offset(filters?.offset || 0);

      // Filtrar en memoria si es necesario
      let filtered = results;
      if (filters?.userId) {
        filtered = filtered.filter((log) => log.userId === filters.userId);
      }
      if (filters?.actionType) {
        filtered = filtered.filter((log) => log.actionType === filters.actionType);
      }
      if (filters?.entityType) {
        filtered = filtered.filter((log) => log.entityType === filters.entityType);
      }

      return filtered;
    } catch (error) {
      console.error("[Audit] Failed to fetch logs:", error);
      return [];
    }
  }

  /**
   * Obtiene estadísticas de auditoría
   */
  static async getStats(days: number = 7) {
    const db = await getDb();
    if (!db) {
      console.warn("[Audit] Database not available");
      return null;
    }

    try {
      const logs = await db.select().from(auditLogs);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const recentLogs = logs.filter((log) => log.createdAt >= startDate);

      const stats = {
        totalLogs: logs.length,
        logsInPeriod: recentLogs.length,
        actionCounts: {
          CREATE: recentLogs.filter((l) => l.actionType === "CREATE").length,
          UPDATE: recentLogs.filter((l) => l.actionType === "UPDATE").length,
          DELETE: recentLogs.filter((l) => l.actionType === "DELETE").length,
          VIEW: recentLogs.filter((l) => l.actionType === "VIEW").length,
        },
        entityCounts: {
          candidate: recentLogs.filter((l) => l.entityType === "candidate").length,
          party: recentLogs.filter((l) => l.entityType === "party").length,
          promise: recentLogs.filter((l) => l.entityType === "promise").length,
          investigation: recentLogs.filter((l) => l.entityType === "investigation").length,
          user: recentLogs.filter((l) => l.entityType === "user").length,
        },
        uniqueUsers: new Set(recentLogs.map((l) => l.userId)).size,
      };

      return stats;
    } catch (error) {
      console.error("[Audit] Failed to get stats:", error);
      return null;
    }
  }
}
