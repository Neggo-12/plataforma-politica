import { useEffect, useState } from 'react';
import type { Candidate, CandidateProfile, SearchFilters, FilterOptions, Party, Position, Region } from '@/../../shared/types';

// Mock data - En producción, esto vendría de una API real conectada a Supabase
const mockCandidates: Candidate[] = [
  {
    id: '1',
    full_name: 'Juan Pérez García',
    birth_date: '1965-03-15',
    age: 59,
    photo_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Juan',
    bio: 'Abogado con amplia experiencia en política social y derechos humanos.',
    party_id: '1',
    position_id: '1',
    region_id: '1',
    political_experience_years: 25,
    education_level: 'master',
    email: 'juan.perez@example.com',
    website: 'www.juanperez.uy',
    is_active: true,
    created_at: '2024-01-01',
    updated_at: '2024-06-01',
  },
  {
    id: '2',
    full_name: 'María López Rodríguez',
    birth_date: '1972-07-22',
    age: 51,
    photo_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria',
    bio: 'Economista especializada en política fiscal y desarrollo económico.',
    party_id: '2',
    position_id: '1',
    region_id: '1',
    political_experience_years: 20,
    education_level: 'master',
    email: 'maria.lopez@example.com',
    website: 'www.marialopez.uy',
    is_active: true,
    created_at: '2024-01-01',
    updated_at: '2024-06-01',
  },
  {
    id: '3',
    full_name: 'Carlos Martínez Silva',
    birth_date: '1968-11-08',
    age: 55,
    photo_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos',
    bio: 'Ingeniero civil con experiencia en infraestructura pública.',
    party_id: '3',
    position_id: '2',
    region_id: '2',
    political_experience_years: 18,
    education_level: 'bachelor',
    email: 'carlos.martinez@example.com',
    website: 'www.carlosmartinez.uy',
    is_active: true,
    created_at: '2024-01-01',
    updated_at: '2024-06-01',
  },
];

const mockParties: Party[] = [
  { id: '1', name: 'Frente Amplio', acronym: 'FA', color: '#E74C3C', founded_year: 1971, created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: '2', name: 'Partido Nacional', acronym: 'PN', color: '#0066CC', founded_year: 1836, created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: '3', name: 'Partido Colorado', acronym: 'PC', color: '#FF6B6B', founded_year: 1836, created_at: '2024-01-01', updated_at: '2024-01-01' },
  { id: '4', name: 'Cabildo Abierto', acronym: 'CA', color: '#27AE60', founded_year: 2019, created_at: '2024-01-01', updated_at: '2024-01-01' },
];

const mockPositions: Position[] = [
  { id: '1', name: 'Presidente', level: 'national', created_at: '2024-01-01' },
  { id: '2', name: 'Senador', level: 'national', created_at: '2024-01-01' },
  { id: '3', name: 'Diputado', level: 'national', created_at: '2024-01-01' },
  { id: '4', name: 'Gobernador', level: 'regional', created_at: '2024-01-01' },
  { id: '5', name: 'Alcalde', level: 'municipal', created_at: '2024-01-01' },
];

const mockRegions: Region[] = [
  { id: '1', name: 'Montevideo', level: 'city', country: 'Uruguay', created_at: '2024-01-01' },
  { id: '2', name: 'Canelones', level: 'city', country: 'Uruguay', created_at: '2024-01-01' },
  { id: '3', name: 'Maldonado', level: 'city', country: 'Uruguay', created_at: '2024-01-01' },
  { id: '4', name: 'Colonia', level: 'city', country: 'Uruguay', created_at: '2024-01-01' },
  { id: '5', name: 'Salto', level: 'city', country: 'Uruguay', created_at: '2024-01-01' },
];

// Hook para obtener todos los candidatos
export function useCandidates(filters?: SearchFilters) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    try {
      let filtered = [...mockCandidates];

      if (filters) {
        if (filters.search) {
          const search = filters.search.toLowerCase();
          filtered = filtered.filter(c => c.full_name.toLowerCase().includes(search));
        }
        if (filters.party_id) {
          filtered = filtered.filter(c => c.party_id === filters.party_id);
        }
        if (filters.position_id) {
          filtered = filtered.filter(c => c.position_id === filters.position_id);
        }
        if (filters.region_id) {
          filtered = filtered.filter(c => c.region_id === filters.region_id);
        }
        if (filters.is_active !== undefined) {
          filtered = filtered.filter(c => c.is_active === filters.is_active);
        }
      }

      setCandidates(filtered);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar candidatos');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  return { candidates, loading, error };
}

// Hook para obtener un candidato específico
export function useCandidate(candidateId: string) {
  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!candidateId) return;

    setLoading(true);
    try {
      const found = mockCandidates.find(c => c.id === candidateId);
      if (!found) {
        throw new Error('Candidato no encontrado');
      }

      const party = mockParties.find(p => p.id === found.party_id);
      const position = mockPositions.find(p => p.id === found.position_id);
      const region = mockRegions.find(r => r.id === found.region_id);

      const profile: CandidateProfile = {
        ...found,
        party,
        position,
        region,
        promises: [],
        timeline: [],
      };

      setCandidate(profile);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar candidato');
    } finally {
      setLoading(false);
    }
  }, [candidateId]);

  return { candidate, loading, error };
}

// Hook para obtener opciones de filtro
export function useFilterOptions() {
  const [options, setOptions] = useState<FilterOptions>({
    parties: [],
    positions: [],
    regions: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    try {
      setOptions({
        parties: mockParties,
        positions: mockPositions,
        regions: mockRegions,
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar opciones de filtro');
    } finally {
      setLoading(false);
    }
  }, []);

  return { options, loading, error };
}

// Hook para obtener estadísticas de promesas
export function useCandidateStats(candidateId: string) {
  const [stats, setStats] = useState({
    total_promises: 0,
    fulfilled_promises: 0,
    partially_fulfilled_promises: 0,
    not_fulfilled_promises: 0,
    fulfillment_percentage: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!candidateId) return;

    setLoading(true);
    try {
      // Mock data - En producción vendría de la base de datos
      setStats({
        total_promises: 4,
        fulfilled_promises: 1,
        partially_fulfilled_promises: 2,
        not_fulfilled_promises: 1,
        fulfillment_percentage: 42.5,
      });
    } finally {
      setLoading(false);
    }
  }, [candidateId]);

  return { stats, loading };
}
