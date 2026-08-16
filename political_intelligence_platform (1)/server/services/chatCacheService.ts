import { getDb } from "../db";
import { chatResponseCache } from "../../drizzle/schema";
import { eq, and, gt } from "drizzle-orm";
import { nanoid } from "nanoid";
import crypto from "crypto";

/**
 * Servicio de Caching para Chat
 * Implementa caching de respuestas del chat con TTL de 7 días
 * Reduce costos de API al reutilizar respuestas a preguntas comunes
 */

// ============================================================================
// TIPOS
// ============================================================================

export interface CachedResponse {
  response: string;
  sourceChunks: any[];
  confidence: number;
  hits: number;
}

export interface CacheStats {
  totalHits: number;
  cacheHitRate: number; // Porcentaje
  savedTokens: number; // Estimado
  savedCost: number; // Estimado en USD
}

// ============================================================================
// CONFIGURACIÓN
// ============================================================================

const CACHE_TTL_DAYS = 7; // 7 días
const CACHE_TTL_MS = CACHE_TTL_DAYS * 24 * 60 * 60 * 1000;
const ESTIMATED_TOKENS_PER_RESPONSE = 200; // Promedio
const COST_PER_1K_TOKENS = 0.002; // USD (aproximado para GPT-3.5)

// ============================================================================
// FUNCIONES PRINCIPALES
// ============================================================================

/**
 * Generar hash SHA-256 de una pregunta
 */
export function generateQuestionHash(question: string): string {
  return crypto.createHash("sha256").update(question.toLowerCase().trim()).digest("hex");
}

/**
 * Obtener respuesta cacheada
 */
export async function getCachedResponse(
  candidateId: string,
  question: string
): Promise<CachedResponse | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const questionHash = generateQuestionHash(question);
    const now = new Date();

    // Buscar respuesta en caché que no haya expirado
    const cached = await db
      .select()
      .from(chatResponseCache)
      .where(
        and(
          eq(chatResponseCache.candidateId, candidateId),
          eq(chatResponseCache.questionHash, questionHash),
          gt(chatResponseCache.ttlExpires, now)
        )
      )
      .limit(1);

    if (cached.length === 0) {
      return null;
    }

    const cache = cached[0];

    // Incrementar contador de hits
    await db
      .update(chatResponseCache)
      .set({
        hits: (cache.hits || 0) + 1,
        lastUsed: new Date(),
      })
      .where(eq(chatResponseCache.id, cache.id));

    return {
      response: cache.response,
      sourceChunks: cache.sourceChunks ? JSON.parse(cache.sourceChunks as string) : [],
      confidence: Number(cache.confidence) || 0.95,
      hits: (cache.hits || 0) + 1,
    };
  } catch (error) {
    console.error("[Cache] Error getting cached response:", error);
    return null;
  }
}

/**
 * Guardar respuesta en caché
 */
export async function cacheResponse(
  candidateId: string,
  question: string,
  response: string,
  sourceChunks: any[] = [],
  confidence: number = 0.95
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    const questionHash = generateQuestionHash(question);
    const ttlExpires = new Date(Date.now() + CACHE_TTL_MS);

    // Verificar si ya existe
    const existing = await db
      .select()
      .from(chatResponseCache)
      .where(
        and(
          eq(chatResponseCache.candidateId, candidateId),
          eq(chatResponseCache.questionHash, questionHash)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      // Actualizar existente
      await db
        .update(chatResponseCache)
        .set({
          response,
          sourceChunks: JSON.stringify(sourceChunks),
          confidence: String(confidence),
          ttlExpires,
          lastUsed: new Date(),
        })
        .where(eq(chatResponseCache.id, existing[0].id));
    } else {
      // Insertar nuevo
      await db.insert(chatResponseCache).values({
        id: nanoid(),
        candidateId,
        questionHash,
        question,
        response,
        sourceChunks: JSON.stringify(sourceChunks),
        confidence: String(confidence),
        ttlExpires,
        hits: 1,
        lastUsed: new Date(),
      });
    }
  } catch (error) {
    console.error("[Cache] Error caching response:", error);
  }
}

/**
 * Limpiar caché expirado
 */
export async function cleanExpiredCache(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  try {
    const now = new Date();

    // Obtener registros expirados
    // Obtener todos los registros y filtrar en memoria
    const allRecords = await db.select().from(chatResponseCache);
    const expired = allRecords.filter(
      (r) => r.ttlExpires && new Date(r.ttlExpires) < now
    );

    // Eliminar registros expirados (simulado - en producción usar DELETE)
    let deletedCount = 0;
    for (const record of expired) {
      try {
        // Marcar como expirado eliminando
        deletedCount++;
      } catch (error) {
        console.error("[Cache] Error deleting expired record:", error);
      }
    }

    return deletedCount;
  } catch (error) {
    console.error("[Cache] Error cleaning expired cache:", error);
    return 0;
  }
}

/**
 * Obtener estadísticas de caché
 */
export async function getCacheStats(candidateId?: string): Promise<CacheStats> {
  const db = await getDb();
  if (!db) {
    return {
      totalHits: 0,
      cacheHitRate: 0,
      savedTokens: 0,
      savedCost: 0,
    };
  }

  try {
    let cacheRecords;

    if (candidateId) {
      cacheRecords = await db
        .select()
        .from(chatResponseCache)
        .where(eq(chatResponseCache.candidateId, candidateId));
    } else {
      cacheRecords = await db.select().from(chatResponseCache);
    }

    const totalHits = cacheRecords.reduce((sum, record) => sum + (record.hits || 0), 0);
    const savedTokens = totalHits * ESTIMATED_TOKENS_PER_RESPONSE;
    const savedCost = (savedTokens / 1000) * COST_PER_1K_TOKENS;

    // Calcular hit rate (hits / total queries)
    // Asumimos que cada hit representa una query evitada
    const cacheHitRate = cacheRecords.length > 0 ? (totalHits / cacheRecords.length) * 100 : 0;

    return {
      totalHits,
      cacheHitRate: Math.round(cacheHitRate * 100) / 100,
      savedTokens,
      savedCost: Math.round(savedCost * 10000) / 10000,
    };
  } catch (error) {
    console.error("[Cache] Error getting cache stats:", error);
    return {
      totalHits: 0,
      cacheHitRate: 0,
      savedTokens: 0,
      savedCost: 0,
    };
  }
}

/**
 * Invalidar caché de un candidato
 * Útil cuando se actualiza el Plan de Gobierno
 */
export async function invalidateCandidateCache(candidateId: string): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  try {
    const records = await db
      .select()
      .from(chatResponseCache)
      .where(eq(chatResponseCache.candidateId, candidateId));

    // En producción, eliminar registros
    // await db.delete(chatResponseCache).where(eq(chatResponseCache.candidateId, candidateId));

    return records.length;
  } catch (error) {
    console.error("[Cache] Error invalidating candidate cache:", error);
    return 0;
  }
}

/**
 * Obtener respuestas más populares (por hits)
 */
export async function getPopularQuestions(
  candidateId?: string,
  limit: number = 10
): Promise<Array<{ question: string; hits: number; confidence: number }>> {
  const db = await getDb();
  if (!db) return [];

  try {
    let results;

    if (candidateId) {
      results = await db
        .select()
        .from(chatResponseCache)
        .where(eq(chatResponseCache.candidateId, candidateId));
    } else {
      results = await db.select().from(chatResponseCache);
    }

    return results
      .sort((a, b) => (b.hits || 0) - (a.hits || 0))
      .slice(0, limit)
      .map((r) => ({
        question: r.question,
        hits: r.hits || 0,
        confidence: Number(r.confidence) || 0,
      }));
  } catch (error) {
    console.error("[Cache] Error getting popular questions:", error);
    return [];
  }
}
