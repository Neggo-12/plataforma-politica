import * as pdfParseModule from "pdf-parse";

const pdfParse = (pdfParseModule as any).default || pdfParseModule;

/**
 * Interfaz para representar un segmento de documento procesado
 */
export interface DocumentSegment {
  index: number;
  content: string;
  category?: string;
  pageNumber?: number;
}

/**
 * Interfaz para el resultado del procesamiento de PDF
 */
export interface PDFProcessingResult {
  success: boolean;
  totalPages: number;
  totalText: string;
  segments: DocumentSegment[];
  error?: string;
}

/**
 * Procesa un PDF desde un buffer y extrae el texto
 * @param pdfBuffer Buffer del archivo PDF
 * @returns Texto extraído del PDF
 */
export async function extractTextFromPDF(pdfBuffer: Buffer): Promise<string> {
  try {
    const data = await pdfParse(pdfBuffer);
    return data.text;
  } catch (error) {
    throw new Error(`Error extrayendo texto del PDF: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Segmenta el texto del documento en chunks manejables
 * @param text Texto completo del documento
 * @param chunkSize Tamaño de cada chunk (por defecto 1000 caracteres)
 * @param chunkOverlap Superposición entre chunks (por defecto 200 caracteres)
 * @returns Array de segmentos de texto
 */
export async function segmentDocument(
  text: string,
  chunkSize: number = 1000,
  chunkOverlap: number = 200
): Promise<DocumentSegment[]> {
  try {
    const chunks: string[] = [];
    let currentChunk = "";
    const separators = ["\n\n", "\n", ". ", " "];

    // Dividir por separadores
    let parts = [text];
    for (const separator of separators) {
      const newParts: string[] = [];
      for (const part of parts) {
        newParts.push(...part.split(separator));
      }
      parts = newParts;
    }

    // Agrupar en chunks
    for (const part of parts) {
      if ((currentChunk + part).length > chunkSize) {
        if (currentChunk) chunks.push(currentChunk);
        currentChunk = part.slice(-chunkOverlap);
      } else {
        currentChunk += part;
      }
    }
    if (currentChunk) chunks.push(currentChunk);

    return chunks.map((content: string, index: number) => ({
      index,
      content,
    }));
  } catch (error) {
    throw new Error(`Error segmentando documento: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Categoriza automáticamente los segmentos del documento
 * Utiliza palabras clave para identificar la categoría
 * @param segment Segmento a categorizar
 * @returns Categoría identificada
 */
export function categorizeSegment(segment: DocumentSegment): string {
  const content = segment.content.toLowerCase();

  const categories: Record<string, string[]> = {
    economy: [
      "economía",
      "empleo",
      "desempleo",
      "inflación",
      "impuestos",
      "presupuesto",
      "inversión",
      "comercio",
      "pib",
      "crecimiento",
      "financiero",
    ],
    health: [
      "salud",
      "medicina",
      "hospital",
      "enfermedad",
      "covid",
      "vacuna",
      "sanitario",
      "médico",
      "paciente",
      "tratamiento",
    ],
    education: [
      "educación",
      "escuela",
      "universidad",
      "estudiante",
      "profesor",
      "formación",
      "aprendizaje",
      "académico",
      "beca",
      "capacitación",
    ],
    security: [
      "seguridad",
      "policía",
      "delito",
      "crimen",
      "violencia",
      "defensa",
      "militar",
      "justicia",
      "penal",
      "orden público",
    ],
    infrastructure: [
      "infraestructura",
      "carretera",
      "transporte",
      "vía",
      "construcción",
      "puente",
      "ferrocarril",
      "aeropuerto",
      "puerto",
      "energía",
    ],
    environment: [
      "ambiente",
      "medio ambiente",
      "ecología",
      "sostenibilidad",
      "cambio climático",
      "contaminación",
      "agua",
      "bosque",
      "naturaleza",
      "verde",
    ],
    social: [
      "social",
      "pobreza",
      "desigualdad",
      "vivienda",
      "familia",
      "género",
      "derechos",
      "inclusión",
      "comunidad",
      "bienestar",
    ],
  };

  for (const [category, keywords] of Object.entries(categories)) {
    const matchCount = keywords.filter((keyword) => content.includes(keyword)).length;
    if (matchCount > 0) {
      return category;
    }
  }

  return "other";
}

/**
 * Procesa un PDF completo: extrae texto, lo segmenta y lo categoriza
 * @param pdfBuffer Buffer del archivo PDF
 * @returns Resultado del procesamiento completo
 */
export async function processPDF(pdfBuffer: Buffer): Promise<PDFProcessingResult> {
  try {
    // Extraer texto del PDF
    const totalText = await extractTextFromPDF(pdfBuffer);

    // Segmentar el texto
    const segments = await segmentDocument(totalText);

    // Categorizar cada segmento
    const categorizedSegments = segments.map((segment) => ({
      ...segment,
      category: categorizeSegment(segment),
    }));

    // Obtener número de páginas (aproximado basado en el tamaño del texto)
    const totalPages = Math.ceil(totalText.length / 3000);

    return {
      success: true,
      totalPages,
      totalText,
      segments: categorizedSegments,
    };
  } catch (error) {
    return {
      success: false,
      totalPages: 0,
      totalText: "",
      segments: [],
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
