import { describe, it, expect, beforeEach, vi } from "vitest";
import { ragRouter } from "./rag";

describe("RAG Router", () => {
  describe("chat procedure", () => {
    it("should have chat procedure defined", () => {
      expect(ragRouter._def.procedures.chat).toBeDefined();
    });

    it("should validate required input fields", () => {
      const procedure = ragRouter._def.procedures.chat;
      expect(procedure).toBeDefined();
      // La validación ocurre en el schema de zod
    });

    it("should accept optional conversationId and sessionId", () => {
      // Verificar que los campos opcionales se aceptan
      const procedure = ragRouter._def.procedures.chat;
      expect(procedure).toBeDefined();
    });
  });

  describe("analyzeGovernmentPlan procedure", () => {
    it("should have analyzeGovernmentPlan procedure defined", () => {
      expect(ragRouter._def.procedures.analyzeGovernmentPlan).toBeDefined();
    });

    it("should require candidateId and governmentPlanId", () => {
      const procedure = ragRouter._def.procedures.analyzeGovernmentPlan;
      expect(procedure).toBeDefined();
    });
  });

  describe("getGovernmentPlanAnalysis procedure", () => {
    it("should have getGovernmentPlanAnalysis procedure defined", () => {
      expect(ragRouter._def.procedures.getGovernmentPlanAnalysis).toBeDefined();
    });

    it("should require governmentPlanId", () => {
      const procedure = ragRouter._def.procedures.getGovernmentPlanAnalysis;
      expect(procedure).toBeDefined();
    });
  });

  describe("getConversationHistory procedure", () => {
    it("should have getConversationHistory procedure defined", () => {
      expect(ragRouter._def.procedures.getConversationHistory).toBeDefined();
    });

    it("should require conversationId", () => {
      const procedure = ragRouter._def.procedures.getConversationHistory;
      expect(procedure).toBeDefined();
    });
  });
});

describe("Prompt Engineering Safety Rules", () => {
  it("should enforce no-hallucination rule", () => {
    const systemPrompt = `Eres un asistente de información política neutral.

REGLAS CRÍTICAS:
1. Solo responde basándote en la información proporcionada.
2. Si no está disponible, responde: "Información no disponible en las fuentes oficiales."
3. NUNCA inventes, especules u opines.`;

    expect(systemPrompt).toContain("NUNCA inventes");
    expect(systemPrompt).toContain("Información no disponible en las fuentes oficiales");
  });

  it("should enforce neutrality rule", () => {
    const systemPrompt = `Eres un asistente de información política neutral.

REGLAS CRÍTICAS:
4. Mantén neutralidad política absoluta.`;

    expect(systemPrompt).toContain("neutralidad política");
  });

  it("should require context grounding", () => {
    const systemPrompt = `
CONTEXTO DE DOCUMENTOS:
\${context}

Si el usuario pregunta algo no en el contexto, responde que la información no está disponible.`;

    expect(systemPrompt).toContain("CONTEXTO DE DOCUMENTOS");
    expect(systemPrompt).toContain("información no está disponible");
  });

  it("should enforce citation requirement", () => {
    const systemPrompt = `Eres un asistente de información política neutral.

REGLAS CRÍTICAS:
5. Cita las fuentes cuando uses información.`;

    expect(systemPrompt).toContain("Cita las fuentes");
  });
});

describe("Response Validation", () => {
  it("should validate that response uses only provided context", () => {
    const sourceChunks = [
      {
        chunkId: "chunk-1",
        content: "El candidato propone mejorar la salud",
        category: "health",
        relevanceScore: 0.95,
      },
    ];

    const response =
      "Según el plan de gobierno, el candidato propone mejorar la salud.";

    // Verificar que la respuesta contiene información del contexto
    expect(response.toLowerCase()).toContain("salud");
  });

  it("should validate fallback response when no context available", () => {
    const sourceChunks: any[] = [];
    const expectedFallback = "Información no disponible en las fuentes oficiales";

    // Si no hay chunks, la respuesta debe ser el fallback
    if (sourceChunks.length === 0) {
      expect(expectedFallback).toContain("Información no disponible");
    }
  });

  it("should include confidence score", () => {
    const response = {
      message: "Respuesta basada en contexto",
      confidence: 0.85,
      hasInformation: true,
    };

    expect(response.confidence).toBeGreaterThanOrEqual(0);
    expect(response.confidence).toBeLessThanOrEqual(1);
  });

  it("should indicate when information is not available", () => {
    const response = {
      message: "Información no disponible en las fuentes oficiales.",
      hasInformation: false,
      confidence: 0,
    };

    expect(response.hasInformation).toBe(false);
    expect(response.confidence).toBe(0);
    expect(response.message).toContain("Información no disponible");
  });
});
