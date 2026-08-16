// ============================================================================
// TIPOS TYPESCRIPT PARA LA PLATAFORMA DE INTELIGENCIA POLÍTICA
// ============================================================================

// ============================================================================
// TIPOS BÁSICOS
// ============================================================================

export type UUID = string;

export type EventType = 'election' | 'appointment' | 'achievement' | 'controversy' | 'resignation';
export type PromiseStatus = 'fulfilled' | 'partially_fulfilled' | 'not_fulfilled' | 'in_progress' | 'abandoned';
export type EducationLevel = 'primary' | 'secondary' | 'bachelor' | 'master' | 'phd';
export type PositionLevel = 'national' | 'regional' | 'municipal';
export type RegionLevel = 'city' | 'department' | 'state';
export type PromiseCategory = 'economy' | 'health' | 'education' | 'infrastructure' | 'security' | 'environment' | 'social' | 'other';

// ============================================================================
// ENTIDADES DE LA BASE DE DATOS
// ============================================================================

export interface Party {
  id: UUID;
  name: string;
  acronym: string;
  color: string;
  description?: string;
  founded_year?: number;
  created_at: string;
  updated_at: string;
}

export interface Position {
  id: UUID;
  name: string;
  level: PositionLevel;
  description?: string;
  created_at: string;
}

export interface Region {
  id: UUID;
  name: string;
  level: RegionLevel;
  country: string;
  created_at: string;
}

export interface Candidate {
  id: UUID;
  full_name: string;
  birth_date?: string;
  age?: number;
  photo_url?: string;
  bio?: string;
  party_id: UUID;
  position_id: UUID;
  region_id: UUID;
  political_experience_years: number;
  previous_positions?: string; // JSON array
  education_level?: EducationLevel;
  education_details?: string; // JSON array
  email?: string;
  website?: string;
  social_media?: string; // JSON object
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PoliticalTimeline {
  id: UUID;
  candidate_id: UUID;
  event_type: EventType;
  title: string;
  description?: string;
  event_date: string;
  position_held?: string;
  region_involved_id?: UUID;
  source_url?: string;
  source_name?: string;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Promise {
  id: UUID;
  candidate_id: UUID;
  title: string;
  description: string;
  category: PromiseCategory;
  announced_date: string;
  target_date?: string;
  source_url?: string;
  source_name?: string;
  created_at: string;
  updated_at: string;
}

export interface PromiseResult {
  id: UUID;
  promise_id: UUID;
  status: PromiseStatus;
  completion_percentage: number;
  description?: string;
  evidence_url?: string;
  evidence_source?: string;
  evaluation_date: string;
  last_updated: string;
  verified_by?: string;
  verification_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CandidateComparison {
  id: UUID;
  candidate_1_id: UUID;
  candidate_2_id: UUID;
  comparison_date: string;
  created_at: string;
}

// ============================================================================
// VISTAS Y DATOS AGREGADOS
// ============================================================================

export interface CandidatePromiseStats {
  id: UUID;
  full_name: string;
  party_id: UUID;
  party_name: string;
  position_id: UUID;
  position_name: string;
  region_id: UUID;
  region_name: string;
  total_promises: number;
  fulfilled_promises: number;
  partially_fulfilled_promises: number;
  not_fulfilled_promises: number;
  fulfillment_percentage: number;
}

export interface CandidateTimelineView {
  candidate_id: UUID;
  full_name: string;
  event_date?: string;
  event_type?: EventType;
  title?: string;
  description?: string;
  position_held?: string;
  region_name?: string;
  source_name?: string;
  verified?: boolean;
}

// ============================================================================
// TIPOS PARA COMPONENTES Y VISTAS
// ============================================================================

export interface CandidateProfile extends Candidate {
  party?: Party;
  position?: Position;
  region?: Region;
  promises?: Promise[];
  timeline?: PoliticalTimeline[];
  stats?: CandidatePromiseStats;
}

export interface CandidateCard {
  id: UUID;
  full_name: string;
  photo_url?: string;
  party_name: string;
  party_color: string;
  position_name: string;
  region_name: string;
  fulfillment_percentage: number;
  age?: number;
}

export interface TimelineEvent {
  id: UUID;
  date: string;
  type: EventType;
  title: string;
  description?: string;
  verified: boolean;
}

export interface PromiseWithResult extends Promise {
  result?: PromiseResult;
  status?: PromiseStatus;
  completion_percentage?: number;
}

export interface ComparisonData {
  candidate1: CandidateProfile;
  candidate2: CandidateProfile;
  similarities: string[];
  differences: string[];
}

// ============================================================================
// TIPOS PARA FILTROS Y BÚSQUEDA
// ============================================================================

export interface SearchFilters {
  search?: string;
  party_id?: UUID;
  position_id?: UUID;
  region_id?: UUID;
  is_active?: boolean;
}

export interface FilterOptions {
  parties: Party[];
  positions: Position[];
  regions: Region[];
}

// ============================================================================
// TIPOS PARA RESPUESTAS DE API
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// ============================================================================
// TIPOS PARA FORMULARIOS
// ============================================================================

export interface CandidateFormData {
  full_name: string;
  birth_date?: string;
  photo_url?: string;
  bio?: string;
  party_id: UUID;
  position_id: UUID;
  region_id: UUID;
  political_experience_years?: number;
  education_level?: EducationLevel;
  email?: string;
  website?: string;
}

export interface PromiseFormData {
  title: string;
  description: string;
  category: PromiseCategory;
  announced_date: string;
  target_date?: string;
  source_name?: string;
}

export interface PromiseResultFormData {
  status: PromiseStatus;
  completion_percentage: number;
  description?: string;
  evidence_url?: string;
  evaluation_date: string;
  verified_by?: string;
}
