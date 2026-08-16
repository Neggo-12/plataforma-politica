# Plataforma de Inteligencia Política - MVP

Una plataforma web neutral e imparcial para consultar información política, perfiles de candidatos, línea de tiempo política y seguimiento de promesas vs resultados.

---

## Características Principales

### 1. Listado de Candidatos
- **Búsqueda por nombre**: Encuentra candidatos rápidamente
- **Filtros avanzados**: Por partido político, cargo y región/ciudad
- **Tarjetas informativas**: Resumen de cada candidato con foto, partido, experiencia y porcentaje de cumplimiento

### 2. Perfil del Candidato
- **Información personal**: Nombre, edad, formación académica, experiencia política
- **Línea de tiempo política**: Eventos verificados de su carrera política
- **Promesas vs Resultados**: Seguimiento detallado del cumplimiento de promesas
- **Estadísticas**: Porcentaje general de cumplimiento de promesas

### 3. Módulo de Promesas vs Resultados
- **Estados de promesas**: Cumplida, Parcialmente Cumplida, No Cumplida, En Progreso, Abandonada
- **Porcentaje de avance**: Indicador visual del progreso de cada promesa
- **Categorización**: Organización por áreas (educación, economía, infraestructura, etc.)
- **Verificación**: Indicador de promesas verificadas por fuentes confiables

### 4. Comparador de Candidatos
- **Comparación lado a lado**: Visualiza dos candidatos simultáneamente
- **Análisis comparativo**: Experiencia, formación, cumplimiento de promesas
- **Datos estructurados**: Fácil identificación de similitudes y diferencias

### 5. Filtros y Búsqueda
- **Búsqueda por nombre**: Búsqueda en tiempo real
- **Filtro por partido**: Selecciona uno o varios partidos
- **Filtro por cargo**: Presidente, Senador, Diputado, Gobernador, Alcalde
- **Filtro por ciudad**: Selecciona la región donde compite el candidato

---

## Diseño y Filosofía

### Minimalismo Institucional
La plataforma utiliza una filosofía de diseño **neutral e imparcial** para garantizar que ningún partido político sea favorecido visualmente.

**Paleta de Colores:**
- **Blanco** (`#FFFFFF`): Fondo principal
- **Gris Oscuro** (`#1A1A1A`): Texto principal
- **Azul Institucional** (`#2C5282`): Acentos y botones primarios
- **Verde** (`#4B7C5E`): Promesas cumplidas
- **Amarillo** (`#C9A961`): Promesas parcialmente cumplidas
- **Rojo** (`#A84C3A`): Promesas no cumplidas

**Tipografía:**
- **Poppins Bold (700)**: Títulos y encabezados
- **Inter Regular (400)**: Cuerpo de texto
- **Inter Medium (500)**: Énfasis y labels

**Principios de Diseño:**
- Espaciado generoso para reducir ruido visual
- Bordes sutiles sin sombras profundas
- Transiciones rápidas (150ms) para feedback inmediato
- Iconografía lineal minimalista
- Accesibilidad WCAG AA

---

## Estructura de la Aplicación

```
political_intelligence_platform/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx              # Listado de candidatos
│   │   │   ├── CandidateProfile.tsx  # Perfil del candidato
│   │   │   ├── CompareView.tsx       # Comparador
│   │   │   └── NotFound.tsx          # Página 404
│   │   ├── components/
│   │   │   ├── CandidateCard.tsx     # Tarjeta de candidato
│   │   │   ├── PoliticalTimeline.tsx # Línea de tiempo
│   │   │   ├── PromisesModule.tsx    # Módulo de promesas
│   │   │   └── ui/                   # Componentes shadcn/ui
│   │   ├── hooks/
│   │   │   └── useCandidates.ts      # Hooks para datos
│   │   ├── lib/
│   │   │   └── supabase.ts           # Cliente de Supabase
│   │   ├── App.tsx                   # Rutas principales
│   │   ├── index.css                 # Estilos globales
│   │   └── main.tsx                  # Punto de entrada
│   └── public/
├── shared/
│   └── types.ts                      # Tipos TypeScript compartidos
├── DATABASE_SCHEMA.sql               # Esquema de la base de datos
├── SUPABASE_SETUP.md                 # Guía de configuración
└── PROJECT_README.md                 # Este archivo
```

---

## Instalación y Configuración

### Requisitos Previos
- Node.js 18+
- pnpm (gestor de paquetes)
- Cuenta en Supabase (gratuita)

### Paso 1: Clonar el Repositorio
```bash
git clone <repository-url>
cd political_intelligence_platform
```

### Paso 2: Instalar Dependencias
```bash
pnpm install
```

### Paso 3: Configurar Supabase
1. Crea un proyecto en [Supabase](https://supabase.com)
2. Ejecuta el esquema SQL desde `DATABASE_SCHEMA.sql`
3. Copia las credenciales en un archivo `.env.local`:

```env
VITE_SUPABASE_URL=https://[project-id].supabase.co
VITE_SUPABASE_ANON_KEY=[your-anon-key]
```

### Paso 4: Iniciar el Servidor de Desarrollo
```bash
pnpm dev
```

La aplicación estará disponible en `http://localhost:3000`

---

## Estructura de la Base de Datos

### Tablas Principales

| Tabla | Descripción |
|-------|-------------|
| `parties` | Partidos políticos |
| `positions` | Cargos políticos (Presidente, Senador, etc.) |
| `regions` | Regiones/ciudades |
| `candidates` | Perfil de candidatos |
| `political_timeline` | Eventos políticos importantes |
| `promises` | Promesas políticas |
| `promise_results` | Seguimiento del cumplimiento |

### Vistas Útiles

| Vista | Descripción |
|-------|-------------|
| `candidate_promise_stats` | Estadísticas agregadas de promesas |
| `candidate_timeline_view` | Línea de tiempo completa por candidato |

Para más detalles, consulta `DATABASE_SCHEMA.sql` y `SUPABASE_SETUP.md`.

---

## Rutas de la Aplicación

| Ruta | Descripción |
|------|-------------|
| `/` | Página de inicio con listado de candidatos |
| `/candidate/:id` | Perfil detallado de un candidato |
| `/compare` | Comparador de candidatos |
| `/404` | Página no encontrada |

---

## Flujo de Datos

```
Home (Listado)
    ↓
    ├─→ Filtros (partido, cargo, ciudad)
    ├─→ Búsqueda por nombre
    └─→ Tarjetas de candidatos
            ↓
            └─→ Click en tarjeta
                    ↓
                    └─→ CandidateProfile
                            ├─→ Información personal
                            ├─→ Línea de tiempo
                            └─→ Promesas vs Resultados

CompareView
    ↓
    ├─→ Seleccionar candidato 1
    ├─→ Seleccionar candidato 2
    └─→ Comparación lado a lado
```

---

## Datos de Demostración

El esquema SQL incluye datos de demostración con:
- **3 candidatos** de diferentes partidos
- **4 partidos políticos** (Frente Amplio, Partido Nacional, Partido Colorado, Cabildo Abierto)
- **5 cargos políticos** (Presidente, Senador, Diputado, Gobernador, Alcalde)
- **5 regiones** (Montevideo, Canelones, Maldonado, Colonia, Salto)
- **4 promesas** con seguimiento de cumplimiento

Para agregar más datos, modifica o extiende las sentencias `INSERT` en `DATABASE_SCHEMA.sql`.

---

## Próximas Fases de Desarrollo

### Fase 2: Autenticación y Administración
- Implementar autenticación con Supabase Auth
- Panel de administración para actualizar promesas
- Verificación de promesas por administradores

### Fase 3: Análisis Avanzado
- Gráficos de tendencias de cumplimiento
- Análisis por categoría de promesa
- Comparativas históricas

### Fase 4: Características Sociales
- Comentarios y discusiones
- Compartir perfiles en redes sociales
- Notificaciones de actualizaciones

### Fase 5: Escalabilidad
- Implementar búsqueda full-text
- Caché de datos
- Optimización de rendimiento
- Integración con APIs de noticias

---

## Guía de Desarrollo

### Agregar un Nuevo Candidato

1. En Supabase SQL Editor, ejecuta:

```sql
INSERT INTO candidates (
  full_name, birth_date, party_id, position_id, region_id,
  political_experience_years, education_level, bio, email, website
) VALUES (
  'Nombre del Candidato',
  '1970-01-01',
  (SELECT id FROM parties WHERE acronym = 'FA'),
  (SELECT id FROM positions WHERE name = 'Presidente'),
  (SELECT id FROM regions WHERE name = 'Montevideo'),
  15,
  'master',
  'Biografía del candidato',
  'email@example.com',
  'www.website.com'
);
```

### Agregar una Promesa

```sql
INSERT INTO promises (
  candidate_id, title, description, category, announced_date, target_date, source_name
) VALUES (
  (SELECT id FROM candidates WHERE full_name = 'Nombre del Candidato'),
  'Título de la promesa',
  'Descripción detallada',
  'education',
  '2024-01-01',
  '2026-12-31',
  'Programa de Gobierno 2024'
);
```

### Actualizar el Cumplimiento de una Promesa

```sql
INSERT INTO promise_results (
  promise_id, status, completion_percentage, description, evaluation_date, verified_by
) VALUES (
  (SELECT id FROM promises WHERE title = 'Título de la promesa' LIMIT 1),
  'in_progress',
  50,
  'Descripción del progreso',
  '2024-06-30',
  'Instituto de Evaluación'
);
```

---

## Mejores Prácticas

### Neutralidad Política
- No uses colores de partidos en la interfaz
- Mantén la información verificada y actualizada
- Cita fuentes confiables para todas las promesas

### Accesibilidad
- Usa contraste suficiente (WCAG AA)
- Incluye alt text en todas las imágenes
- Asegura navegación por teclado

### Rendimiento
- Optimiza imágenes antes de subir
- Usa lazy loading para listas largas
- Implementa caché cuando sea apropiado

---

## Solución de Problemas

### La aplicación no carga datos
1. Verifica que las credenciales de Supabase sean correctas
2. Comprueba que el esquema SQL se ejecutó completamente
3. Revisa la consola del navegador para errores

### Los filtros no funcionan
1. Asegúrate de que los datos existan en la base de datos
2. Verifica que los IDs de partido, cargo y región sean correctos
3. Revisa la consola del servidor para errores de consulta

### Problemas de rendimiento
1. Implementa paginación para listas grandes
2. Usa índices en las columnas de búsqueda frecuente
3. Considera usar búsqueda full-text para búsquedas complejas

---

## Contacto y Soporte

Para reportar problemas o sugerencias, por favor abre un issue en el repositorio.

---

## Licencia

Este proyecto está bajo licencia MIT.

---

## Agradecimientos

- Diseño inspirado en plataformas de gobierno abierto
- Datos de demostración ficticios para propósitos educativos
- Construido con React, TypeScript, Tailwind CSS y Supabase
