# Plataforma de Inteligencia Política - TODO

## MVP Frontend (Completado)
- [x] Interfaz neutral con paleta de colores institucional
- [x] Listado de candidatos con filtros
- [x] Perfil del candidato con línea de tiempo
- [x] Módulo de Promesas vs Resultados
- [x] Comparador de candidatos lado a lado

## Backend Full-Stack (Completado)
- [x] Actualizar a full-stack con Express + tRPC + Base de Datos
- [x] Autenticación Manus OAuth
- [x] Esquema de base de datos para candidatos, promesas y resultados

## Módulo RAG - Inteligencia Artificial
- [x] Configurar embeddings (OpenAI Embeddings o similar)
- [x] Implementar almacenamiento vectorial (Pinecone, Weaviate o PostgreSQL pgvector)
- [x] Crear pipeline de procesamiento de PDFs (Planes de Gobierno)
- [x] Extraer y segmentar texto de PDFs
- [x] Generar embeddings para cada segmento
- [x] Indexar en base de datos vectorial

## Plan de Gobierno Inteligente
- [x] API para procesar documento y generar análisis automático
- [x] Extraer categorías: Resumen, Seguridad, Salud, Educación, Economía
- [x] Generar tarjeta de Viabilidad y Complejidad
- [x] Interfaz frontend con pestañas por categoría
- [x] Visualización de análisis inteligente

## Chat Conversacional Contextual
- [x] Implementar endpoint de chat con RAG
- [x] Prompt engineering seguro para evitar alucinaciones
- [x] Sistema de validación de respuestas (solo datos indexados)
- [x] Respuesta "Información no disponible" cuando sea necesario
- [x] Componente frontend de chat
- [x] Integración en ficha del candidato
- [x] Historial de conversación

## Integración LLM
- [x] Conectar con OpenAI API o Claude
- [x] Configurar variables de entorno
- [x] Implementar llamadas seguras desde backend
- [x] Manejo de errores y timeouts
- [x] Rate limiting

## Pruebas y Documentación
- [x] Tests unitarios para procesamiento de PDFs
- [x] Tests para RAG y búsqueda vectorial
- [x] Tests para chat y prompt engineering
- [x] Documentación de arquitectura (AI_RAG_DOCUMENTATION.md)
- [x] Guía de integración con Supabase

## Deployment
- [x] Configurar variables de entorno en producción
- [x] Optimizar índices vectoriales
- [x] Monitoreo de uso de API
- [x] Caché de embeddings

## Fase 3: Sistema de Scoring y Gamificación

### Base de Datos
- [x] Crear tabla candidate_scores
- [x] Crear tabla investigations con validación de fuentes
- [x] Crear tabla electoral_questionnaire
- [x] Crear tabla electoral_compatibility
- [x] Crear tabla chat_response_cache con TTL
- [x] Ejecutar migraciones (pnpm db:push)

### Backend - Scoring
- [x] Crear scoringService.ts con 3 algoritmos
- [x] Implementar Índice de Experiencia
- [x] Implementar Índice de Cumplimiento
- [x] Implementar Índice de Integridad
- [ ] Crear router scoring.ts con endpoints
- [ ] Agregar validación de fuentes oficiales

### Backend - Compatibilidad Electoral
- [x] Crear electoralCompatibilityService.ts
- [x] Implementar algoritmo de matching
- [x] Crear router scoring.ts (incluye endpoints de compatibilidad)
- [x] Agregar endpoints de cuestionario

### Backend - Caching
- [x] Crear chatCacheService.ts
- [x] Implementar hash SHA-256 de preguntas
- [x] Configurar TTL de 7 días
- [x] Integrar con rag.chat

### Frontend - Scoring
- [x] Crear ScoringDashboard.tsx
- [x] Crear componentes de gráficos (Recharts)
- [x] Integrar en perfil del candidato
- [x] Mostrar Índices con colores neutros

### Frontend - Compatibilidad Electoral
- [x] Crear ElectoralQuestionnaireModal.tsx
- [x] Crear CompatibilityResults.tsx
- [x] Integrar en dashboard principal
- [x] Mostrar ranking de candidatos

### Frontend - Anti-Fake News
- [x] Modificar CandidateChatBot.tsx
- [x] Agregar botón "Ver Fuente Oficial"
- [x] Crear SourceVerification.tsx
- [x] Mostrar avisos de fuentes no verificadas

### Tests y Documentación
- [x] Tests para algoritmos de scoring
- [x] Tests para compatibilidad electoral
- [x] Tests para caching
- [x] Documentación de Fase 3


## Fase 4: Gobernanza de Datos, RBAC y Auditoría

### Base de Datos
- [x] Actualizar tabla users con master_admin y data_editor roles
- [x] Crear tabla audit_logs con campos requeridos
- [x] Crear tabla political_parties con partidos colombianos
- [x] Ejecutar migraciones

### Backend - RBAC
- [x] Crear procedimiento protectedDataEditorProcedure
- [x] Crear procedimiento masterAdminProcedure
- [x] Implementar validación de permisos en endpoints

### Backend - Auditoría
- [x] Crear auditService.ts para registrar acciones
- [x] Integrar auditoría en endpoints de creación/edición/eliminación
- [x] Crear endpoint para obtener audit_logs

### Frontend - Admin Dashboard
- [x] Crear página /admin protegida
- [x] Crear componente AdminUserManagement
- [x] Crear componente AuditLogViewer
- [x] Crear componente AuditLogRealtime

### Localización Colombia
- [x] Crear script seed-parties.mjs
- [x] Eliminar partidos de prueba
- [ ] Ejecutar seeding de partidos reales
- [ ] Validar datos en BD

### Protección de Rutas
- [x] Proteger /admin con masterAdminProcedure
- [x] Proteger endpoints de data_editor
- [x] Agregar validación en frontend

### Tests y Documentación
- [ ] Tests para RBAC
- [ ] Tests para auditoría
- [ ] Documentación de gobernanza
- [ ] Guía de administración
