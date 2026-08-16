import { useRoute, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PoliticalTimeline } from '@/components/PoliticalTimeline';
import { PromisesModule } from '@/components/PromisesModule';
import { useCandidate, useCandidateStats } from '@/hooks/useCandidates';
import { ArrowLeft, Mail, Globe, ExternalLink } from 'lucide-react';

export default function CandidateProfile() {
  const [match, params] = useRoute('/candidate/:id');
  const [, setLocation] = useLocation();
  const candidateId = params?.id || '';

  const { candidate, loading } = useCandidate(candidateId);
  const { stats } = useCandidateStats(candidateId);

  if (!match) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-border border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Candidato no encontrado</p>
          <Button onClick={() => setLocation('/')} variant="outline">
            Volver al inicio
          </Button>
        </div>
      </div>
    );
  }

  // Mock timeline data
  const mockTimeline = [
    {
      id: '1',
      date: '2024-01-15',
      type: 'appointment' as const,
      title: 'Designado como candidato',
      description: 'Designación oficial como candidato por el partido',
      verified: true,
    },
    {
      id: '2',
      date: '2023-06-01',
      type: 'achievement' as const,
      title: 'Proyecto de ley aprobado',
      description: 'Aprobación del proyecto de ley de educación',
      verified: true,
    },
  ];

  // Mock promises data
  const mockPromises = [
    {
      id: '1',
      title: 'Aumentar inversión en educación',
      description: 'Incrementar el presupuesto educativo en un 15%',
      category: 'Educación',
      announcedDate: '2024-01-15',
      status: 'in_progress' as const,
      completionPercentage: 45,
      evaluationDate: '2024-06-30',
    },
    {
      id: '2',
      title: 'Crear 50,000 empleos nuevos',
      description: 'Generar empleo formal a través de incentivos',
      category: 'Economía',
      announcedDate: '2024-01-15',
      status: 'partially_fulfilled' as const,
      completionPercentage: 60,
      evaluationDate: '2024-06-30',
    },
  ];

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
              {candidate.full_name}
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container section-spacing">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column: Profile info */}
          <div className="lg:col-span-1">
            {/* Profile card */}
            <div className="bg-white border border-border rounded-lg p-6 space-y-4">
              {/* Photo */}
              {candidate.photo_url && (
                <img
                  src={candidate.photo_url}
                  alt={candidate.full_name}
                  className="w-full aspect-square rounded-lg object-cover border border-border"
                />
              )}

              {/* Basic info */}
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Partido
                  </p>
                  <p className="text-lg font-bold text-foreground">
                    {candidate.party?.name}
                  </p>
                </div>

                <div className="h-px bg-border" />

                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Cargo
                  </p>
                  <p className="text-lg font-bold text-foreground">
                    {candidate.position?.name}
                  </p>
                </div>

                <div className="h-px bg-border" />

                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Región
                  </p>
                  <p className="text-lg font-bold text-foreground">
                    {candidate.region?.name}
                  </p>
                </div>

                <div className="h-px bg-border" />

                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Edad
                  </p>
                  <p className="text-lg font-bold text-foreground">
                    {candidate.age} años
                  </p>
                </div>

                <div className="h-px bg-border" />

                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Experiencia Política
                  </p>
                  <p className="text-lg font-bold text-foreground">
                    {candidate.political_experience_years} años
                  </p>
                </div>

                {candidate.education_level && (
                  <>
                    <div className="h-px bg-border" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Formación
                      </p>
                      <p className="text-lg font-bold text-foreground capitalize">
                        {candidate.education_level}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Contact info */}
              {(candidate.email || candidate.website) && (
                <>
                  <div className="h-px bg-border" />
                  <div className="space-y-2">
                    {candidate.email && (
                      <a
                        href={`mailto:${candidate.email}`}
                        className="flex items-center gap-2 text-sm text-primary hover:underline"
                      >
                        <Mail className="w-4 h-4" />
                        {candidate.email}
                      </a>
                    )}
                    {candidate.website && (
                      <a
                        href={candidate.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-primary hover:underline"
                      >
                        <Globe className="w-4 h-4" />
                        {candidate.website}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Fulfillment summary */}
            <div className="bg-white border border-border rounded-lg p-6 mt-6 space-y-4">
              <h3 className="font-bold text-foreground">
                Cumplimiento de Promesas
              </h3>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-green-50 border border-green-200 rounded p-3">
                  <p className="text-2xl font-bold text-green-700">
                    {stats.fulfilled_promises}
                  </p>
                  <p className="text-xs text-green-700 mt-1">Cumplidas</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                  <p className="text-2xl font-bold text-yellow-700">
                    {stats.partially_fulfilled_promises}
                  </p>
                  <p className="text-xs text-yellow-700 mt-1">Parciales</p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded p-3">
                  <p className="text-2xl font-bold text-red-700">
                    {stats.not_fulfilled_promises}
                  </p>
                  <p className="text-xs text-red-700 mt-1">No Cumplidas</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <p className="text-2xl font-bold text-blue-700">
                    {stats.fulfillment_percentage.toFixed(0)}%
                  </p>
                  <p className="text-xs text-blue-700 mt-1">General</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Timeline and Promises */}
          <div className="lg:col-span-2 space-y-8">
            {/* Bio */}
            {candidate.bio && (
              <div className="bg-white border border-border rounded-lg p-6">
                <h2 className="text-lg font-bold text-foreground mb-4">
                  Biografía
                </h2>
                <p className="text-foreground leading-relaxed">{candidate.bio}</p>
              </div>
            )}

            {/* Timeline */}
            <div className="bg-white border border-border rounded-lg p-6">
              <h2 className="text-lg font-bold text-foreground mb-6">
                Línea de Tiempo Política
              </h2>
              <PoliticalTimeline events={mockTimeline} />
            </div>

            {/* Promises */}
            <div className="bg-white border border-border rounded-lg p-6">
              <h2 className="text-lg font-bold text-foreground mb-6">
                Promesas vs Resultados
              </h2>
              <PromisesModule
                promises={mockPromises}
                totalCount={stats.total_promises}
                fulfilledCount={stats.fulfilled_promises}
                partiallyFulfilledCount={stats.partially_fulfilled_promises}
                notFulfilledCount={stats.not_fulfilled_promises}
              />
            </div>
          </div>
        </div>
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
