# Auditoría de Estado - Plataforma de Inteligencia Política

## 📊 Estado Actual del Proyecto

### ✅ Completado (Fase 1-2)

#### Backend
- Express.js + tRPC + MySQL
- Autenticación Manus OAuth
- Servicio RAG con búsqueda de chunks
- Procesamiento de PDFs
- Análisis de Planes de Gobierno (7 categorías)
- Chat conversacional contextual
- Integración con LLM (OpenAI/Claude)

#### Frontend
- Interfaz neutral e institucional
- Listado de candidatos con filtros
- Perfil del candidato
- Línea de tiempo política
- Módulo Promesas vs Resultados
- Comparador de candidatos
- Chat integrado
- Análisis de Planes de Gobierno

#### Base de Datos
- 10 tablas principales:
  - `users` (autenticación)
  - `parties` (partidos políticos)
  - `positions` (cargos)
  - `regions` (regiones/ciudades)
  - `candidates` (candidatos)
  - `government_plans` (planes de gobierno)
  - `document_chunks` (segmentos de PDFs)
  - `government_plan_analysis` (análisis IA)
  - `promises` (promesas)
  - `promise_results` (cumplimiento)
  - `chat_conversations` (conversaciones)
  - `chat_messages` (mensajes del chat)

---

## 🔴 Falta Implementar (Fase 3)

### 1. Sistema de Scoring (3 Índices)

**Tablas necesarias:**
```sql
-- Tabla para almacenar índices calculados
CREATE TABLE candidate_scores (
  id VARCHAR(36) PRIMARY KEY,
  candidateId VARCHAR(36) NOT NULL UNIQUE,
  experienceIndex DECIMAL(5,2),        -- 0-100
  complianceIndex DECIMAL(5,2),        -- 0-100
  integrityIndex DECIMAL(5,2),         -- 0-100
  overallScore DECIMAL(5,2),           -- Promedio ponderado
  calculatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla para investigaciones/controversias
CREATE TABLE investigations (
  id VARCHAR(36) PRIMARY KEY,
  candidateId VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status ENUM('open', 'closed', 'dismissed', 'convicted'),
  sourceUrl VARCHAR(500),
  sourceName VARCHAR(255),
  officialGazetteUrl VARCHAR(500),  -- Link a gaceta oficial
  startDate VARCHAR(10),
  endDate VARCHAR(10),
  verdict TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Algoritmos a implementar:**
- Índice de Experiencia: (años_cargo * 0.6) + (títulos_académicos * 0.4)
- Índice de Cumplimiento: (promesas_cumplidas / promesas_totales) * 100
- Índice de Integridad: (investigaciones_cerradas / investigaciones_totales) * 100

### 2. Módulo de Compatibilidad Electoral

**Tablas necesarias:**
```sql
-- Cuestionario de compatibilidad
CREATE TABLE electoral_questionnaire (
  id VARCHAR(36) PRIMARY KEY,
  userId INT NOT NULL,
  sessionId VARCHAR(100),
  answers JSON NOT NULL,  -- {q1: 'security', q2: 'health', ...}
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Resultados de compatibilidad
CREATE TABLE electoral_compatibility (
  id VARCHAR(36) PRIMARY KEY,
  questionnaireId VARCHAR(36) NOT NULL,
  candidateId VARCHAR(36) NOT NULL,
  compatibilityScore DECIMAL(5,2),  -- 0-100
  matchPercentage DECIMAL(5,2),     -- 0-100
  ranking INT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Funcionalidad:**
- 10 preguntas sobre prioridades del votante
- Comparación con análisis de Planes de Gobierno
- Ranking de candidatos por afinidad
- Visualización de porcentaje de compatibilidad

### 3. UI Anti-Fake News

**Cambios necesarios:**
- Agregar campo `sourceUrl` y `sourceName` a respuestas del chat
- Crear componente "Ver Fuente Oficial" en respuestas
- Validar que URLs sean de fuentes oficiales (gacetas, ministerios, etc.)
- Mostrar badge de "Verificado" cuando hay fuente oficial

### 4. Caching de Respuestas del Chat

**Tablas necesarias:**
```sql
-- Caché de respuestas del chat
CREATE TABLE chat_response_cache (
  id VARCHAR(36) PRIMARY KEY,
  candidateId VARCHAR(36) NOT NULL,
  questionHash VARCHAR(64) NOT NULL,  -- Hash SHA-256 de la pregunta
  question TEXT NOT NULL,
  response TEXT NOT NULL,
  sourceChunks JSON,
  confidence DECIMAL(3,2),
  hits INT DEFAULT 1,
  lastUsed TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_candidate_question (candidateId, questionHash),
  INDEX idx_hits (hits DESC)
);
```

**Lógica:**
- Hash de preguntas para búsqueda rápida
- Reutilizar respuestas cacheadas
- Contador de hits para analítica
- TTL de 7 días (configurable)

---

## 📋 Checklist de Inicialización

### Fase 3a: Esquema de BD
- [ ] Crear tabla `candidate_scores`
- [ ] Crear tabla `investigations`
- [ ] Crear tabla `electoral_questionnaire`
- [ ] Crear tabla `electoral_compatibility`
- [ ] Crear tabla `chat_response_cache`
- [ ] Ejecutar migraciones con `pnpm db:push`

### Fase 3b: Backend - Scoring
- [ ] Crear servicio `scoringService.ts`
- [ ] Implementar cálculo de Índice de Experiencia
- [ ] Implementar cálculo de Índice de Cumplimiento
- [ ] Implementar cálculo de Índice de Integridad
- [ ] Crear tRPC router `scoring.ts`
- [ ] Agregar endpoints: `getCandidateScores`, `calculateScores`

### Fase 3c: Backend - Compatibilidad Electoral
- [ ] Crear servicio `electoralCompatibilityService.ts`
- [ ] Implementar algoritmo de matching
- [ ] Crear tRPC router `electoral.ts`
- [ ] Agregar endpoints: `submitQuestionnaire`, `getCompatibilityResults`

### Fase 3d: Backend - Caching
- [ ] Crear middleware de caching
- [ ] Implementar hash de preguntas (SHA-256)
- [ ] Crear servicio `chatCacheService.ts`
- [ ] Modificar `rag.chat` para usar caché

### Fase 3e: Frontend - Scoring
- [ ] Crear componente `ScoringDashboard.tsx`
- [ ] Crear componentes de gráficos (barras, donas)
- [ ] Integrar en perfil del candidato
- [ ] Crear página de comparación de índices

### Fase 3f: Frontend - Compatibilidad Electoral
- [ ] Crear componente `ElectoralQuestionnaireModal.tsx`
- [ ] Crear componente `CompatibilityResults.tsx`
- [ ] Integrar en dashboard principal
- [ ] Crear página de resultados

### Fase 3g: Frontend - Anti-Fake News
- [ ] Modificar `CandidateChatBot.tsx`
- [ ] Agregar botón "Ver Fuente Oficial"
- [ ] Crear componente `SourceVerification.tsx`
- [ ] Mostrar badges de verificación

---

## 🔧 Dependencias Faltantes

```bash
# Hashing para caché
npm install crypto-js  # O usar crypto nativo

# Gráficos (si no está instalado)
npm install recharts

# Validación de URLs
npm install url-parse
```

---

## 📊 Estimación de Trabajo

| Componente | Complejidad | Tiempo Est. |
|-----------|------------|-----------|
| Esquema BD | Media | 1h |
| Scoring Backend | Media | 2h |
| Compatibilidad Electoral | Alta | 3h |
| Caching | Media | 2h |
| Frontend Scoring | Media | 2h |
| Frontend Compatibilidad | Alta | 3h |
| Anti-Fake News | Baja | 1h |
| Tests | Media | 2h |
| **TOTAL** | | **16h** |

---

## ⚠️ Consideraciones Importantes

1. **Seguridad de Datos**: Las investigaciones deben venir solo de fuentes oficiales
2. **Neutralidad**: Los índices deben ser matemáticos, no opiniones
3. **Transparencia**: Mostrar siempre las fuentes de datos
4. **Performance**: Caché es crítico para controlar costos de LLM
5. **Privacidad**: Las respuestas del cuestionario no se deben compartir

---

## ✅ Recomendación

**El código está 80% completo.** Falta:
1. ✅ Tablas de BD (5 nuevas)
2. ✅ Servicios de scoring (3 algoritmos)
3. ✅ Módulo de compatibilidad electoral
4. ✅ Sistema de caching
5. ✅ Componentes frontend

**Siguiente paso:** Confirmar si procedo con la implementación de todas las fases.

---

**Auditoría realizada:** Junio 13, 2026  
**Estado:** Listo para Fase 3
