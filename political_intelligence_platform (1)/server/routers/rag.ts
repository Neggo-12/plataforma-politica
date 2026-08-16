import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { generateRAGResponse, analyzeGovernmentPlan, calculateViabilityAndComplexity } from "../services/ragService";
import { getDb } from "../db";
import { chatConversations, chatMessages, governmentPlanAnalysis, governmentPlans } from "../../drizzle/schema";
import { nanoid } from "nanoid";
import { eq, and } from "drizzle-orm";
import { storagePut } from "../storage";

export const ragRouter = router({
  chat: publicProcedure
    .input(
      z.object({
        candidateId: z.string(),
        message: z.string(),
        conversationId: z.string().optional(),
        sessionId: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const { candidateId, message, conversationId, sessionId } = input;
        const newSessionId = sessionId || nanoid();

        let convId = conversationId;
        if (!convId) {
          const newConv = {
            id: nanoid(),
            candidateId,
            sessionId: newSessionId,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          await db.insert(chatConversations).values(newConv);
          convId = newConv.id;
        }

        const history = await db
          .select()
          .from(chatMessages)
          .where(eq(chatMessages.conversationId, convId));

        const conversationHistory = history.map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

        const response = await generateRAGResponse(candidateId, message, conversationHistory);

        await db.insert(chatMessages).values({
          id: nanoid(),
          conversationId: convId,
          role: "user",
          content: message,
          createdAt: new Date(),
        });

        await db.insert(chatMessages).values({
          id: nanoid(),
          conversationId: convId,
          role: "assistant",
          content: response.message,
          sourceChunks: JSON.stringify(response.sourceChunks),
          confidence: String(response.confidence),
          createdAt: new Date(),
        });

        return {
          conversationId: convId,
          sessionId: newSessionId,
          message: response.message,
          sourceChunks: response.sourceChunks,
          confidence: response.confidence,
          hasInformation: response.hasInformation,
        };
      } catch (error) {
        console.error("Error in chat mutation:", error);
        throw error;
      }
    }),

  getConversationHistory: publicProcedure
    .input(
      z.object({
        conversationId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const messages = await db
          .select()
          .from(chatMessages)
          .where(eq(chatMessages.conversationId, input.conversationId));

        return messages;
      } catch (error) {
        console.error("Error fetching conversation history:", error);
        throw error;
      }
    }),

  analyzeGovernmentPlan: publicProcedure
    .input(
      z.object({
        candidateId: z.string(),
        governmentPlanId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const { candidateId, governmentPlanId } = input;

        const existingAnalysis = await db
          .select()
          .from(governmentPlanAnalysis)
          .where(
            and(
              eq(governmentPlanAnalysis.governmentPlanId, governmentPlanId),
              eq(governmentPlanAnalysis.candidateId, candidateId)
            )
          )
          .limit(1);

        if (existingAnalysis.length > 0) {
          return existingAnalysis[0];
        }

        const analysis = await analyzeGovernmentPlan(candidateId, governmentPlanId);
        const { viability, complexity } = calculateViabilityAndComplexity(analysis);

        const analysisRecord = {
          id: nanoid(),
          governmentPlanId,
          candidateId,
          summary: analysis["social"] || "Sin resumen disponible",
          economyAnalysis: analysis["economy"],
          healthAnalysis: analysis["health"],
          educationAnalysis: analysis["education"],
          securityAnalysis: analysis["security"],
          infrastructureAnalysis: analysis["infrastructure"],
          environmentAnalysis: analysis["environment"],
          socialAnalysis: analysis["social"],
          viability: String(viability),
          complexity: String(complexity),
          keyHighlights: JSON.stringify([
            "Análisis completado exitosamente",
            `Viabilidad: ${viability}/10`,
            `Complejidad: ${complexity}/10`,
          ]),
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        await db.insert(governmentPlanAnalysis).values([analysisRecord]);

        return analysisRecord;
      } catch (error) {
        console.error("Error analyzing government plan:", error);
        throw error;
      }
    }),

  getGovernmentPlanAnalysis: publicProcedure
    .input(
      z.object({
        governmentPlanId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const analysis = await db
          .select()
          .from(governmentPlanAnalysis)
          .where(eq(governmentPlanAnalysis.governmentPlanId, input.governmentPlanId))
          .limit(1);

        return analysis[0] || null;
      } catch (error) {
        console.error("Error fetching government plan analysis:", error);
        throw error;
      }
    }),

  uploadGovernmentPlan: publicProcedure
    .input(
      z.object({
        candidateId: z.number(),
        fileName: z.string(),
        fileContent: z.string(), // base64
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const { candidateId, fileName, fileContent } = input;

        // Convertir base64 a buffer
        const buffer = Buffer.from(fileContent.split(',')[1], 'base64');

        // Validar tamaño
        const maxSize = 20 * 1024 * 1024; // 20MB
        if (buffer.length > maxSize) {
          throw new Error('El archivo excede el tamaño máximo de 20MB');
        }

        // Subir a storage
        const { url, key } = await storagePut(
          `government-plans/${candidateId}/${nanoid()}-${fileName}`,
          buffer,
          'application/pdf'
        );

        // Crear registro en BD con estado 'processing'
        const planRecord = {
          id: nanoid(),
          candidateId: String(candidateId),
          title: fileName,
          description: `Plan de Gobierno subido el ${new Date().toLocaleDateString()}`,
          fileUrl: url,
          fileKey: key,
          status: 'processing' as const,
          uploadedAt: new Date(),
          processedAt: null,
        };

        await db.insert(governmentPlans).values([planRecord]);

        return {
          id: planRecord.id,
          status: 'processing',
          message: 'PDF subido exitosamente. Procesando con IA...',
          title: planRecord.title,
        };
      } catch (error: unknown) {
        console.error('Error uploading government plan:', error);
        const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
        throw new Error(`Error al subir el plan: ${errorMessage}`);
      }
    }),
});
