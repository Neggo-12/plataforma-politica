import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  calculateAllScores,
  getCandidateScores,
  calculateExperienceIndex,
  calculateComplianceIndex,
  calculateIntegrityIndex,
} from "../services/scoringService";
import {
  saveQuestionnaire,
  calculateCompatibility,
  getCompatibilityResults,
  ELECTORAL_QUESTIONS,
  type QuestionnaireAnswers,
} from "../services/electoralCompatibilityService";

export const scoringRouter = router({
  // ========================================================================
  // ENDPOINTS DE SCORING
  // ========================================================================

  /**
   * Calcular todos los índices de un candidato
   */
  calculateScores: publicProcedure
    .input(z.object({ candidateId: z.string() }))
    .mutation(async ({ input }) => {
      const scores = await calculateAllScores(input.candidateId);
      return scores;
    }),

  /**
   * Obtener puntuaciones guardadas de un candidato
   */
  getCandidateScores: publicProcedure
    .input(z.object({ candidateId: z.string() }))
    .query(async ({ input }) => {
      const scores = await getCandidateScores(input.candidateId);
      return scores;
    }),

  /**
   * Obtener detalles de índice de experiencia
   */
  getExperienceDetails: publicProcedure
    .input(z.object({ candidateId: z.string() }))
    .query(async ({ input }) => {
      const result = await calculateExperienceIndex(input.candidateId);
      return result.details;
    }),

  /**
   * Obtener detalles de índice de cumplimiento
   */
  getComplianceDetails: publicProcedure
    .input(z.object({ candidateId: z.string() }))
    .query(async ({ input }) => {
      const result = await calculateComplianceIndex(input.candidateId);
      return result.details;
    }),

  /**
   * Obtener detalles de índice de integridad
   */
  getIntegrityDetails: publicProcedure
    .input(z.object({ candidateId: z.string() }))
    .query(async ({ input }) => {
      const result = await calculateIntegrityIndex(input.candidateId);
      return result.details;
    }),

  // ========================================================================
  // ENDPOINTS DE COMPATIBILIDAD ELECTORAL
  // ========================================================================

  /**
   * Obtener preguntas del cuestionario
   */
  getQuestions: publicProcedure.query(async () => {
    return ELECTORAL_QUESTIONS;
  }),

  /**
   * Guardar respuestas del cuestionario
   */
  submitQuestionnaire: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
        userId: z.number().nullable().optional(),
        answers: z.record(z.string(), z.string()),
      })
    )
    .mutation(async ({ input }) => {
      const questionnaireId = await saveQuestionnaire(
        input.sessionId,
        input.userId || null,
        input.answers as QuestionnaireAnswers
      );
      return { questionnaireId };
    }),

  /**
   * Calcular compatibilidad del votante con candidatos
   */
  calculateCompatibility: publicProcedure
    .input(z.object({ questionnaireId: z.string() }))
    .mutation(async ({ input }) => {
      const result = await calculateCompatibility(input.questionnaireId);
      return result;
    }),

  /**
   * Obtener resultados de compatibilidad guardados
   */
  getCompatibilityResults: publicProcedure
    .input(z.object({ questionnaireId: z.string() }))
    .query(async ({ input }) => {
      const result = await getCompatibilityResults(input.questionnaireId);
      return result;
    }),
});

export type ScoringRouter = typeof scoringRouter;
