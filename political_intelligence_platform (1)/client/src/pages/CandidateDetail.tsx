import { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, FileText, MessageSquare, BarChart3 } from 'lucide-react';
import { PoliticalTimeline } from '@/components/PoliticalTimeline';
import { PromisesModule } from '@/components/PromisesModule';
import { CandidateChatBot } from '@/components/CandidateChatBot';
import { GovernmentPlanAnalysis } from '@/components/GovernmentPlanAnalysis';
import { useCandidates } from '@/hooks/useCandidates';

export default function CandidateDetail() {
  const [, params] = useRoute('/candidate/:id');
  const [, setLocation] = useLocation();
  const candidateId = params?.id as string;

  const { candidates } = useCandidates({});
  const candidate = candidates.find((c) => c.id === candidateId);

  if (!candidate) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <p className="text-muted-foreground mb-4">Candidato no encontrado</p>
          <Button onClick={() => setLocation('/')}>Volver a inicio</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-40">
        <div className="container py-4">
          <Button
            variant="ghost"
            onClick={() => setLocation('/')}
            className="gap-2 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver
          </Button>
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 bg-secondary rounded-lg flex-shrink-0 overflow-hidden">
              {candidate.photo_url ? (
                <img
                  src={candidate.photo_url}
                  alt={candidate.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  Sin foto
                </div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground">
                {candidate.full_name}
              </h1>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge variant="outline">{candidate.position_id}</Badge>
                <Badge variant="secondary">{candidate.party_id}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {candidate.political_experience_years} años de experiencia política
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Perfil</span>
            </TabsTrigger>
            <TabsTrigger value="timeline" className="gap-2">
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Línea de Tiempo</span>
            </TabsTrigger>
            <TabsTrigger value="promises" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Promesas</span>
            </TabsTrigger>
            <TabsTrigger value="chat" className="gap-2">
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">Chat IA</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Información General</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nombre Completo</p>
                  <p className="font-semibold">{candidate.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Edad</p>
                  <p className="font-semibold">{candidate.age || 'No disponible'} años</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Cargo</p>
                  <p className="font-semibold">{candidate.position_id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Partido Político</p>
                  <p className="font-semibold">{candidate.party_id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Experiencia Política</p>
                  <p className="font-semibold">
                    {candidate.political_experience_years} años
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Educación</p>
                  <p className="font-semibold">No disponible</p>
                </div>
              </div>
            </Card>

            {/* Plan de Gobierno Analysis */}
            <GovernmentPlanAnalysis
              candidateId={candidateId}
              governmentPlanId={`plan-${candidateId}`}
              candidateName={candidate.full_name}
            />
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="mt-6">
            <PoliticalTimeline
              events={[
                {
                  id: '1',
                  date: '2020-05-01',
                  type: 'election',
                  title: 'Eleccion al cargo',
                  description: 'Elegido para el cargo actual',
                  verified: true,
                },
              ]}
            />
          </TabsContent>

          {/* Promises Tab */}
          <TabsContent value="promises" className="mt-6">
            <PromisesModule
              promises={[
                {
                  id: '1',
                  title: 'Mejorar infraestructura de salud',
                  description: 'Construir 50 nuevos centros de salud',
                  category: 'Salud',
                  announcedDate: '2022-01-15',
                  status: 'in_progress',
                  completionPercentage: 65,
                },
              ]}
              totalCount={1}
              fulfilledCount={0}
              partiallyFulfilledCount={0}
              notFulfilledCount={0}
            />
          </TabsContent>

          {/* Chat Tab */}
          <TabsContent value="chat" className="mt-6 h-[600px]">
            <CandidateChatBot
              candidateId={candidateId}
              candidateName={candidate.full_name}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
