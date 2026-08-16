import { useState, useMemo } from 'react';
import { useRoute, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter, ArrowRight } from 'lucide-react';

// Candidatos ficticios reales para Colombia
const MOCK_CANDIDATES = [
  {
    id: '1',
    fullName: 'Carlos Andrés Moreno',
    party: 'Alianza Verde',
    position: 'Alcaldía de Medellín',
    region: 'Medellín',
    experience: 12,
    promisesFulfilled: 68,
    initials: 'CAM',
    bio: 'Ingeniero ambiental con 12 años de experiencia en gestión pública.',
  },
  {
    id: '2',
    fullName: 'María Fernanda López',
    party: 'Centro Democrático',
    position: 'Alcaldía de Bogotá',
    region: 'Bogotá',
    experience: 18,
    promisesFulfilled: 72,
    initials: 'MFL',
    bio: 'Abogada especializada en derecho administrativo y seguridad ciudadana.',
  },
  {
    id: '3',
    fullName: 'Juan Pablo Rodríguez',
    party: 'Partido Liberal Colombiano',
    position: 'Gobernación de Antioquia',
    region: 'Medellín',
    experience: 15,
    promisesFulfilled: 65,
    initials: 'JPR',
    bio: 'Economista con experiencia en desarrollo regional y empleo.',
  },
];

const HARDCODED_PARTIES = [
  { id: 'party-1', name: 'Pacto Histórico' },
  { id: 'party-2', name: 'Centro Democrático' },
  { id: 'party-3', name: 'Partido Liberal Colombiano' },
  { id: 'party-4', name: 'Partido Conservador Colombiano' },
  { id: 'party-5', name: 'Alianza Verde' },
  { id: 'party-6', name: 'Cambio Radical' },
  { id: 'party-7', name: 'Partido de la U' },
  { id: 'party-8', name: 'Nuevo Liberalismo' },
  { id: 'party-9', name: 'Dignidad y Compromiso' },
];

const COLOMBIAN_REGIONS = [
  { id: 'reg-1', name: 'Medellín' },
  { id: 'reg-2', name: 'Bogotá' },
  { id: 'reg-3', name: 'Cali' },
  { id: 'reg-4', name: 'Barranquilla' },
  { id: 'reg-5', name: 'Cartagena' },
];

const POSITIONS = [
  { id: 'pos-1', name: 'Alcaldía' },
  { id: 'pos-2', name: 'Gobernación' },
  { id: 'pos-3', name: 'Senado' },
  { id: 'pos-4', name: 'Cámara' },
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedParty, setSelectedParty] = useState<string>('all');
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');

  // Filtrar candidatos
  const filteredCandidates = useMemo(() => {
    return MOCK_CANDIDATES.filter((candidate) => {
      const matchesSearch = candidate.fullName
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesParty = selectedParty === 'all' || candidate.party === selectedParty;
      const matchesPosition =
        selectedPosition === 'all' ||
        candidate.position.toLowerCase().includes(selectedPosition.toLowerCase());
      const matchesRegion =
        selectedRegion === 'all' || candidate.region === selectedRegion;

      return matchesSearch && matchesParty && matchesPosition && matchesRegion;
    });
  }, [searchTerm, selectedParty, selectedPosition, selectedRegion]);

  const handleCandidateClick = (candidateId: string) => {
    setLocation(`/candidate/${candidateId}`);
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedParty('all');
    setSelectedPosition('all');
    setSelectedRegion('all');
  };

  const isFiltered =
    searchTerm || selectedParty !== 'all' || selectedPosition !== 'all' || selectedRegion !== 'all';

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header Premium */}
      <header className="bg-white border-b border-slate-200/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                Inteligencia Política
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Plataforma neutral e imparcial de información política
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setLocation('/compare')}
                className="border-slate-200/60 hover:bg-slate-50"
              >
                Comparar Candidatos
              </Button>
              <Button
                onClick={() => setLocation('/admin')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Panel Admin
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Filtros */}
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-4 h-4 text-slate-600" />
            <h2 className="text-sm font-semibold text-slate-900 tracking-tight">
              Filtros
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Búsqueda */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Buscar candidato..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-slate-200/60 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            {/* Partido */}
            <Select value={selectedParty} onValueChange={setSelectedParty}>
              <SelectTrigger className="border-slate-200/60">
                <SelectValue placeholder="Todos los partidos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los partidos</SelectItem>
                {HARDCODED_PARTIES.map((party) => (
                  <SelectItem key={party.id} value={party.name}>
                    {party.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Cargo */}
            <Select value={selectedPosition} onValueChange={setSelectedPosition}>
              <SelectTrigger className="border-slate-200/60">
                <SelectValue placeholder="Todos los cargos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los cargos</SelectItem>
                {POSITIONS.map((pos) => (
                  <SelectItem key={pos.id} value={pos.name}>
                    {pos.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Región */}
            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
              <SelectTrigger className="border-slate-200/60">
                <SelectValue placeholder="Todas las ciudades" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las ciudades</SelectItem>
                {COLOMBIAN_REGIONS.map((region) => (
                  <SelectItem key={region.id} value={region.name}>
                    {region.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isFiltered && (
            <div className="mt-4 flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="text-slate-600 hover:text-slate-900"
              >
                Limpiar filtros
              </Button>
            </div>
          )}
        </div>

        {/* Resultados */}
        <div>
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-900 tracking-tight">
              {filteredCandidates.length} candidatos encontrados
            </h3>
            <p className="text-sm text-slate-600">
              Haz clic en una tarjeta para ver el perfil completo
            </p>
          </div>

          {filteredCandidates.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-600">
                No se encontraron candidatos con los filtros seleccionados
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCandidates.map((candidate) => (
                <div
                  key={candidate.id}
                  onClick={() => handleCandidateClick(candidate.id)}
                  className="bg-white rounded-xl border border-slate-200/60 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer p-6 group"
                >
                  {/* Iniciales */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200/60 flex items-center justify-center">
                      <span className="text-sm font-semibold text-slate-700">
                        {candidate.initials}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {candidate.fullName}
                      </h4>
                      <p className="text-xs text-slate-600">{candidate.party}</p>
                    </div>
                  </div>

                  {/* Información */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">Cargo</span>
                      <span className="font-medium text-slate-900">
                        {candidate.position}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">Experiencia</span>
                      <span className="font-medium text-slate-900">
                        {candidate.experience} años
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">Cumplimiento</span>
                      <span className="font-medium text-slate-900">
                        {candidate.promisesFulfilled}%
                      </span>
                    </div>
                  </div>

                  {/* Barra de progreso */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{
                        width: `${candidate.promisesFulfilled}%`,
                      }}
                    />
                  </div>

                  {/* CTA */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">Ver perfil completo</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
