import { useState, useMemo } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCandidates, useFilterOptions } from '@/hooks/useCandidates';
import { ArrowLeft, X } from 'lucide-react';

export default function CompareView() {
  const [, setLocation] = useLocation();
  const [candidate1Id, setCandidate1Id] = useState<string>('');
  const [candidate2Id, setCandidate2Id] = useState<string>('');

  const { candidates } = useCandidates();
  const { options } = useFilterOptions();

  const candidate1 = useMemo(
    () => candidates.find((c) => c.id === candidate1Id),
    [candidate1Id, candidates]
  );

  const candidate2 = useMemo(
    () => candidates.find((c) => c.id === candidate2Id),
    [candidate2Id, candidates]
  );

  const getPartyName = (partyId: string) => {
    return options.parties.find((p) => p.id === partyId)?.name || 'Desconocido';
  };

  const getPositionName = (positionId: string) => {
    return options.positions.find((p) => p.id === positionId)?.name || 'Desconocido';
  };

  const getRegionName = (regionId: string) => {
    return options.regions.find((r) => r.id === regionId)?.name || 'Desconocido';
  };

  const ComparisonRow = ({ label, value1, value2 }: any) => (
    <div className="grid grid-cols-3 gap-4 py-4 border-b border-border last:border-b-0">
      <div className="font-medium text-muted-foreground text-sm">{label}</div>
      <div className="text-foreground">{value1 || '—'}</div>
      <div className="text-foreground">{value2 || '—'}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-50">
        <div className="container py-4 flex items-center gap-4">
          <Button
            onClick={() => setLocation('/')}
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">
              Comparador de Candidatos
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Compara lado a lado la experiencia y cumplimiento de promesas
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container section-spacing">
        {/* Selection Section */}
        <div className="bg-white border border-border rounded-lg p-6 mb-8">
          <h2 className="text-lg font-bold text-foreground mb-4">
            Selecciona Candidatos
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Candidate 1 */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Candidato 1
              </label>
              <Select value={candidate1Id} onValueChange={setCandidate1Id}>
                <SelectTrigger className="border-border bg-secondary">
                  <SelectValue placeholder="Seleccionar candidato..." />
                </SelectTrigger>
                <SelectContent>
                  {candidates.map((candidate) => (
                    <SelectItem key={candidate.id} value={candidate.id}>
                      {candidate.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Candidate 2 */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Candidato 2
              </label>
              <Select value={candidate2Id} onValueChange={setCandidate2Id}>
                <SelectTrigger className="border-border bg-secondary">
                  <SelectValue placeholder="Seleccionar candidato..." />
                </SelectTrigger>
                <SelectContent>
                  {candidates.map((candidate) => (
                    <SelectItem key={candidate.id} value={candidate.id}>
                      {candidate.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Comparison Section */}
        {candidate1 && candidate2 ? (
          <div className="bg-white border border-border rounded-lg overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-3 gap-4 bg-secondary border-b border-border p-6">
              <div className="font-bold text-foreground">Atributo</div>
              <div className="font-bold text-foreground text-center">
                {candidate1.full_name}
              </div>
              <div className="font-bold text-foreground text-center">
                {candidate2.full_name}
              </div>
            </div>

            {/* Comparison rows */}
            <div className="p-6">
              {/* Photos */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div />
                {candidate1.photo_url && (
                  <img
                    src={candidate1.photo_url}
                    alt={candidate1.full_name}
                    className="w-full aspect-square rounded-lg object-cover border border-border"
                  />
                )}
                {candidate2.photo_url && (
                  <img
                    src={candidate2.photo_url}
                    alt={candidate2.full_name}
                    className="w-full aspect-square rounded-lg object-cover border border-border"
                  />
                )}
              </div>

              {/* Information rows */}
              <ComparisonRow
                label="Partido"
                value1={getPartyName(candidate1.party_id)}
                value2={getPartyName(candidate2.party_id)}
              />
              <ComparisonRow
                label="Cargo"
                value1={getPositionName(candidate1.position_id)}
                value2={getPositionName(candidate2.position_id)}
              />
              <ComparisonRow
                label="Región"
                value1={getRegionName(candidate1.region_id)}
                value2={getRegionName(candidate2.region_id)}
              />
              <ComparisonRow
                label="Edad"
                value1={candidate1.age}
                value2={candidate2.age}
              />
              <ComparisonRow
                label="Experiencia Política"
                value1={`${candidate1.political_experience_years} años`}
                value2={`${candidate2.political_experience_years} años`}
              />
              <ComparisonRow
                label="Formación"
                value1={candidate1.education_level || '—'}
                value2={candidate2.education_level || '—'}
              />

              {/* Promises section */}
              <div className="mt-8 pt-6 border-t border-border">
                <h3 className="font-bold text-foreground mb-4">
                  Cumplimiento de Promesas
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div />
                  <div className="space-y-2">
                    <div className="bg-green-50 border border-green-200 rounded p-3 text-center">
                      <p className="text-2xl font-bold text-green-700">42.5%</p>
                      <p className="text-xs text-green-700 mt-1">Cumplimiento</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="bg-blue-50 border border-blue-200 rounded p-3 text-center">
                      <p className="text-2xl font-bold text-blue-700">58.3%</p>
                      <p className="text-xs text-blue-700 mt-1">Cumplimiento</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-border rounded-lg p-12 text-center">
            <p className="text-muted-foreground mb-4">
              Selecciona dos candidatos para ver la comparación
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border mt-16">
        <div className="container py-8 text-center text-sm text-muted-foreground">
          <p>
            Plataforma de Inteligencia Política • Información neutral e imparcial
          </p>
        </div>
      </footer>
    </div>
  );
}
