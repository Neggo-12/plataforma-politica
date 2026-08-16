import { getDb } from "../db";
import { candidateScores, promises, promiseResults, investigations, candidates } from "../../drizzle/schema";
import { eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";

/**
 * Servicio de Scoring para Plataforma de Inteligencia Política
 * Calcula 3 índices principales: Experiencia, Cumplimiento e Integridad
 */

// ============================================================================
// TIPOS
// ============================================================================

export interface ScoringResult {
  candidateId: string;
  experienceIndex: number;
  complianceIndex: number;
  integrityIndex: number;
  overallScore: number;
}

export interface ScoringDetails {
  experienceIndex: {
    score: number;
    yearsOfExperience: number;
    academicTitles: number;
    breakdown: string;
  };
  complianceIndex: {
    score: number;
    fulfilledPromises: number;
    totalPromises: number;
    breakdown: string;
  };
  integrityIndex: {
    score: number;
    closedInvestigations: number;
    totalInvestigations: number;
    convictions: number;
    breakdown: string;
  };
}

// ============================================================================
// ALGORITMO 1: ÍNDICE DE EXPERIENCIA
// ============================================================================

export async function calculateExperienceIndex(
  candidateId: string
): Promise<{ score: number; details: ScoringDetails["experienceIndex"] }> {
  const db = await getDb();
  if (!db) {
    return {
      score: 0,
      details: {
        score: 0,
        yearsOfExperience: 0,
        academicTitles: 0,
        breakdown: "Database not available",
      },
    };
  }

  try {
    const candidateData = await db
      .select()
      .from(candidates)
      .where(eq(candidates.id, candidateId))
      .limit(1);

    if (candidateData.length === 0) {
      return {
        score: 0,
        details: {
          score: 0,
          yearsOfExperience: 0,
          academicTitles: 0,
          breakdown: "Candidate not found",
        },
      };
    }

    const candidate = candidateData[0];
    const yearsOfExperience = candidate.politicalExperienceYears || 0;

    let academicTitles = 0;
    const educationDetails = candidate.educationDetails as any;
    if (educationDetails && Array.isArray(educationDetails)) {
      academicTitles = educationDetails.length;
    } else if (candidate.educationLevel) {
      const educationPoints: Record<string, number> = {
        primary: 1,
        secondary: 2,
        bachelor: 3,
        master: 4,
        phd: 5,
      };
      academicTitles = educationPoints[candidate.educationLevel] || 0;
    }

    const normalizedYears = Math.min(yearsOfExperience / 40, 1) * 100;
    const normalizedTitles = Math.min(academicTitles / 5, 1) * 100;
    const experienceIndex = normalizedYears * 0.6 + normalizedTitles * 0.4;

    return {
      score: Math.round(experienceIndex * 100) / 100,
      details: {
        score: Math.round(experienceIndex * 100) / 100,
        yearsOfExperience,
        academicTitles,
        breakdown: `(${yearsOfExperience} años × 0.6) + (${academicTitles} títulos × 0.4) = ${Math.round(experienceIndex * 100) / 100}`,
      },
    };
  } catch (error) {
    console.error("[Scoring] Error calculating experience index:", error);
    return {
      score: 0,
      details: {
        score: 0,
        yearsOfExperience: 0,
        academicTitles: 0,
        breakdown: "Error calculating experience index",
      },
    };
  }
}

// ============================================================================
// ALGORITMO 2: ÍNDICE DE CUMPLIMIENTO
// ============================================================================

export async function calculateComplianceIndex(
  candidateId: string
): Promise<{ score: number; details: ScoringDetails["complianceIndex"] }> {
  const db = await getDb();
  if (!db) {
    return {
      score: 0,
      details: {
        score: 0,
        fulfilledPromises: 0,
        totalPromises: 0,
        breakdown: "Database not available",
      },
    };
  }

  try {
    const candidatePromises = await db
      .select()
      .from(promises)
      .where(eq(promises.candidateId, candidateId));

    if (candidatePromises.length === 0) {
      return {
        score: 0,
        details: {
          score: 0,
          fulfilledPromises: 0,
          totalPromises: 0,
          breakdown: "No promises found",
        },
      };
    }

    const promiseIds = candidatePromises.map((p) => p.id);
    const results = await db
      .select()
      .from(promiseResults)
      .where(inArray(promiseResults.promiseId, promiseIds));

    let fulfilledCount = 0;
    results.forEach((result) => {
      if (result.status === "fulfilled" || result.status === "partially_fulfilled") {
        fulfilledCount++;
      }
    });

    const complianceIndex = (fulfilledCount / candidatePromises.length) * 100;

    return {
      score: Math.round(complianceIndex * 100) / 100,
      details: {
        score: Math.round(complianceIndex * 100) / 100,
        fulfilledPromises: fulfilledCount,
        totalPromises: candidatePromises.length,
        breakdown: `${fulfilledCount} cumplidas de ${candidatePromises.length} promesas = ${Math.round(complianceIndex * 100) / 100}%`,
      },
    };
  } catch (error) {
    console.error("[Scoring] Error calculating compliance index:", error);
    return {
      score: 0,
      details: {
        score: 0,
        fulfilledPromises: 0,
        totalPromises: 0,
        breakdown: "Error calculating compliance index",
      },
    };
  }
}

// ============================================================================
// ALGORITMO 3: ÍNDICE DE INTEGRIDAD
// ============================================================================

export async function calculateIntegrityIndex(
  candidateId: string
): Promise<{ score: number; details: ScoringDetails["integrityIndex"] }> {
  const db = await getDb();
  if (!db) {
    return {
      score: 100,
      details: {
        score: 100,
        closedInvestigations: 0,
        totalInvestigations: 0,
        convictions: 0,
        breakdown: "Database not available",
      },
    };
  }

  try {
    const candidateInvestigations = await db
      .select()
      .from(investigations)
      .where(eq(investigations.candidateId, candidateId));

    if (candidateInvestigations.length === 0) {
      return {
        score: 100,
        details: {
          score: 100,
          closedInvestigations: 0,
          totalInvestigations: 0,
          convictions: 0,
          breakdown: "No investigations found",
        },
      };
    }

    let closedCount = 0;
    let convictionCount = 0;

    candidateInvestigations.forEach((inv) => {
      if (inv.status === "closed" || inv.status === "dismissed") {
        closedCount++;
      }
      if (inv.status === "convicted") {
        convictionCount++;
      }
    });

    const baseIntegrityIndex = (closedCount / candidateInvestigations.length) * 100;
    const integrityIndex = Math.max(0, baseIntegrityIndex - convictionCount * 10);

    return {
      score: Math.round(integrityIndex * 100) / 100,
      details: {
        score: Math.round(integrityIndex * 100) / 100,
        closedInvestigations: closedCount,
        totalInvestigations: candidateInvestigations.length,
        convictions: convictionCount,
        breakdown: `${closedCount} investigaciones cerradas de ${candidateInvestigations.length} - ${convictionCount} condenas = ${Math.round(integrityIndex * 100) / 100}%`,
      },
    };
  } catch (error) {
    console.error("[Scoring] Error calculating integrity index:", error);
    return {
      score: 100,
      details: {
        score: 100,
        closedInvestigations: 0,
        totalInvestigations: 0,
        convictions: 0,
        breakdown: "Error calculating integrity index",
      },
    };
  }
}

// ============================================================================
// FUNCIÓN PRINCIPAL: CALCULAR TODOS LOS ÍNDICES
// ============================================================================

export async function calculateAllScores(candidateId: string): Promise<ScoringResult> {
  const db = await getDb();

  const experienceResult = await calculateExperienceIndex(candidateId);
  const complianceResult = await calculateComplianceIndex(candidateId);
  const integrityResult = await calculateIntegrityIndex(candidateId);

  const overallScore =
    experienceResult.score * 0.3 +
    complianceResult.score * 0.4 +
    integrityResult.score * 0.3;

  const result: ScoringResult = {
    candidateId,
    experienceIndex: experienceResult.score,
    complianceIndex: complianceResult.score,
    integrityIndex: integrityResult.score,
    overallScore: Math.round(overallScore * 100) / 100,
  };

  if (db) {
    try {
      const existingScore = await db
        .select()
        .from(candidateScores)
        .where(eq(candidateScores.candidateId, candidateId))
        .limit(1);

      if (existingScore.length > 0) {
        await db
          .update(candidateScores)
          .set({
            experienceIndex: String(result.experienceIndex),
            complianceIndex: String(result.complianceIndex),
            integrityIndex: String(result.integrityIndex),
            overallScore: String(result.overallScore),
            updatedAt: new Date(),
          })
          .where(eq(candidateScores.candidateId, candidateId));
      } else {
        await db.insert(candidateScores).values({
          id: nanoid(),
          candidateId,
          experienceIndex: String(result.experienceIndex),
          complianceIndex: String(result.complianceIndex),
          integrityIndex: String(result.integrityIndex),
          overallScore: String(result.overallScore),
        });
      }
    } catch (error) {
      console.error("[Scoring] Error saving scores:", error);
    }
  }

  return result;
}

export async function getCandidateScores(candidateId: string): Promise<ScoringResult | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const scores = await db
      .select()
      .from(candidateScores)
      .where(eq(candidateScores.candidateId, candidateId))
      .limit(1);

    if (scores.length === 0) return null;

    const score = scores[0];
    return {
      candidateId,
      experienceIndex: Number(score.experienceIndex) || 0,
      complianceIndex: Number(score.complianceIndex) || 0,
      integrityIndex: Number(score.integrityIndex) || 0,
      overallScore: Number(score.overallScore) || 0,
    };
  } catch (error) {
    console.error("[Scoring] Error getting candidate scores:", error);
    return null;
  }
}
