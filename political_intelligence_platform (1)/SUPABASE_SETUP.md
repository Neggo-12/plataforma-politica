# Guía de Configuración de Supabase para la Plataforma de Inteligencia Política

## Descripción General

Esta guía proporciona instrucciones paso a paso para configurar la base de datos en Supabase, ejecutar el esquema SQL y conectar la aplicación frontend.

---

## Paso 1: Crear un Proyecto en Supabase

1. Accede a [https://supabase.com](https://supabase.com)
2. Inicia sesión o crea una cuenta
3. Haz clic en "New Project"
4. Completa los detalles:
   - **Project Name**: `political-intelligence-platform`
   - **Database Password**: Crea una contraseña segura
   - **Region**: Selecciona la región más cercana a tu ubicación
   - **Pricing Plan**: Inicia con el plan gratuito

5. Espera a que se cree el proyecto (aproximadamente 2-3 minutos)

---

## Paso 2: Ejecutar el Esquema SQL

1. En el dashboard de Supabase, ve a **SQL Editor**
2. Haz clic en "New Query"
3. Copia y pega el contenido completo del archivo `DATABASE_SCHEMA.sql`
4. Haz clic en "Run" para ejecutar el esquema

**Nota**: El esquema incluye:
- 7 tablas principales (parties, positions, regions, candidates, political_timeline, promises, promise_results)
- 2 vistas útiles para consultas frecuentes
- Triggers para actualizar timestamps automáticamente
- Datos de demostración (seed data) con 3 candidatos y 4 promesas

---

## Paso 3: Obtener las Credenciales de Conexión

1. Ve a **Project Settings** → **API**
2. Copia los siguientes valores:
   - **Project URL**: `https://[project-id].supabase.co`
   - **Anon Key**: La clave pública para el cliente
   - **Service Role Key**: La clave privada para operaciones del servidor

3. Crea un archivo `.env.local` en la raíz del proyecto:

```env
VITE_SUPABASE_URL=https://[project-id].supabase.co
VITE_SUPABASE_ANON_KEY=[your-anon-key]
```

---

## Paso 4: Instalar y Configurar el Cliente de Supabase

1. Instala el cliente de Supabase:

```bash
pnpm add @supabase/supabase-js
```

2. Crea un archivo `client/src/lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

3. Actualiza los hooks en `client/src/hooks/useCandidates.ts` para usar Supabase en lugar de mock data:

```typescript
import { supabase } from '@/lib/supabase';

export function useCandidates(filters?: SearchFilters) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    (async () => {
      try {
        let query = supabase.from('candidates').select('*');

        if (filters?.search) {
          query = query.ilike('full_name', `%${filters.search}%`);
        }
        if (filters?.party_id) {
          query = query.eq('party_id', filters.party_id);
        }
        if (filters?.position_id) {
          query = query.eq('position_id', filters.position_id);
        }
        if (filters?.region_id) {
          query = query.eq('region_id', filters.region_id);
        }

        const { data, error: err } = await query;
        if (err) throw err;

        setCandidates(data || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error');
      } finally {
        setLoading(false);
      }
    })();
  }, [filters]);

  return { candidates, loading, error };
}
```

---

## Paso 5: Verificar la Conexión

1. Inicia el servidor de desarrollo:

```bash
pnpm dev
```

2. Abre la aplicación en `http://localhost:3000`
3. Verifica que los candidatos se cargan desde Supabase
4. Prueba los filtros

---

## Estructura de la Base de Datos

### Tabla: `parties`
Almacena información sobre partidos políticos.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | UUID | Identificador único |
| name | VARCHAR | Nombre del partido |
| acronym | VARCHAR | Sigla (ej: FA, PN) |
| color | VARCHAR | Color hexadecimal para visualización |
| description | TEXT | Descripción del partido |
| founded_year | INTEGER | Año de fundación |

### Tabla: `candidates`
Perfil principal del candidato.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | UUID | Identificador único |
| full_name | VARCHAR | Nombre completo |
| birth_date | DATE | Fecha de nacimiento |
| age | INTEGER | Edad (calculada automáticamente) |
| photo_url | TEXT | URL de la foto |
| bio | TEXT | Biografía corta |
| party_id | UUID | Referencia a partido |
| position_id | UUID | Cargo al que aspira |
| region_id | UUID | Región donde compite |
| political_experience_years | INTEGER | Años de experiencia |
| education_level | VARCHAR | Nivel de formación |

### Tabla: `political_timeline`
Eventos políticos importantes.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | UUID | Identificador único |
| candidate_id | UUID | Referencia a candidato |
| event_type | VARCHAR | Tipo de evento |
| title | VARCHAR | Título del evento |
| description | TEXT | Descripción |
| event_date | DATE | Fecha del evento |
| verified | BOOLEAN | ¿Fue verificado? |

### Tabla: `promises`
Promesas políticas.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | UUID | Identificador único |
| candidate_id | UUID | Referencia a candidato |
| title | VARCHAR | Título de la promesa |
| description | TEXT | Descripción |
| category | VARCHAR | Categoría (educación, economía, etc.) |
| announced_date | DATE | Fecha de anuncio |
| target_date | DATE | Fecha objetivo |

### Tabla: `promise_results`
Seguimiento del cumplimiento de promesas.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | UUID | Identificador único |
| promise_id | UUID | Referencia a promesa |
| status | VARCHAR | Estado (fulfilled, partially_fulfilled, etc.) |
| completion_percentage | INTEGER | Porcentaje de cumplimiento |
| evaluation_date | DATE | Fecha de evaluación |
| verified_by | VARCHAR | Quién verificó |

---

## Vistas SQL Útiles

### Vista: `candidate_promise_stats`
Proporciona estadísticas agregadas de promesas por candidato.

```sql
SELECT * FROM candidate_promise_stats;
```

Retorna:
- `total_promises`: Total de promesas
- `fulfilled_promises`: Promesas cumplidas
- `partially_fulfilled_promises`: Promesas parcialmente cumplidas
- `not_fulfilled_promises`: Promesas no cumplidas
- `fulfillment_percentage`: Porcentaje de cumplimiento

### Vista: `candidate_timeline_view`
Proporciona la línea de tiempo completa de un candidato.

```sql
SELECT * FROM candidate_timeline_view WHERE candidate_id = 'uuid-del-candidato';
```

---

## Consultas SQL Comunes

### Obtener todos los candidatos con estadísticas

```sql
SELECT * FROM candidate_promise_stats ORDER BY fulfillment_percentage DESC;
```

### Obtener promesas de un candidato

```sql
SELECT p.*, pr.status, pr.completion_percentage
FROM promises p
LEFT JOIN promise_results pr ON p.id = pr.promise_id
WHERE p.candidate_id = 'uuid-del-candidato'
ORDER BY p.announced_date DESC;
```

### Obtener línea de tiempo de un candidato

```sql
SELECT * FROM political_timeline
WHERE candidate_id = 'uuid-del-candidato'
ORDER BY event_date DESC;
```

### Filtrar candidatos por partido y región

```sql
SELECT c.*, p.name as party_name, r.name as region_name
FROM candidates c
JOIN parties p ON c.party_id = p.id
JOIN regions r ON c.region_id = r.id
WHERE p.id = 'uuid-del-partido' AND r.id = 'uuid-de-la-region'
ORDER BY c.full_name;
```

---

## Seguridad y Mejores Prácticas

1. **Políticas de Fila (Row Level Security)**:
   - Habilita RLS en todas las tablas para producción
   - Crea políticas que permitan lectura pública pero restrinjan escritura

2. **Validación de Datos**:
   - Usa constraints en la base de datos
   - Valida en el frontend antes de enviar

3. **Auditoría**:
   - Los campos `created_at` y `updated_at` se actualizan automáticamente
   - Considera agregar un campo `updated_by` para auditoría

4. **Backups**:
   - Supabase realiza backups automáticos
   - Configura backups adicionales en Settings → Backups

---

## Próximos Pasos

1. Implementar autenticación con Supabase Auth
2. Agregar funcionalidad de administración para actualizar promesas
3. Implementar notificaciones cuando se actualicen promesas
4. Agregar análisis y reportes
5. Implementar búsqueda full-text para mejor rendimiento

---

## Recursos Útiles

- [Documentación de Supabase](https://supabase.com/docs)
- [Cliente JavaScript de Supabase](https://supabase.com/docs/reference/javascript/introduction)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Supabase SQL Editor](https://supabase.com/docs/guides/database/sql-editor)
