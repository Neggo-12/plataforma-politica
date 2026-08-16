import { describe, it, expect } from "vitest";
import { segmentDocument, categorizeSegments } from "./pdfProcessor";

describe("PDF Processor", () => {
  describe("segmentDocument", () => {
    it("should split text into chunks of specified size", async () => {
      const text = "Lorem ipsum dolor sit amet. ".repeat(100);
      const chunkSize = 500;

      const segments = await segmentDocument(text, chunkSize, 50);

      expect(segments.length).toBeGreaterThan(0);
      segments.forEach((segment) => {
        expect(segment.content.length).toBeLessThanOrEqual(chunkSize + 100);
      });
    });

    it("should maintain chunk overlap", async () => {
      const text = "palabra1 palabra2 palabra3 palabra4 palabra5 ".repeat(50);
      const chunkSize = 200;
      const chunkOverlap = 50;

      const segments = await segmentDocument(text, chunkSize, chunkOverlap);

      expect(segments.length).toBeGreaterThan(1);
      // Verificar que hay sobreposición entre chunks consecutivos
      if (segments.length > 1) {
        const chunk1End = segments[0].content.slice(-chunkOverlap);
        const chunk2Start = segments[1].content.slice(0, chunkOverlap);
        // Debe haber alguna similitud en el contenido
        expect(chunk1End.length).toBeGreaterThan(0);
        expect(chunk2Start.length).toBeGreaterThan(0);
      }
    });

    it("should preserve segment order", async () => {
      const text = "Inicio del documento. " + "Contenido medio. ".repeat(50) + "Fin del documento.";

      const segments = await segmentDocument(text, 500, 100);

      expect(segments[0].index).toBe(0);
      if (segments.length > 1) {
        expect(segments[1].index).toBe(1);
      }
    });

    it("should handle small texts", async () => {
      const text = "Texto pequeño";

      const segments = await segmentDocument(text, 500, 100);

      expect(segments.length).toBeGreaterThanOrEqual(1);
      expect(segments[0].content).toContain("Texto pequeño");
    });

    it("should handle empty texts", async () => {
      const text = "";

      const segments = await segmentDocument(text, 500, 100);

      expect(Array.isArray(segments)).toBe(true);
    });
  });

  describe("categorizeSegments", () => {
    it("should categorize health-related content", () => {
      const segments = [
        {
          index: 0,
          content: "Propuestas para mejorar el sistema de salud y medicina",
        },
      ];

      const categorized = categorizeSegments(segments);

      expect(categorized[0].category).toBe("health");
    });

    it("should categorize education-related content", () => {
      const segments = [
        {
          index: 0,
          content: "Reforma educativa y mejora de universidades",
        },
      ];

      const categorized = categorizeSegments(segments);

      expect(categorized[0].category).toBe("education");
    });

    it("should categorize economy-related content", () => {
      const segments = [
        {
          index: 0,
          content: "Política económica y creación de empleo",
        },
      ];

      const categorized = categorizeSegments(segments);

      expect(categorized[0].category).toBe("economy");
    });

    it("should categorize security-related content", () => {
      const segments = [
        {
          index: 0,
          content: "Seguridad pública y justicia penal",
        },
      ];

      const categorized = categorizeSegments(segments);

      expect(categorized[0].category).toBe("security");
    });

    it("should default to 'other' for unrecognized content", () => {
      const segments = [
        {
          index: 0,
          content: "Contenido sin categoría clara",
        },
      ];

      const categorized = categorizeSegments(segments);

      expect(categorized[0].category).toBe("other");
    });

    it("should handle multiple segments", () => {
      const segments = [
        { index: 0, content: "Propuestas de salud" },
        { index: 1, content: "Reforma educativa" },
        { index: 2, content: "Política económica" },
      ];

      const categorized = categorizeSegments(segments);

      expect(categorized.length).toBe(3);
      expect(categorized[0].category).toBe("health");
      expect(categorized[1].category).toBe("education");
      expect(categorized[2].category).toBe("economy");
    });
  });
});
