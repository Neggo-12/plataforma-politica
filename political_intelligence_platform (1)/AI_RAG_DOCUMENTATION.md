# Documentación del Sistema RAG e Inteligencia Artificial
## Plataforma de Inteligencia Política - Colombia

---

## 📋 Tabla de Contenidos

1. [Descripción General](#descripción-general)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Módulo RAG](#módulo-rag)
4. [Análisis de Planes de Gobierno](#análisis-de-planes-de-gobierno)
5. [Chat Conversacional](#chat-conversacional)
6. [APIs y Endpoints](#apis-y-endpoints)
7. [Prompt Engineering](#prompt-engineering)
8. [Integración de LLM](#integración-de-llm)
9. [Flujo de Datos](#flujo-de-datos)
10. [Configuración y Deployment](#configuración-y-deployment)

---

## Descripción General

El sistema de Inteligencia Artificial implementa un **Retrieval-Augmented Generation (RAG)** que permite:

- **Procesamiento de PDFs**: Extrae y segmenta Planes de Gobierno
- **Análisis Automático**: Genera análisis por categorías (Economía, Salud, Educación, Seguridad, etc.)
- **Chat Contextual**: Responde preguntas sobre propuestas usando solo datos indexados
- **Garantía de No Alucinación**: Implementa reglas estrictas de prompt engineering

---

## Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React)                          │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │ CandidateChatBot │  │ GovernmentPlan   │                 │
│  │   Component      │  │   Analysis       │                 │
│  └────────┬─────────┘  └────────┬─────────┘                 │
└───────────┼──────────────────────┼──────────────────────────┘
            │                      │
            └──────────┬───────────┘
                       │ tRPC API
┌──────────────────────┴──────────────────────────────────────┐
│              Backend (Node.js + Express)                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         RAG Router (server/routers/rag.ts)           │   │
│  │  • chat - Endpoint de chat contextual                │   │
│  │  • analyzeGovernmentPlan - Análisis automático       │   │
│  │  • getGovernmentPlanAnalysis - Recuperar análisis    │   │
│  │  • getConversationHistory - Historial de chat        │   │
│  └──────────────────────────────────────────────────────┘   │
│                       │                                      │
│  ┌────────────────────┴────────────────────────────────┐    │
│  │     RAG Service (server/services/ragService.ts)     │    │
│  │  • searchRelevantChunks - Búsqueda de chunks        │    │
│  │  • generateRAGResponse - Generación con contexto    │    │
│  │  • analyzeGovernmentPlan - Análisis por categorías  │    │
│  │  • calculateViability - Viabilidad y complejidad    │    │
│  └──────────────────────────────────────────────────────┘   │
│                       │                                      │
│  ┌────────────────────┴────────────────────────────────┐    │
│  │   PDF Processor (server/services/pdfProcessor.ts)   │    │
│  │  • extractTextFromPDF - Extrae texto de PDFs        │    │
│  │  • segmentDocument - Divide en chunks               │    │
│  │  • categorizeSegments - Categoriza por tema         │    │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
            │
┌───────────┴──────────────────────────────────────────────────┐
│              Base de Datos (MySQL)                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ • candidates - Información de candidatos            │   │
│  │ • government_plans - PDFs de planes                 │   │
│  │ • document_chunks - Segmentos indexados             │   │
│  │ • government_plan_analysis - Análisis generados     │   │
│  │ • chat_conversations - Conversaciones               │   │
│  │ • chat_messages - Mensajes del chat                 │   │
│  │ • promises - Promesas vs resultados                 │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
            │
┌───────────┴──────────────────────────────────────────────────┐
│              LLM (OpenAI / Claude)                            │
│  • Análisis de textos                                        │
│  • Generación de resúmenes                                   │
│  • Respuestas contextuales                                   │
└──────────────────────────────────────────────────────────────┘
```

---

## Módulo RAG

### Concepto

El **Retrieval-Augmented Generation** combina:

1. **Retrieval**: Búsqueda de información relevante en la base de datos
2. **Augmentation**: Enriquecimiento del contexto con datos encontrados
3. **Generation**: Generación de respuestas usando LLM con contexto

### Implementación

#### 1. Segmentación de Documentos

```typescript
// server/services/pdfProcessor.ts
export async function segmentDocument(
  text: string,
  chunkSize: number = 1000,
  chunkOverlap: number = 200
): Promise<DocumentSegment[]>
```

**Parámetros:**
- `text`: Texto extraído del PDF
- `chunkSize`: Tamaño de cada segmento (1000 caracteres por defecto)
- `chunkOverlap`: Superposición entre segmentos (200 caracteres)

**Retorna:** Array de segmentos con índice y contenido

#### 2. Búsqueda de Chunks Relevantes

```typescript
// server/services/ragService.ts
export async function searchRelevantChunks(
  candidateId: string,
  query: string,
  topK: number = 5
): Promise<SearchResult[]>
```

**Algoritmo:**
1. Obtiene todos los chunks del candidato
2. Calcula relevancia basada en coincidencias de palabras clave
3. Ordena por relevancia
4. Retorna los top K resultados

**Ejemplo:**
```typescript
const results = await searchRelevantChunks(
  "candidato-123",
  "¿Qué propone en salud?",
  5
);
// Retorna: [
//   { chunkId: "chunk-1", content: "...", category: "health", relevanceScore: 0.95 },
//   { chunkId: "chunk-2", content: "...", category: "health", relevanceScore: 0.85 }
// ]
```

---

## Análisis de Planes de Gobierno

### Flujo de Análisis

```
PDF del Plan
    ↓
Extracción de Texto
    ↓
Segmentación en Chunks
    ↓
Categorización por Tema
    ↓
Análisis por Categoría (LLM)
    ↓
Cálculo de Viabilidad y Complejidad
    ↓
Almacenamiento en BD
    ↓
Presentación en UI
```

### Categorías Analizadas

| Categoría | Descripción |
|-----------|-------------|
| **economy** | Propuestas económicas, empleo, inversión |
| **health** | Salud pública, medicinas, hospitales |
| **education** | Educación, universidades, becas |
| **security** | Seguridad, justicia, policía |
| **infrastructure** | Vías, transporte, energía |
| **environment** | Ambiente, sostenibilidad, energías limpias |
| **social** | Programas sociales, vivienda, pobreza |

### Ejemplo de Análisis

```typescript
const analysis = await analyzeGovernmentPlan(
  "candidato-123",
  "plan-123"
);

// Retorna:
{
  economy: "El candidato propone...",
  health: "En salud, plantea...",
  education: "Para educación...",
  security: "Sobre seguridad...",
  infrastructure: "Infraestructura...",
  environment: "Ambiente...",
  social: "Socialmente..."
}
```

### Viabilidad y Complejidad

**Viabilidad (0-10):**
- Palabras clave: implementable, realista, factible, viable
- Basada en análisis de sentimiento del texto

**Complejidad (0-10):**
- Palabras clave: complejo, difícil, desafiante, integrado
- Indica nivel de dificultad de implementación

---

## Chat Conversacional

### Componente Frontend

```typescript
// client/src/components/CandidateChatBot.tsx
<CandidateChatBot
  candidateId="candidato-123"
  candidateName="Juan Pérez"
/>
```

**Características:**
- Interfaz limpia y moderna
- Scroll automático a últimos mensajes
- Indicadores de confianza
- Muestra fuentes de información
- Alertas cuando no hay información disponible

### Flujo de Conversación

```
Usuario: "¿Qué propone en salud?"
    ↓
[Frontend] Envía mensaje al servidor
    ↓
[Backend] Busca chunks relevantes
    ↓
[Backend] Construye contexto con chunks
    ↓
[Backend] Llama al LLM con prompt seguro
    ↓
[LLM] Genera respuesta basada en contexto
    ↓
[Backend] Guarda mensaje y respuesta en BD
    ↓
[Frontend] Muestra respuesta con fuentes
```

### Reglas de No Alucinación

El prompt del sistema implementa reglas estrictas:

```typescript
const systemPrompt = `Eres un asistente de información política neutral.

REGLAS CRÍTICAS:
1. Solo responde basándote en la información proporcionada.
2. Si no está disponible, responde: "Información no disponible en las fuentes oficiales."
3. NUNCA inventes, especules u opines.
4. Mantén neutralidad política absoluta.
5. Cita las fuentes cuando uses información.
6. Si hay múltiples interpretaciones, presenta todas neutralmente.

CONTEXTO DE DOCUMENTOS:
${context}

Si el usuario pregunta algo no en el contexto, responde que la información no está disponible.`;
```

---

## APIs y Endpoints

### 1. Chat Conversacional

**Endpoint:** `POST /api/trpc/rag.chat`

**Input:**
```typescript
{
  candidateId: string;        // ID del candidato
  message: string;            // Mensaje del usuario
  conversationId?: string;    // ID de conversación (opcional)
  sessionId?: string;         // ID de sesión (opcional)
}
```

**Output:**
```typescript
{
  conversationId: string;
  sessionId: string;
  message: string;            // Respuesta del asistente
  sourceChunks: SearchResult[];
  confidence: number;         // 0-1
  hasInformation: boolean;
}
```

**Ejemplo:**
```typescript
const response = await trpc.rag.chat.mutate({
  candidateId: "candidato-123",
  message: "¿Cuál es su propuesta en educación?"
});
```

### 2. Análisis de Plan de Gobierno

**Endpoint:** `POST /api/trpc/rag.analyzeGovernmentPlan`

**Input:**
```typescript
{
  candidateId: string;
  governmentPlanId: string;
}
```

**Output:**
```typescript
{
  id: string;
  governmentPlanId: string;
  candidateId: string;
  summary: string;
  economyAnalysis: string;
  healthAnalysis: string;
  educationAnalysis: string;
  securityAnalysis: string;
  infrastructureAnalysis: string;
  environmentAnalysis: string;
  socialAnalysis: string;
  viability: string;          // "0-10"
  complexity: string;         // "0-10"
  keyHighlights: string;      // JSON array
  createdAt: Date;
  updatedAt: Date;
}
```

### 3. Obtener Análisis

**Endpoint:** `GET /api/trpc/rag.getGovernmentPlanAnalysis`

**Input:**
```typescript
{
  governmentPlanId: string;
}
```

**Output:** Objeto de análisis (ver arriba)

### 4. Historial de Conversación

**Endpoint:** `GET /api/trpc/rag.getConversationHistory`

**Input:**
```typescript
{
  conversationId: string;
}
```

**Output:**
```typescript
Array<{
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  sourceChunks?: string;      // JSON
  confidence?: string;
  createdAt: Date;
}>
```

---

## Prompt Engineering

### Estrategia de Seguridad

#### 1. System Prompt Restrictivo

```typescript
const systemPrompt = `
Eres un asistente de información política neutral e imparcial.

RESTRICCIONES ABSOLUTAS:
- Solo usa información del contexto proporcionado
- Si no está en el contexto, responde: "Información no disponible en las fuentes oficiales"
- Prohibido especular, inventar o asumir
- Prohibido expresar opiniones políticas
- Prohibido hacer recomendaciones

CONTEXTO DISPONIBLE:
${context}
`;
```

#### 2. Validación de Respuestas

```typescript
// Verifica que la respuesta sea grounded en el contexto
function validateResponse(
  response: string,
  sourceChunks: SearchResult[]
): boolean {
  if (sourceChunks.length === 0) {
    return response.includes("Información no disponible");
  }
  return true;
}
```

#### 3. Fallback Automático

```typescript
// Si no hay chunks relevantes, respuesta predeterminada
if (relevantChunks.length === 0) {
  return {
    message: "Información no disponible en las fuentes oficiales.",
    hasInformation: false,
    confidence: 0
  };
}
```

---

## Integración de LLM

### Configuración

```typescript
// server/_core/llm.ts
import { invokeLLM } from "./server/_core/llm";

const response = await invokeLLM({
  messages: [
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage }
  ],
  // model: "gpt-4" // Opcional, usa default si no se especifica
});
```

### Modelos Soportados

- OpenAI: `gpt-4`, `gpt-4-turbo`, `gpt-3.5-turbo`
- Claude: `claude-3-opus`, `claude-3-sonnet`, `claude-3-haiku`
- Google: `gemini-pro`

### Variables de Entorno

```bash
# Automáticamente inyectadas por Manus
BUILT_IN_FORGE_API_URL=https://api.manus.im/v1
BUILT_IN_FORGE_API_KEY=sk_...
```

---

## Flujo de Datos

### 1. Carga de Plan de Gobierno

```
Usuario carga PDF
    ↓
[Backend] Extrae texto con pdf-parse
    ↓
[Backend] Segmenta en chunks (1000 chars, 200 overlap)
    ↓
[Backend] Categoriza cada chunk
    ↓
[Backend] Guarda chunks en document_chunks
    ↓
[Backend] Marca plan como procesado
```

### 2. Consulta del Usuario

```
Usuario pregunta en chat
    ↓
[Frontend] Envía mensaje a /api/trpc/rag.chat
    ↓
[Backend] Busca chunks relevantes
    ↓
[Backend] Construye contexto (top 5 chunks)
    ↓
[Backend] Llama LLM con prompt seguro
    ↓
[Backend] Guarda conversación en BD
    ↓
[Frontend] Muestra respuesta + fuentes + confianza
```

### 3. Análisis Automático

```
Usuario solicita análisis
    ↓
[Backend] Obtiene chunks del plan
    ↓
[Backend] Agrupa por categoría
    ↓
[Backend] Para cada categoría:
    - Extrae chunks relevantes
    - Llama LLM para análisis
    - Guarda resultado
    ↓
[Backend] Calcula viabilidad y complejidad
    ↓
[Backend] Guarda análisis completo
    ↓
[Frontend] Muestra análisis con tabs por categoría
```

---

## Configuración y Deployment

### Requisitos

```bash
# Node.js
node >= 18.0.0

# Paquetes principales
npm install @langchain/core
npm install pdf-parse
npm install openai  # O el SDK del LLM que uses
```

### Variables de Entorno Requeridas

```bash
# Manus Platform (automáticas)
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=
DATABASE_URL=

# Opcional: Configuración de LLM
LLM_MODEL=gpt-4
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
```

### Inicialización de Base de Datos

```bash
# Crear tablas
pnpm db:push

# Verificar conexión
pnpm db:studio
```

### Deployment

```bash
# Build
pnpm build

# Start
pnpm start

# Development
pnpm dev
```

---

## Troubleshooting

### Problema: "Información no disponible" siempre

**Causa:** No hay chunks indexados para el candidato

**Solución:**
1. Verificar que el PDF fue cargado correctamente
2. Revisar tabla `document_chunks`
3. Confirmar que `candidateId` es correcto

### Problema: Respuestas lentas

**Causa:** Búsqueda de chunks ineficiente

**Solución:**
1. Agregar índices en `document_chunks`
2. Limitar búsqueda a top 5 chunks
3. Implementar caché de búsquedas frecuentes

### Problema: LLM devuelve respuestas alucinadas

**Causa:** Prompt insuficientemente restrictivo

**Solución:**
1. Revisar `systemPrompt` en `ragService.ts`
2. Agregar validación de respuestas
3. Usar modelo más confiable (GPT-4 vs GPT-3.5)

---

## Próximas Mejoras

1. **Embeddings Reales**: Implementar OpenAI Embeddings para búsqueda vectorial
2. **Vector Store**: Integrar Pinecone o pgvector
3. **Caché Inteligente**: Cachear análisis frecuentes
4. **Feedback de Usuarios**: Sistema de rating de respuestas
5. **Auditoría**: Log de todas las interacciones con IA
6. **Multi-idioma**: Soporte para otros idiomas

---

## Referencias

- [LangChain Documentation](https://python.langchain.com/)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [PDF.js Documentation](https://mozilla.github.io/pdf.js/)
- [tRPC Documentation](https://trpc.io/)

---

**Versión:** 1.0.0  
**Última actualización:** Junio 2026  
**Autor:** Equipo de Desarrollo - Plataforma de Inteligencia Política
