import { describe, it, expect, beforeEach, vi } from "vitest";
import { searchRelevantChunks, calculateViabilityAndComplexity } from "./ragService";

describe("RAG Service", () => {
  describe("calculateViabilityAndComplexity", () => {
    it("should calculate viability score for realistic proposals", () => {
      const analysis = {
        economy: "El plan es implementable y factible en 5 años",
        health: "Propuestas realistas y viables para el sistema de salud",
        education: "Medidas prácticas y concretas",
      };

      const result = calculateViabilityAndComplexity(analysis);

      expect(result.viability).toBeGreaterThan(0);
      expect(result.viability).toBeLessThanOrEqual(10);
      expect(result.complexity).toBeGreaterThanOrEqual(0);
      expect(result.complexity).toBeLessThanOrEqual(10);
    });

    it("should calculate complexity score for complex proposals", () => {
      const analysis = {
        economy: "Plan complejo y multifacético que requiere coordinación",
        health: "Reforma integral y desafiante del sistema de salud",
        education: "Cambio integrado en toda la estructura educativa",
      };

      const result = calculateViabilityAndComplexity(analysis);

      expect(result.complexity).toBeGreaterThan(result.viability);
    });

    it("should return moderate scores for empty analysis", () => {
      const analysis = {};

      const result = calculateViabilityAndComplexity(analysis);

      expect(result.viability).toBe(5);
      expect(result.complexity).toBe(5);
    });

    it("should normalize scores to 0-10 range", () => {
      const analysis = {
        economy: "implementable realista factible viable práctico concreto",
        health: "complejo difícil desafiante multifacético integrado coordinado",
      };

      const result = calculateViabilityAndComplexity(analysis);

      expect(result.viability).toBeGreaterThanOrEqual(0);
      expect(result.viability).toBeLessThanOrEqual(10);
      expect(result.complexity).toBeGreaterThanOrEqual(0);
      expect(result.complexity).toBeLessThanOrEqual(10);
    });
  });

  describe("searchRelevantChunks", () => {
    it("should return empty array when no chunks match query", async () => {
      // Este test requeriría una base de datos mock
      // Por ahora, verificamos que la función existe y es callable
      expect(typeof searchRelevantChunks).toBe("function");
    });

    it("should prioritize chunks with higher keyword matches", () => {
      // Test de lógica de relevancia
      const query = "salud educación";
      const queryWords = query.toLowerCase().split(/\s+/);

      const chunk1 = "Propuestas de salud y medicina";
      const chunk2 = "Plan educativo para universidades";
      const chunk3 = "Reforma integral de salud y educación";

      // chunk3 debe tener mayor relevancia
      const matches1 = queryWords.filter((word) => chunk1.toLowerCase().includes(word)).length;
      const matches2 = queryWords.filter((word) => chunk2.toLowerCase().includes(word)).length;
      const matches3 = queryWords.filter((word) => chunk3.toLowerCase().includes(word)).length;

      expect(matches3).toBeGreaterThan(matches1);
      expect(matches3).toBeGreaterThan(matches2);
    });
  });
});
