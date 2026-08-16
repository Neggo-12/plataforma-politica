import { invokeLLM } from "../_core/llm";
import { getDb } from "../db";
import { documentChunks, chatMessages } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

/**
 * Interfaz para un resultado de búsqueda
 */
export interface SearchResult {
  chunkId: string;
  content: string;
  category?: string | null;
  relevanceScore: number;
}

/**
 * Interfaz para la respuesta del chatbot
 */
export interface ChatbotResponse {
  message: string;
  sourceChunks: SearchResult[];
  confidence: number;
  hasInformation: boolean;
}

/**
 * Busca chunks de documento relevantes a una consulta
 * Utiliza búsqueda de texto simple (en producción usar embeddings)
 * @param candidateId ID del candidato
 * @param query Consulta del usuario
 * @param topK Número de resultados a retornar
 * @returns Array de chunks relevantes
 */
export async function searchRelevantChunks(
  candidateId: string,
  query: string,
  topK: number = 5
): Promise<SearchResult[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    // Obtener todos los chunks del candidato
    const chunks = await db
      .select()
      .from(documentChunks)
      .where(eq(documentChunks.candidateId, candidateId));

    // Calcular relevancia basada en coincidencias de palabras clave
    const queryWords = query.toLowerCase().split(/\s+/);

    const scoredChunks = chunks
      .map((chunk) => {
        const contentLower = chunk.content.toLowerCase();
        const matchCount = queryWords.filter((word) => contentLower.includes(word)).length;
        const relevanceScore = matchCount / queryWords.length;

        return {
          chunkId: chunk.id,
          content: chunk.content,
          category: chunk.category,
          relevanceScore,
        };
      })
      .filter((result) => result.relevanceScore > 0)
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, topK);

    return scoredChunks;
  } catch (error) {
    console.error("Error searching chunks:", error);
    throw error;
  }
}

/**
 * Construye el contexto para el LLM basado en chunks relevantes
 * @param chunks Chunks relevantes encontrados
 * @returns String de contexto formateado
 */
function buildContext(chunks: SearchResult[]): string {
  if (chunks.length === 0) {
    return "No se encontró información relevante en los documentos del candidato.";
  }

  const contextParts = chunks.map((chunk, index) => {
    return `[Fuente ${index + 1} - ${chunk.category || "General"}]:\n${chunk.content}\n`;
  });

  return contextParts.join("\n---\n");
}

/**
 * Genera una respuesta del chatbot usando RAG
 * Implementa reglas estrictas para evitar alucinaciones
 * @param candidateId ID del candidato
 * @param userMessage Mensaje del usuario
 * @param conversationHistory Historial de conversación anterior
 * @returns Respuesta del chatbot con fuentes
 */
export async function generateRAGResponse(
  candidateId: string,
  userMessage: string,
  conversationHistory: Array<{ role: string; content: string }> = []
): Promise<ChatbotResponse> {
  try {
    // Buscar chunks relevantes
    const relevantChunks = await searchRelevantChunks(candidateId, userMessage);

    // Construir contexto
    const context = buildContext(relevantChunks);
    const hasInformation = relevantChunks.length > 0;

    // Prompt engineering seguro para evitar alucinaciones
    const systemPrompt = `Eres un asistente de información política neutral e imparcial para Colombia.
Tu rol es responder preguntas sobre los planes de gobierno y propuestas de candidatos.

REGLAS CRÍTICAS:
1. Solo responde basándote en la información proporcionada en el contexto.
2. Si la información no está disponible en el contexto, responde: "Información no disponible en las fuentes oficiales."
3. NUNCA inventes, especules u opines sobre información no contenida en los documentos.
4. Mantén neutralidad política absoluta.
5. Cita las fuentes cuando uses información del contexto.
6. Si hay múltiples interpretaciones, presenta todas de forma neutral.

CONTEXTO DE DOCUMENTOS DISPONIBLES:
${context}

Si el usuario pregunta algo que no está en el contexto anterior, debes responder que la información no está disponible.`;

    // Construir historial de conversación
    const messages = [
      ...conversationHistory.map((msg) => ({
        role: msg.role as "user" | "assistant" | "system",
        content: msg.content,
      })),
      {
        role: "user" as const,
        content: userMessage,
      },
    ];

    // Llamar al LLM
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        ...messages,
      ],
    });

    const assistantMessage =
      (typeof response.choices[0]?.message?.content === "string"
        ? response.choices[0]?.message?.content
        : String(response.choices[0]?.message?.content)) || "No se pudo generar una respuesta.";

    // Calcular confianza basada en cantidad de fuentes
    const confidence = Math.min(1, (relevantChunks.length / 5) * 0.8 + 0.2);

    return {
      message: assistantMessage,
      sourceChunks: relevantChunks,
      confidence,
      hasInformation,
    };
  } catch (error) {
    console.error("Error generating RAG response:", error);
    return {
      message: "Ocurrió un error al procesar tu pregunta. Por favor, intenta de nuevo.",
      sourceChunks: [],
      confidence: 0,
      hasInformation: false,
    };
  }
}

/**
 * Analiza un Plan de Gobierno y genera un resumen por categorías
 * @param candidateId ID del candidato
 * @param governmentPlanId ID del plan de gobierno
 * @returns Análisis estructurado del plan
 */
export async function analyzeGovernmentPlan(
  candidateId: string,
  governmentPlanId: string
): Promise<Record<string, string>> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Obtener chunks del plan
    const chunks = await db
      .select()
      .from(documentChunks)
      .where(
        and(
          eq(documentChunks.candidateId, candidateId),
          eq(documentChunks.governmentPlanId, governmentPlanId)
        )
      );

    const categories = ["economy", "health", "education", "security", "infrastructure", "environment", "social"];
    const analysis: Record<string, string> = {};

    for (const category of categories) {
      const categoryChunks = chunks
        .filter((chunk) => chunk.category === category)
        .map((chunk) => chunk.content)
        .join("\n");

      if (categoryChunks.length > 0) {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `Eres un analista político neutral. Analiza el siguiente texto sobre propuestas de ${category} y proporciona un resumen conciso (máximo 150 palabras) de las principales propuestas.`,
            },
            {
              role: "user",
              content: categoryChunks,
            },
          ],
        });

        analysis[category] =
          (typeof response.choices[0]?.message?.content === "string"
            ? response.choices[0]?.message?.content
            : String(response.choices[0]?.message?.content)) || "Sin información disponible";
      } else {
        analysis[category] = "No hay propuestas específicas en esta categoría.";
      }
    }

    return analysis;
  } catch (error) {
    console.error("Error analyzing government plan:", error);
    throw error;
  }
}

/**
 * Calcula puntuaciones de viabilidad y complejidad del plan
 * @param planAnalysis Análisis del plan por categorías
 * @returns Objeto con puntuaciones de viabilidad y complejidad
 */
export function calculateViabilityAndComplexity(
  planAnalysis: Record<string, string>
): { viability: number; complexity: number } {
  // Palabras clave para viabilidad
  const viabilityKeywords = [
    "implementable",
    "realista",
    "factible",
    "posible",
    "viable",
    "práctico",
    "concreto",
  ];
  const complexityKeywords = [
    "complejo",
    "difícil",
    "desafiante",
    "multifacético",
    "integrado",
    "coordinado",
    "ambicioso",
  ];

  let viabilityScore = 0;
  let complexityScore = 0;
  let totalWords = 0;

  for (const analysis of Object.values(planAnalysis)) {
    const words = analysis.toLowerCase().split(/\s+/);
    totalWords += words.length;

    const viabilityMatches = words.filter((word) => viabilityKeywords.some((kw) => word.includes(kw))).length;
    const complexityMatches = words.filter((word) => complexityKeywords.some((kw) => word.includes(kw))).length;

    viabilityScore += viabilityMatches;
    complexityScore += complexityMatches;
  }

  // Normalizar a escala 0-10
  const viability = totalWords > 0 ? Math.min(10, (viabilityScore / totalWords) * 50) : 5;
  const complexity = totalWords > 0 ? Math.min(10, (complexityScore / totalWords) * 50) : 5;

  return {
    viability: Math.round(viability * 10) / 10,
    complexity: Math.round(complexity * 10) / 10,
  };
}
