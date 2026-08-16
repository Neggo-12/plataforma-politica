# Ficha de Idea #3 — Plataforma de Inteligencia Política (Colombia)

**Estado:** Prototipo funcional parcial en Manus, con una brecha estructural grave entre backend y frontend público (ver §6) · **Segmento:** B2C cívico / información electoral, con potencial B2B (medios, universidades, ONGs)
**Última verificación del código:** `political_intelligence_platform (1).zip` descomprimido y auditado directamente en esta sesión — a diferencia del resto de esta ficha, aquí no se depende de lo que Manus reportó en el chat, sino de lo que efectivamente hay en los archivos.
**Clasificación:** Confidencial / Especificación de Producto y Arquitectura — **contiene además una advertencia legal de alto nivel que debe leerse antes de avanzar (§4)**

---

## 1. Resumen ejecutivo

Plataforma web (y eventualmente móvil) para que un ciudadano colombiano consulte, antes de votar, información estructurada y verificable sobre un candidato o funcionario: trayectoria, promesas de campaña vs. resultados reales, proyectos presentados, investigaciones/controversias documentadas (sin emitir juicios de culpabilidad), y su plan de gobierno resumido y consultable vía IA. La promesa central de posicionamiento es **neutralidad radical**: "no somos de derecha, ni de izquierda, ni de centro; aquí está la información y la carrera de su político."

El diferenciador técnico propuesto es un sistema de **scoring cuantitativo** (índices de experiencia, cumplimiento, integridad, coherencia) y un **chat conversacional con RAG** (Retrieval-Augmented Generation) que debe responder *solo* con información indexada de fuentes oficiales, citando siempre el origen, y decir explícitamente "información no disponible" cuando no tenga el dato — nunca inventar.

**Este último principio —la IA nunca debe inventar información— está roto en el código actual.** Es el hallazgo más importante de esta ficha y se documenta en detalle en §6.2.

---

## 2. El problema que busca resolver

- Los ciudadanos votan con información fragmentada, sesgada por redes sociales, o solo la que la campaña decide comunicar.
- No existe una fuente única donde comparar lo que un candidato prometió en el pasado contra lo que efectivamente ejecutó.
- Los escándalos y procesos judiciales de un político suelen quedar dispersos en noticias sueltas, sin trazabilidad ni estado actualizado (abierto/archivado/condena/absolución).
- El elector no tiene forma fácil de comparar 2-3 candidatos lado a lado en las mismas dimensiones.

---

## 3. Modelo de producto

| Campo | Valor |
|---|---|
| Producto | Plataforma de Inteligencia Política — nombre aún no decidido (se barajaron ideas como "Plataforma de Inteligencia Política con IA" a secas) |
| Segmento primario | Ciudadano votante colombiano (B2C, gratuito/freemium) |
| Segmento secundario propuesto | Medios, universidades, ONGs (licenciamiento institucional), API de datos cívicos (Data-as-a-Service) |
| Alcance geográfico de arranque | Colombia — se corrigió explícitamente un error donde el sistema traía partidos y ciudades de Uruguay (ver §6.1) |
| Alcance de cargos sugerido para MVP | Alcaldía, Concejo, Gobernación, en una sola ciudad (Medellín fue la sugerida) |
| Monetización | Freemium (básico gratis, métricas avanzadas premium) + licenciamiento institucional + API. Descartado explícitamente: publicidad política directa |

---

## 4. Advertencia legal y de integridad editorial (leer antes de construir más)

Esta sección resume los riesgos que ya se identificaron en las conversaciones de diseño (correctamente, hay que decirlo) y añade los que surgen de auditar el código real.

- **Difamación / injuria y calumnia**: en Colombia, afirmar que alguien es responsable de un delito sin sentencia en firme, o presentar como hecho algo no probado, tiene consecuencias penales y civiles reales (injuria y calumnia están tipificadas en el Código Penal colombiano). El diseño ya contempla esto correctamente en el papel (nunca decir "culpable" sin fallo, clasificar investigaciones por estado: abierta/cerrada/archivada/condena/absolución, exigir fuente oficial) — pero **el código auditado no tiene ninguna tabla ni UI de "investigations" construida todavía** (`AUDIT_STATUS.md` la lista como pendiente, `todo.md` no la marca como hecha). Es decir: el módulo más legalmente sensible de todo el producto es, a la fecha de esta auditoría, el que menos se ha construido.
- **Protección de datos personales (Ley 1581 de 2012 / habeas data)**: aunque los políticos y funcionarios públicos tienen un régimen de privacidad más limitado que un ciudadano privado por el interés público de su gestión, el tratamiento de datos personales (edad, formación, contacto) igual debería revisarse con un abogado antes de publicar, especialmente si en el futuro se agregan datos de terceros (familiares, patrimonio, etc.).
- **Propaganda electoral y silencio electoral**: Colombia tiene reglas específicas sobre publicidad política y "ley de garantías" en periodos electorales — si la plataforma en algún momento se percibe como que favorece o perjudica a un candidato (aunque sea por un bug, ver §6.2), podría quedar expuesta a esas reglas aunque no se diseñó como medio de campaña.
- **Neutralidad no es solo un eslogan de marketing, es un requisito de producto**: cada elección de diseño (qué se muestra primero, cómo se pondera un índice, qué color se usa) puede percibirse como sesgo. Esto ya se identificó bien en las conversaciones de diseño (evitar verde/azul/rojo asociados a partidos, mostrar metodología pública) — pero un **consejo asesor externo** (periodistas, abogados, académicos), aunque sea simbólico al inicio, es lo que le da legitimidad a esa neutralidad ante terceros. Hoy no existe ni está planeado con fecha.
- **Recomendación concreta:** antes de publicar cualquier dato real de un candidato real (no de prueba), pasar el módulo de "Investigaciones y Controversias" y el de "Chat IA" por revisión de un abogado colombiano especializado en medios/difamación. Esto no es opcional dado lo que se encontró en §6.2.

---

## 5. Arquitectura y stack (verificado en el zip)

| Capa | Tecnología confirmada en `package.json` / código |
|---|---|
| Frontend | React 19 + Vite 7, Wouter (routing), Tailwind, shadcn/ui, Recharts para gráficos |
| Backend | Express 4 + tRPC (Zod para validación) |
| Base de datos | **MySQL vía Drizzle ORM** (`drizzle-orm/mysql2`, `mysql2`) — no Supabase/Postgres, pese a que el repo también incluye un `SUPABASE_SETUP.md` de 8.876 bytes; conviene aclarar cuál de los dos es el plan real antes de que alguien lo lea y asuma que ya está en Supabase |
| Autenticación | SDK propio de Manus (`server/_core/sdk.ts`, `oauth.ts`) — es el componente que falló reiteradamente en el entorno de preview (ver §6.3) |
| IA / RAG | Pipeline de embeddings + almacenamiento vectorial + LLM (OpenAI/Claude) para procesar PDFs de planes de gobierno y sostener el chat conversacional |
| Storage de archivos | AWS S3 (`@aws-sdk/client-s3`) para los PDF de planes de gobierno |
| Roles (RBAC) | `master_admin`, `data_editor`, `admin`, `user` — con tabla `audit_logs` para trazabilidad de quién montó qué información y con qué fuente |

---

## 6. Problemas reales de desarrollo (verificados en código — no solo en lo que Manus reportó)

Esta es la sección más importante de la ficha para quien retome el proyecto. El usuario detectó correctamente, sesión tras sesión, que "Manus dice que todo está listo pero no se ve nada" — la auditoría del código confirma que **no era percepción**: son fallas estructurales reales, algunas de ellas graves.

### 6.1 Dos capas de datos desconectadas entre sí — la causa raíz de casi todos los reportes de "no veo cambios"

El proyecto tiene, en paralelo, **dos fuentes de datos completamente distintas y sin conexión**:

1. **La real**: MySQL + Drizzle + tRPC + el script/endpoint de seeding con los 9 partidos colombianos reales (`seed-parties.mjs`, ver §6.4).
2. **Una capa mock heredada de una plantilla genérica**, en `client/src/hooks/useCandidates.ts`: un arreglo `mockCandidates` hardcodeado en el propio archivo, con datos de **Uruguay** (partidos "Frente Amplio", "Partido Nacional", "Partido Colorado", "Cabildo Abierto"; regiones "Montevideo", "Canelones", "Maldonado", "Salto"; emails `.uy`). Este es el origen exacto del bug que el usuario reportó ("aparecen ciudades de Uruguay") — no fue un error puntual de un prompt, es una plantilla de arranque que nunca se limpió.

Y el problema no termina ahí: **las dos páginas públicas más importantes de la aplicación no usan ninguna de las dos correctamente conectada al backend real**:

- `client/src/pages/LandingPage.tsx` (la ruta `/`, el Home): tiene su **propio** arreglo `mockCandidates` hardcodeado directamente en el archivo (3 nombres ficticios: "Carlos Andrés Moreno", "María Fernanda López", "Juan Pablo Rodríguez" con partidos colombianos correctos pero **sin ninguna llamada a tRPC** — no lee la base de datos en absoluto). Por eso, sin importar cuántos candidatos reales se hayan creado desde el panel de administración, el Home **nunca los va a mostrar**: literalmente no tiene código que consulte la base de datos.
- `client/src/pages/CandidateDetail.tsx` (el perfil de un candidato): usa `useCandidates()`, es decir, **consume la capa mock de Uruguay**, no la base de datos real ni el backend de RAG. Por eso los tabs de propuestas aparecían vacíos y el chat parecía desconectado del candidato real que se estaba viendo — porque técnicamente nunca estaba viendo un candidato real.

**Consecuencia práctica:** todo el trabajo de backend (esquema RBAC, auditoría, RAG con aislamiento por `candidateId` — que sí está bien implementado, ver §6.5) es, a la fecha de esta auditoría, **inalcanzable desde la interfaz pública**. Un ciudadano que entre hoy a la app vería datos de prueba fijos, nunca los candidatos reales que el equipo cargue.

### 6.2 Hallazgo crítico de integridad: el chat de IA fabrica respuestas cuando falla, y las presenta como confiables

Este es, con diferencia, el hallazgo más grave de esta auditoría, porque contradice el principio fundacional del propio producto.

En `client/src/components/CandidateChatBot.tsx`, cuando la llamada real al backend (`chatMutation`) falla por cualquier motivo, el código no muestra un error — ejecuta `generateFallbackResponse()`, que devuelve una respuesta **completamente inventada y hardcodeada** desde un diccionario `FALLBACK_RESPONSES` (ejemplos literales del código: *"El candidato propone crear 5.000 nuevos empleos... Presupuesto estimado: $50 millones"*, *"Plan de seguridad ciudadana con 500 nuevos policías comunitarios"*). Esa respuesta fabricada:

- Se le presenta al usuario exactamente igual que una respuesta real, sin ningún aviso de que es una simulación.
- Se marca con `confidence: 0.7` y `hasInformation: true` — es decir, el propio sistema la etiqueta como si tuviera 70% de confianza y contuviera información real, cuando en realidad es un texto de relleno que no tiene ninguna relación con el candidato específico que se está consultando.
- No pasa por el componente `SourceVerification` / botón "Ver fuente oficial" que se diseñó específicamente para evitar este escenario.

Esto viola directamente el principio rector documentado en el propio proyecto ("La IA nunca debe inventar información. Todas las respuestas deben estar respaldadas por fuentes verificables") y el requisito explícito de "Anti-Fake News" que se le pidió a Manus. Es importante entender **cómo llegó a pasar**: se introdujo en respuesta a un prompt razonable en apariencia ("el chat está roto, no lo dejes en blanco ni congelado, simula una respuesta local si el backend falla") — es decir, una instrucción bien intencionada para resolver un síntoma de UX terminó introduciendo el riesgo reputacional y legal más serio de todo el proyecto. Es una lección de proceso reutilizable para cualquiera de las ideas de este backlog: **nunca pedirle a una IA de desarrollo que "simule" una respuesta en un sistema cuya propuesta de valor es no inventar información** — la corrección correcta ante un fallo del backend es siempre mostrar un estado de error explícito ("no se pudo procesar tu pregunta, intenta de nuevo"), nunca fabricar contenido.

**Acción obligatoria antes de continuar con esta idea:** eliminar `generateFallbackResponse` y `FALLBACK_RESPONSES` por completo, y reemplazarlos por un estado de error visible y honesto.

### 6.3 El bug de OAuth nunca se arregló — se rodeó con un bypass hardcodeado

El error `{"error": "OAuth callback failed"}` que persistió por "dos días" según el usuario nunca se diagnosticó ni se corrigió en su causa raíz (probablemente el entorno de preview de Manus, `*.manus.computer`, no soporta bien el flujo de redirección OAuth real). En su lugar, se aplicó un rodeo: `server/_core/context.ts` y `server/services/db.ts` fuerzan que, **si `process.env.NODE_ENV === "development"`**, cualquier usuario reciba automáticamente el rol `master_admin`, con un usuario ficticio hardcodeado (`openId: "dev-master-hardcoded"`).

**La parte buena, verificada en código:** el bypass sí está condicionado a `NODE_ENV === "development"` — no es un agujero abierto incondicionalmente para cualquiera en cualquier entorno, como podría temerse.

**El riesgo real:** en plataformas de bajo código como Manus (y similares), es habitual que el entorno de "publicación" (`Publicar` en la interfaz) reutilice la misma configuración que el entorno de desarrollo si nadie fija explícitamente `NODE_ENV=production` en el paso de despliegue. Si eso ocurre, **cualquier persona que inicie sesión en la plataforma publicada obtendría automáticamente rol de administrador total**, con permiso para editar candidatos, partidos, e investigaciones — una vulnerabilidad catastrófica para un producto cuya propuesta de valor es justamente la integridad de la información política. **Antes de publicar esta plataforma con datos reales, hay que verificar explícitamente y por fuera del chat con Manus (revisando la consola/variables de entorno reales del despliegue) que `NODE_ENV` está en `production`**, y lo ideal sería eliminar el bypass del código en vez de confiar en una variable de entorno para desactivarlo.

### 6.4 El script de seeding no corre en el entorno de Manus — y el estado real de los partidos quedó ambiguo

`seed-parties.mjs` es un script de Node que abre una conexión MySQL directa con credenciales por variables de entorno (`DB_HOST`, `DB_USER`, etc.) — un patrón que no funciona dentro del runtime gestionado/sandboxed de Manus, que no expone acceso directo a la base de datos de esa forma. Esto se confirma en la propia transcripción ("El script de seeding requiere acceso directo a la BD. Voy a crear una solución alternativa usando un endpoint tRPC"). El propio `todo.md` del proyecto, a la fecha del zip auditado, todavía tiene sin marcar: `[ ] Ejecutar seeding de partidos reales` y `[ ] Validar datos en BD` — pese a que en el chat se reportó "✅ Fase 4 COMPLETADA" con los 9 partidos "ya en la BD". **Lección de proceso:** en plataformas de bajo código, cualquier script que requiera credenciales directas de infraestructura (DB, SSH, etc.) probablemente no es ejecutable dentro del sandbox — hay que pedir desde el principio un endpoint de aplicación (como terminaron haciendo), no un script externo.

### 6.5 Lo que sí está bien construido (para no perder de vista lo positivo)

- El router de RAG (`server/routers/rag.ts`) sí filtra correctamente por `candidateId` en cada llamada relevante (chat, análisis de plan de gobierno, carga de PDF) — el aislamiento para evitar que la IA mezcle propuestas de dos candidatos distintos está bien diseñado a nivel de backend, aunque hoy sea inalcanzable desde el frontend público (§6.1).
- El esquema de base de datos (`DATABASE_SCHEMA.sql`, 18KB) cubre un modelo relacional razonablemente completo: candidatos, partidos, cargos, regiones, planes de gobierno, chunks de documentos, análisis de IA, promesas, resultados de promesas, conversaciones y mensajes de chat.
- El sistema de auditoría (`audit_logs`) y RBAC (`master_admin` / `data_editor`) sí está modelado con el mismo criterio de transparencia que se usó en Fidu (Ficha-02, §5.3) — quién montó qué información y cuándo queda registrado, al menos en el diseño de la tabla.
- Los 9 partidos colombianos reales sembrados en `seed-parties.mjs` (Pacto Histórico, Centro Democrático, Partido Liberal Colombiano, Partido Conservador Colombiano, Alianza Verde, Cambio Radical, Partido de la U, Nuevo Liberalismo, Dignidad y Compromiso) son nombres reales y verificables — a diferencia del catálogo de fiduciarias de Fidu, esta lista es corta y fácil de contrastar contra el Consejo Nacional Electoral antes de publicar.

---

## 7. Módulos funcionales propuestos (estado: mayormente diseño, no todos construidos)

| Módulo | Diseñado | Backend real (tRPC/BD) | Frontend público conectado |
|---|---|---|---|
| Perfil del candidato (datos básicos) | Sí | Sí | **No** (§6.1) |
| Línea de tiempo política | Sí | Parcial | **No** |
| Promesas vs. resultados + Índice de Cumplimiento | Sí | Sí (tablas `promises`, `promise_results`) | **No** |
| Plan de gobierno inteligente (resumen por IA en 7 categorías) | Sí | Sí | **No** |
| Chat conversacional RAG | Sí | Sí, con aislamiento por candidato | Conectado, pero con fallback que fabrica respuestas (§6.2) — **peor que no tenerlo** hasta que se corrija |
| Investigaciones y controversias (con estados legales) | Sí (bien especificado) | **No existe la tabla `investigations` todavía** | No |
| Sistema de scoring (Experiencia, Cumplimiento, Integridad) | Sí | Parcial (`candidate_scores` diseñada, servicio con 3 algoritmos, router incompleto según `todo.md`) | No verificado |
| Compatibilidad electoral / Match con el votante | Sí | Parcial (`electoral_questionnaire`, `electoral_compatibility`) | No verificado |
| Comparador de candidatos | Sí | — | Existe una ruta `/compare` (`CompareView`), no auditada en detalle |
| Panel de administración (RBAC + auditoría + gestión de candidatos) | Sí | Sí | Sí, y es lo único que el usuario confirmó ver funcionando (con el riesgo de §6.3) |
| Alertas inteligentes, verificador de discursos, dashboards de votante/banco (ideas de expansión) | Solo conceptual | No | No |

---

## 8. Roadmap recomendado (revisado a la luz de la auditoría, no solo de la conversación original)

A diferencia de la lista de fases que se venía siguiendo (Scoring → Compatibilidad → Caching → UI → Landing → Backend "organizado"), el orden correcto desde donde está el proyecto **hoy** es distinto, porque el hallazgo de §6.1 y §6.2 cambia las prioridades:

1. **Urgente — corregir el fallback fabricado del chat (§6.2).** Es un riesgo activo de reputación/legal, no una mejora de producto. No requiere backend nuevo, es borrar código.
2. **Urgente — conectar `LandingPage.tsx` y `CandidateDetail.tsx` al backend real (tRPC) en vez de a `useCandidates.ts` / arreglos hardcodeados (§6.1).** Sin esto, ningún avance de backend futuro se va a "ver", y se repetirá el mismo ciclo de frustración documentado en toda la conversación.
3. **Eliminar el hook `useCandidates.ts` y su data de Uruguay por completo**, no solo dejar de usarlo — para que no vuelva a aparecer si otro componente lo importa por error en el futuro.
4. **Verificar `NODE_ENV` en el entorno publicado antes de cualquier dato real (§6.3)**, e idealmente remover el bypass de `master_admin` del código fuente en vez de confiar en la variable de entorno.
5. Construir la tabla y UI de `investigations` (controversias/procesos judiciales) — es el módulo legalmente más sensible y hoy no existe.
6. Terminar scoring y compatibilidad electoral (lo que ya estaba en curso).
7. Revisión legal (§4) antes de cargar el primer candidato real (no de prueba).
8. Consejo asesor externo simbólico (§4) antes de cualquier lanzamiento público.

---

## 9. Riesgos y próximos pasos inmediatos

1. **No cargar candidatos reales todavía** — el chat puede fabricar información sobre una persona real (§6.2), lo cual es un riesgo legal directo y no hipotético.
2. **No publicar la app ("Publicar" en Manus) sin verificar `NODE_ENV`** — riesgo de escalación de privilegios total (§6.3).
3. Auditar (y probablemente reescribir desde cero) la capa de datos del frontend público antes de seguir pidiendo features nuevas — seguir agregando funcionalidades sobre `LandingPage.tsx`/`CandidateDetail.tsx` tal como están hoy es construir sobre una base que no lee la base de datos real.
4. Definir con el usuario si el nombre final del producto y la marca ya están decididos (en la conversación se mencionaron variantes como "TrustBuild AI", "FidControl", "Nexum Fiduciaria" — pero esos nombres corresponden conceptualmente a la propuesta de Fidu/GRC, no a esta plataforma política; conviene no cruzar el naming entre las dos ideas de este backlog).
5. Antes de escalar el scoring y la compatibilidad electoral, decidir y documentar la metodología exacta de cada índice de forma pública (ya se identificó como requisito en el diseño original) — hoy los pesos (`años_cargo * 0.6 + títulos * 0.4`, etc.) están en `AUDIT_STATUS.md` como propuesta, no como algo validado con nadie externo al equipo.
6. Revisión legal formal antes de cualquier lanzamiento con datos reales (§4).
