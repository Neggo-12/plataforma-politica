-- ============================================================================
-- PLATAFORMA DE INTELIGENCIA POLÍTICA - ESQUEMA DE BASE DE DATOS
-- ============================================================================
-- Este esquema define la estructura completa para almacenar información
-- política neutral e imparcial: perfiles de candidatos, línea de tiempo,
-- promesas y resultados, con relaciones entre entidades.
-- ============================================================================

-- ============================================================================
-- TABLA: parties (Partidos Políticos)
-- ============================================================================
-- Almacena información sobre los partidos políticos registrados.
-- Incluye nombre, sigla, color (para visualización neutral) y descripción.
CREATE TABLE parties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  acronym VARCHAR(10) NOT NULL UNIQUE,
  color VARCHAR(7) NOT NULL DEFAULT '#2C5282', -- Color neutral (azul institucional)
  description TEXT,
  founded_year INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- TABLA: positions (Cargos Políticos)
-- ============================================================================
-- Define los cargos a los que pueden aspirar los candidatos
-- (Presidente, Senador, Diputado, Gobernador, Alcalde, etc.)
CREATE TABLE positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  level VARCHAR(50) NOT NULL, -- 'national', 'regional', 'municipal'
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- TABLA: regions (Regiones/Ciudades)
-- ============================================================================
-- Almacena ciudades, departamentos o regiones donde operan candidatos
CREATE TABLE regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  level VARCHAR(50) NOT NULL, -- 'city', 'department', 'state'
  country VARCHAR(100) DEFAULT 'Uruguay',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- TABLA: candidates (Perfil del Candidato)
-- ============================================================================
-- Información principal del candidato: nombre, foto, edad, formación, experiencia
CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Información Personal
  full_name VARCHAR(255) NOT NULL,
  birth_date DATE,
  age INTEGER GENERATED ALWAYS AS (EXTRACT(YEAR FROM AGE(birth_date))) STORED,
  photo_url TEXT, -- URL de la foto del candidato
  bio TEXT, -- Biografía corta
  
  -- Información Política
  party_id UUID NOT NULL REFERENCES parties(id) ON DELETE RESTRICT,
  position_id UUID NOT NULL REFERENCES positions(id) ON DELETE RESTRICT,
  region_id UUID NOT NULL REFERENCES regions(id) ON DELETE RESTRICT,
  
  -- Experiencia Política
  political_experience_years INTEGER DEFAULT 0,
  previous_positions TEXT, -- JSON array de cargos anteriores
  
  -- Formación Académica
  education_level VARCHAR(100), -- 'primary', 'secondary', 'bachelor', 'master', 'phd'
  education_details TEXT, -- JSON array con universidades, títulos, etc.
  
  -- Información de Contacto
  email VARCHAR(255),
  website VARCHAR(255),
  social_media TEXT, -- JSON object con redes sociales
  
  -- Metadatos
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para búsquedas frecuentes
CREATE INDEX idx_candidates_party_id ON candidates(party_id);
CREATE INDEX idx_candidates_position_id ON candidates(position_id);
CREATE INDEX idx_candidates_region_id ON candidates(region_id);
CREATE INDEX idx_candidates_full_name ON candidates(full_name);
CREATE INDEX idx_candidates_is_active ON candidates(is_active);

-- ============================================================================
-- TABLA: political_timeline (Línea de Tiempo Política)
-- ============================================================================
-- Eventos políticos importantes en la carrera del candidato
CREATE TABLE political_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  
  -- Información del Evento
  event_type VARCHAR(100) NOT NULL, -- 'election', 'appointment', 'achievement', 'controversy', 'resignation'
  title VARCHAR(255) NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  
  -- Detalles Adicionales
  position_held VARCHAR(255), -- Cargo que ocupaba en ese momento
  region_involved_id UUID REFERENCES regions(id),
  
  -- Fuente y Verificación
  source_url TEXT,
  source_name VARCHAR(255),
  verified BOOLEAN DEFAULT FALSE,
  
  -- Metadatos
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_timeline_candidate_id ON political_timeline(candidate_id);
CREATE INDEX idx_timeline_event_date ON political_timeline(event_date);
CREATE INDEX idx_timeline_event_type ON political_timeline(event_type);

-- ============================================================================
-- TABLA: promises (Promesas Políticas)
-- ============================================================================
-- Promesas o compromisos hechos por el candidato
CREATE TABLE promises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  
  -- Información de la Promesa
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100), -- 'economy', 'health', 'education', 'infrastructure', 'security', 'environment', etc.
  
  -- Cronología
  announced_date DATE NOT NULL,
  target_date DATE, -- Fecha en que se espera cumplir
  
  -- Fuente
  source_url TEXT,
  source_name VARCHAR(255),
  
  -- Metadatos
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_promises_candidate_id ON promises(candidate_id);
CREATE INDEX idx_promises_category ON promises(category);
CREATE INDEX idx_promises_announced_date ON promises(announced_date);

-- ============================================================================
-- TABLA: promise_results (Promesas vs Resultados)
-- ============================================================================
-- Seguimiento del cumplimiento de promesas
CREATE TABLE promise_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  promise_id UUID NOT NULL REFERENCES promises(id) ON DELETE CASCADE,
  
  -- Estado del Cumplimiento
  status VARCHAR(50) NOT NULL, -- 'fulfilled', 'partially_fulfilled', 'not_fulfilled', 'in_progress', 'abandoned'
  completion_percentage INTEGER DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  
  -- Evaluación
  description TEXT, -- Explicación del estado actual
  evidence_url TEXT, -- URL con evidencia del cumplimiento/incumplimiento
  evidence_source VARCHAR(255),
  
  -- Cronología
  evaluation_date DATE NOT NULL,
  last_updated DATE DEFAULT CURRENT_DATE,
  
  -- Verificación
  verified_by VARCHAR(255), -- Nombre de quien verificó
  verification_notes TEXT,
  
  -- Metadatos
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_promise_results_promise_id ON promise_results(promise_id);
CREATE INDEX idx_promise_results_status ON promise_results(status);
CREATE INDEX idx_promise_results_evaluation_date ON promise_results(evaluation_date);

-- ============================================================================
-- TABLA: candidate_comparisons (Comparaciones de Candidatos)
-- ============================================================================
-- Almacena comparaciones guardadas entre candidatos (opcional, para análisis)
CREATE TABLE candidate_comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Candidatos Comparados
  candidate_1_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  candidate_2_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  
  -- Metadatos
  comparison_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_comparisons_candidate_1 ON candidate_comparisons(candidate_1_id);
CREATE INDEX idx_comparisons_candidate_2 ON candidate_comparisons(candidate_2_id);

-- ============================================================================
-- VISTAS ÚTILES PARA CONSULTAS FRECUENTES
-- ============================================================================

-- Vista: Resumen de Candidatos con Estadísticas de Promesas
CREATE VIEW candidate_promise_stats AS
SELECT 
  c.id,
  c.full_name,
  c.party_id,
  p.name as party_name,
  c.position_id,
  pos.name as position_name,
  c.region_id,
  r.name as region_name,
  COUNT(pr.id) as total_promises,
  SUM(CASE WHEN pr.status = 'fulfilled' THEN 1 ELSE 0 END) as fulfilled_promises,
  SUM(CASE WHEN pr.status = 'partially_fulfilled' THEN 1 ELSE 0 END) as partially_fulfilled_promises,
  SUM(CASE WHEN pr.status = 'not_fulfilled' THEN 1 ELSE 0 END) as not_fulfilled_promises,
  ROUND(
    CASE 
      WHEN COUNT(pr.id) = 0 THEN 0
      ELSE (SUM(CASE WHEN pr.status = 'fulfilled' THEN 1 ELSE 0 END)::FLOAT / COUNT(pr.id) * 100)
    END, 
    2
  ) as fulfillment_percentage
FROM candidates c
LEFT JOIN parties p ON c.party_id = p.id
LEFT JOIN positions pos ON c.position_id = pos.id
LEFT JOIN regions r ON c.region_id = r.id
LEFT JOIN promises pr ON c.id = pr.candidate_id
LEFT JOIN promise_results pres ON pr.id = pres.promise_id
WHERE c.is_active = TRUE
GROUP BY c.id, c.full_name, c.party_id, p.name, c.position_id, pos.name, c.region_id, r.name;

-- Vista: Línea de Tiempo Completa por Candidato
CREATE VIEW candidate_timeline_view AS
SELECT 
  c.id as candidate_id,
  c.full_name,
  pt.event_date,
  pt.event_type,
  pt.title,
  pt.description,
  pt.position_held,
  r.name as region_name,
  pt.source_name,
  pt.verified
FROM candidates c
LEFT JOIN political_timeline pt ON c.id = pt.candidate_id
LEFT JOIN regions r ON pt.region_involved_id = r.id
WHERE c.is_active = TRUE
ORDER BY c.id, pt.event_date DESC;

-- ============================================================================
-- TRIGGERS PARA ACTUALIZAR TIMESTAMPS
-- ============================================================================

CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_parties_timestamp
BEFORE UPDATE ON parties
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER trigger_candidates_timestamp
BEFORE UPDATE ON candidates
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER trigger_timeline_timestamp
BEFORE UPDATE ON political_timeline
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER trigger_promises_timestamp
BEFORE UPDATE ON promises
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER trigger_promise_results_timestamp
BEFORE UPDATE ON promise_results
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- ============================================================================
-- DATOS DE DEMOSTRACIÓN (SEED DATA)
-- ============================================================================

-- Insertar Partidos
INSERT INTO parties (name, acronym, color, description, founded_year) VALUES
('Frente Amplio', 'FA', '#E74C3C', 'Coalición de izquierda', 1971),
('Partido Nacional', 'PN', '#0066CC', 'Partido de derecha', 1836),
('Partido Colorado', 'PC', '#FF6B6B', 'Partido de centro-derecha', 1836),
('Cabildo Abierto', 'CA', '#27AE60', 'Partido nacionalista', 2019);

-- Insertar Cargos
INSERT INTO positions (name, level, description) VALUES
('Presidente', 'national', 'Máximo cargo ejecutivo del país'),
('Senador', 'national', 'Miembro del Senado'),
('Diputado', 'national', 'Miembro de la Cámara de Diputados'),
('Gobernador', 'regional', 'Jefe ejecutivo de un departamento'),
('Alcalde', 'municipal', 'Jefe ejecutivo de un municipio');

-- Insertar Regiones
INSERT INTO regions (name, level, country) VALUES
('Montevideo', 'city', 'Uruguay'),
('Canelones', 'city', 'Uruguay'),
('Maldonado', 'city', 'Uruguay'),
('Colonia', 'city', 'Uruguay'),
('Salto', 'city', 'Uruguay');

-- Insertar Candidatos de Ejemplo
INSERT INTO candidates (
  full_name, birth_date, party_id, position_id, region_id,
  political_experience_years, education_level, bio, email, website
) VALUES
(
  'Juan Pérez García',
  '1965-03-15',
  (SELECT id FROM parties WHERE acronym = 'FA'),
  (SELECT id FROM positions WHERE name = 'Presidente'),
  (SELECT id FROM regions WHERE name = 'Montevideo'),
  25,
  'master',
  'Abogado con amplia experiencia en política social y derechos humanos.',
  'juan.perez@example.com',
  'www.juanperez.uy'
),
(
  'María López Rodríguez',
  '1972-07-22',
  (SELECT id FROM parties WHERE acronym = 'PN'),
  (SELECT id FROM positions WHERE name = 'Presidente'),
  (SELECT id FROM regions WHERE name = 'Montevideo'),
  20,
  'master',
  'Economista especializada en política fiscal y desarrollo económico.',
  'maria.lopez@example.com',
  'www.marialopez.uy'
),
(
  'Carlos Martínez Silva',
  '1968-11-08',
  (SELECT id FROM parties WHERE acronym = 'PC'),
  (SELECT id FROM positions WHERE name = 'Senador'),
  (SELECT id FROM regions WHERE name = 'Canelones'),
  18,
  'bachelor',
  'Ingeniero civil con experiencia en infraestructura pública.',
  'carlos.martinez@example.com',
  'www.carlosmartinez.uy'
);

-- Insertar Promesas de Ejemplo
INSERT INTO promises (
  candidate_id, title, description, category, announced_date, target_date, source_name
) VALUES
(
  (SELECT id FROM candidates WHERE full_name = 'Juan Pérez García'),
  'Aumentar inversión en educación',
  'Incrementar el presupuesto educativo en un 15% durante los primeros dos años de gobierno.',
  'education',
  '2024-01-15',
  '2026-01-15',
  'Programa de Gobierno 2024'
),
(
  (SELECT id FROM candidates WHERE full_name = 'Juan Pérez García'),
  'Crear 50,000 empleos nuevos',
  'Generar empleo formal a través de incentivos a pequeñas y medianas empresas.',
  'economy',
  '2024-01-15',
  '2025-12-31',
  'Programa de Gobierno 2024'
),
(
  (SELECT id FROM candidates WHERE full_name = 'María López Rodríguez'),
  'Reducir inflación al 5%',
  'Implementar políticas monetarias y fiscales para controlar la inflación.',
  'economy',
  '2024-02-01',
  '2026-06-30',
  'Propuesta Económica 2024'
),
(
  (SELECT id FROM candidates WHERE full_name = 'María López Rodríguez'),
  'Mejorar infraestructura vial',
  'Invertir en mantenimiento y modernización de carreteras nacionales.',
  'infrastructure',
  '2024-02-01',
  '2027-12-31',
  'Plan de Infraestructura 2024'
);

-- Insertar Resultados de Promesas de Ejemplo
INSERT INTO promise_results (
  promise_id, status, completion_percentage, description, evaluation_date, verified_by
) VALUES
(
  (SELECT id FROM promises WHERE title = 'Aumentar inversión en educación' LIMIT 1),
  'in_progress',
  45,
  'Se ha aumentado el presupuesto en un 8% hasta la fecha. Se espera alcanzar el 15% a fin de año.',
  '2024-06-30',
  'Instituto de Evaluación Pública'
),
(
  (SELECT id FROM promises WHERE title = 'Crear 50,000 empleos nuevos' LIMIT 1),
  'partially_fulfilled',
  60,
  'Se han creado aproximadamente 30,000 empleos formales. Se continúa con el programa.',
  '2024-06-30',
  'Ministerio de Trabajo'
),
(
  (SELECT id FROM promises WHERE title = 'Reducir inflación al 5%' LIMIT 1),
  'in_progress',
  50,
  'La inflación se ha reducido a 7.2%, en camino hacia la meta del 5%.',
  '2024-06-30',
  'Banco Central'
),
(
  (SELECT id FROM promises WHERE title = 'Mejorar infraestructura vial' LIMIT 1),
  'in_progress',
  35,
  'Se han iniciado proyectos en 5 carreteras principales. Presupuesto ejecutado: 35%.',
  '2024-06-30',
  'Ministerio de Infraestructura'
);

-- Insertar Línea de Tiempo de Ejemplo
INSERT INTO political_timeline (
  candidate_id, event_type, title, description, event_date, position_held, source_name, verified
) VALUES
(
  (SELECT id FROM candidates WHERE full_name = 'Juan Pérez García'),
  'appointment',
  'Designado como Ministro de Desarrollo Social',
  'Juan Pérez fue designado Ministro de Desarrollo Social en el gobierno anterior.',
  '2020-03-01',
  'Ministro de Desarrollo Social',
  'Diario Oficial',
  TRUE
),
(
  (SELECT id FROM candidates WHERE full_name = 'Juan Pérez García'),
  'achievement',
  'Implementación del Plan de Inclusión Social',
  'Lanzamiento exitoso del Plan de Inclusión Social que benefició a 100,000 familias.',
  '2021-06-15',
  'Ministro de Desarrollo Social',
  'Ministerio de Desarrollo Social',
  TRUE
),
(
  (SELECT id FROM candidates WHERE full_name = 'María López Rodríguez'),
  'election',
  'Electa como Senadora',
  'María López fue electa como Senadora por el departamento de Montevideo.',
  '2019-10-27',
  'Senadora',
  'Corte Electoral',
  TRUE
);

-- ============================================================================
-- COMENTARIOS Y NOTAS
-- ============================================================================
-- Este esquema está diseñado para:
-- 1. Almacenar información neutral sobre candidatos sin sesgos
-- 2. Rastrear promesas y su cumplimiento de manera objetiva
-- 3. Mantener una línea de tiempo política verificable
-- 4. Facilitar comparaciones lado a lado entre candidatos
-- 5. Permitir filtrado por ciudad, cargo y partido
--
-- Consideraciones de seguridad:
-- - Todas las URLs de fuentes deben ser verificables
-- - El campo 'verified' indica si la información fue validada
-- - Se mantienen timestamps para auditoría
-- - Las relaciones entre tablas garantizan integridad referencial
-- ============================================================================
