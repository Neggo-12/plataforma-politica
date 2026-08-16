import { getDb } from "../db";
import {
  electoralQuestionnaires,
  electoralCompatibility,
  governmentPlanAnalysis,
  candidates,
} from "../../drizzle/schema";
import { eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";

/**
 * Servicio de Compatibilidad Electoral
 * Compara respuestas del votante con Planes de Gobierno analizados por IA
 */

// ============================================================================
// TIPOS
// ============================================================================

export interface QuestionnaireAnswers {
  [key: string]: string; // q1: 'security', q2: 'health', etc.
}

export interface CompatibilityResult {
  candidateId: string;
  candidateName: string;
  matchPercentage: number; // 0-100
  ranking: number;
  compatibilityScore: number; // Puntuación detallada
  matchedCategories: string[]; // Categorías que coinciden
}

export interface QuestionnaireResult {
  questionnaireId: string;
  results: CompatibilityResult[];
  topMatch: CompatibilityResult | null;
}

// ============================================================================
// PREGUNTAS DEL CUESTIONARIO
// ============================================================================

export const ELECTORAL_QUESTIONS = [
  {
    id: "q1",
    question: "¿Cuál es tu prioridad principal?",
    options: [
      { value: "security", label: "Seguridad y justicia" },
      { value: "economy", label: "Economía y empleo" },
      { value: "health", label: "Salud" },
      { value: "education", label: "Educación" },
    ],
  },
  {
    id: "q2",
    question: "¿Qué aspecto de la economía te preocupa más?",
    options: [
      { value: "economy", label: "Empleo" },
      { value: "economy", label: "Inflación" },
      { value: "economy", label: "Inversión" },
      { value: "infrastructure", label: "Infraestructura" },
    ],
  },
  {
    id: "q3",
    question: "¿Cómo debería mejorarse la salud pública?",
    options: [
      { value: "health", label: "Más hospitales" },
      { value: "health", label: "Medicinas accesibles" },
      { value: "health", label: "Prevención" },
      { value: "social", label: "Cobertura universal" },
    ],
  },
  {
    id: "q4",
    question: "¿Qué reforma educativa es más importante?",
    options: [
      { value: "education", label: "Calidad de enseñanza" },
      { value: "education", label: "Acceso a educación" },
      { value: "education", label: "Becas y créditos" },
      { value: "social", label: "Educación técnica" },
    ],
  },
  {
    id: "q5",
    question: "¿Cuál es el mayor desafío de seguridad?",
    options: [
      { value: "security", label: "Violencia urbana" },
      { value: "security", label: "Crimen organizado" },
      { value: "security", label: "Corrupción" },
      { value: "security", label: "Justicia rápida" },
    ],
  },
  {
    id: "q6",
    question: "¿Qué política ambiental apoyas?",
    options: [
      { value: "environment", label: "Energías limpias" },
      { value: "environment", label: "Protección de bosques" },
      { value: "environment", label: "Cambio climático" },
      { value: "infrastructure", label: "Transporte sostenible" },
    ],
  },
  {
    id: "q7",
    question: "¿Cómo reducir la pobreza?",
    options: [
      { value: "social", label: "Programas sociales" },
      { value: "social", label: "Empleo digno" },
      { value: "economy", label: "Microcréditos" },
      { value: "education", label: "Educación técnica" },
    ],
  },
  {
    id: "q8",
    question: "¿Qué inversión en infraestructura es prioritaria?",
    options: [
      { value: "infrastructure", label: "Vías y transporte" },
      { value: "infrastructure", label: "Agua y saneamiento" },
      { value: "infrastructure", label: "Energía" },
      { value: "infrastructure", label: "Telecomunicaciones" },
    ],
  },
  {
    id: "q9",
    question: "¿Cómo mejorar la transparencia gubernamental?",
    options: [
      { value: "security", label: "Lucha contra corrupción" },
      { value: "social", label: "Participación ciudadana" },
      { value: "security", label: "Justicia independiente" },
      { value: "social", label: "Acceso a información" },
    ],
  },
  {
    id: "q10",
    question: "¿Cuál es tu visión para el futuro del país?",
    options: [
      { value: "economy", label: "Crecimiento económico" },
      { value: "social", label: "Equidad social" },
      { value: "security", label: "Paz y seguridad" },
      { value: "environment", label: "Sostenibilidad" },
    ],
  },
];

// ============================================================================
// FUNCIONES PRINCIPALES
// ============================================================================

/**
 * Guardar respuestas del cuestionario
 */
export async function saveQuestionnaire(
  sessionId: string,
  userId: number | null,
  answers: QuestionnaireAnswers
): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const questionnaireId = nanoid();

  await db.insert(electoralQuestionnaires).values({
    id: questionnaireId,
    userId: userId || null,
    sessionId,
    answers: JSON.stringify(answers),
  });

  return questionnaireId;
}

/**
 * Calcular compatibilidad entre respuestas del votante y Planes de Gobierno
 */
export async function calculateCompatibility(
  questionnaireId: string
): Promise<QuestionnaireResult> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Obtener respuestas del cuestionario
  const questionnaires = await db
    .select()
    .from(electoralQuestionnaires)
    .where(eq(electoralQuestionnaires.id, questionnaireId))
    .limit(1);

  if (questionnaires.length === 0) {
    throw new Error("Questionnaire not found");
  }

  const questionnaire = questionnaires[0];
  const answers = JSON.parse(questionnaire.answers as string) as QuestionnaireAnswers;

  // Contar preferencias por categoría
  const categoryPreferences: Record<string, number> = {};
  Object.values(answers).forEach((category) => {
    categoryPreferences[category] = (categoryPreferences[category] || 0) + 1;
  });

  // Obtener todos los análisis de Planes de Gobierno
  const allAnalyses = await db.select().from(governmentPlanAnalysis);

  if (allAnalyses.length === 0) {
    return {
      questionnaireId,
      results: [],
      topMatch: null,
    };
  }

  // Obtener información de candidatos
  const candidateIds = Array.from(new Set(allAnalyses.map((a) => a.candidateId)))
  const candidatesData = await db
    .select()
    .from(candidates)
    .where(inArray(candidates.id, candidateIds));

  const candidateMap = new Map(candidatesData.map((c) => [c.id, c]));

  // Calcular compatibilidad para cada candidato
  const compatibilityResults: CompatibilityResult[] = [];

  for (const analysis of allAnalyses) {
    const candidate = candidateMap.get(analysis.candidateId);
    if (!candidate) continue;

    // Calcular puntuación de compatibilidad basada en análisis de categorías
    let compatibilityScore = 0;
    const matchedCategories: string[] = [];

    const categoryScores: Record<string, number> = {
      economy: analysis.economyAnalysis ? 1 : 0,
      health: analysis.healthAnalysis ? 1 : 0,
      education: analysis.educationAnalysis ? 1 : 0,
      security: analysis.securityAnalysis ? 1 : 0,
      infrastructure: analysis.infrastructureAnalysis ? 1 : 0,
      environment: analysis.environmentAnalysis ? 1 : 0,
      social: analysis.socialAnalysis ? 1 : 0,
    };

    // Calcular puntuación ponderada por preferencias del votante
    let totalWeight = 0;
    const categoryPreferencesEntries = Object.entries(categoryPreferences);
    for (const [category, weight] of categoryPreferencesEntries) {
      const score = categoryScores[category] || 0;
      compatibilityScore += score * weight;
      totalWeight += weight;
      if (score > 0) {
        matchedCategories.push(category);
      }
    }

    // Normalizar a 0-100
    const matchPercentage = totalWeight > 0 ? (compatibilityScore / totalWeight) * 100 : 0;

    compatibilityResults.push({
      candidateId: analysis.candidateId,
      candidateName: candidate.fullName,
      matchPercentage: Math.round(matchPercentage * 100) / 100,
      ranking: 0, // Se asignará después de ordenar
      compatibilityScore: Math.round(compatibilityScore * 100) / 100,
      matchedCategories: Array.from(new Set(matchedCategories)),
    });
  }

  // Ordenar por compatibilidad descendente
  compatibilityResults.sort((a, b) => b.matchPercentage - a.matchPercentage);

  // Asignar rankings
  compatibilityResults.forEach((result, index) => {
    result.ranking = index + 1;
  });

  // Guardar resultados en la base de datos
  for (const result of compatibilityResults) {
    await db.insert(electoralCompatibility).values({
      id: nanoid(),
      questionnaireId,
      candidateId: result.candidateId,
      compatibilityScore: String(result.compatibilityScore),
      matchPercentage: String(result.matchPercentage),
      ranking: result.ranking,
    });
  }

  return {
    questionnaireId,
    results: compatibilityResults,
    topMatch: compatibilityResults.length > 0 ? compatibilityResults[0] : null,
  };
}

/**
 * Obtener resultados de compatibilidad guardados
 */
export async function getCompatibilityResults(
  questionnaireId: string
): Promise<QuestionnaireResult | null> {
  const db = await getDb();
  if (!db) return null;

  const results = await db
    .select()
    .from(electoralCompatibility)
    .where(eq(electoralCompatibility.questionnaireId, questionnaireId));

  if (results.length === 0) return null;

  const compatibilityResults: CompatibilityResult[] = [];

  for (const result of results) {
    const candidate = await db
      .select()
      .from(candidates)
      .where(eq(candidates.id, result.candidateId))
      .limit(1);

    if (candidate.length > 0) {
      compatibilityResults.push({
        candidateId: result.candidateId,
        candidateName: candidate[0].fullName,
        matchPercentage: Number(result.matchPercentage) || 0,
        ranking: result.ranking || 0,
        compatibilityScore: Number(result.compatibilityScore) || 0,
        matchedCategories: Array.from(new Set())
      });
    }
  }

  // Ordenar por ranking
  compatibilityResults.sort((a, b) => a.ranking - b.ranking);

  return {
    questionnaireId,
    results: compatibilityResults,
    topMatch: compatibilityResults.length > 0 ? compatibilityResults[0] : null,
  };
}
