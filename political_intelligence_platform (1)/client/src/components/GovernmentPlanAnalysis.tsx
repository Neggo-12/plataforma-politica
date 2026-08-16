import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Loader2, AlertCircle, CheckCircle, TrendingUp } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Streamdown } from "streamdown";

interface GovernmentPlanAnalysisProps {
  candidateId: string;
  governmentPlanId: string;
  candidateName: string;
}

export function GovernmentPlanAnalysis({
  candidateId,
  governmentPlanId,
  candidateName,
}: GovernmentPlanAnalysisProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analysisQuery = trpc.rag.getGovernmentPlanAnalysis.useQuery({
    governmentPlanId,
  });

  const analyzeMutation = trpc.rag.analyzeGovernmentPlan.useMutation();

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      await analyzeMutation.mutateAsync({
        candidateId,
        governmentPlanId,
      });
      await analysisQuery.refetch();
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analysis = analysisQuery.data;

  if (!analysis && !isAnalyzing) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <h3 className="font-bold text-lg mb-2">Análisis del Plan de Gobierno</h3>
          <p className="text-muted-foreground mb-4">
            Analiza automáticamente el plan de gobierno de {candidateName} usando IA
          </p>
          <Button onClick={handleAnalyze} className="gap-2">
            <TrendingUp className="w-4 h-4" />
            Generar Análisis
          </Button>
        </div>
      </Card>
    );
  }

  if (isAnalyzing || analysisQuery.isLoading) {
    return (
      <Card className="p-6">
        <div className="text-center py-8">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p className="text-muted-foreground">Analizando plan de gobierno...</p>
        </div>
      </Card>
    );
  }

  if (!analysis) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 text-yellow-600">
          <AlertCircle className="w-5 h-5" />
          <p>No se pudo cargar el análisis. Intenta de nuevo.</p>
        </div>
      </Card>
    );
  }

  const viability = parseFloat(analysis.viability as string) || 5;
  const complexity = parseFloat(analysis.complexity as string) || 5;

  return (
    <div className="space-y-6">
      {/* Viability and Complexity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Viability Card */}
        <Card className="p-4 border-green-200 bg-green-50">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-foreground">Viabilidad</h4>
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl font-bold text-green-600 mb-2">{viability.toFixed(1)}/10</div>
          <Progress value={viability * 10} className="h-2" />
          <p className="text-xs text-muted-foreground mt-2">
            {viability >= 7 ? "Plan altamente viable" : viability >= 4 ? "Viabilidad moderada" : "Viabilidad baja"}
          </p>
        </Card>

        {/* Complexity Card */}
        <Card className="p-4 border-blue-200 bg-blue-50">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-foreground">Complejidad</h4>
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-blue-600 mb-2">{complexity.toFixed(1)}/10</div>
          <Progress value={complexity * 10} className="h-2" />
          <p className="text-xs text-muted-foreground mt-2">
            {complexity >= 7 ? "Plan muy complejo" : complexity >= 4 ? "Complejidad moderada" : "Plan simple"}
          </p>
        </Card>
      </div>

      {/* Tabs for Categories */}
      <Card className="p-6">
        <Tabs defaultValue="economy" className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7">
            <TabsTrigger value="economy" className="text-xs">
              Economía
            </TabsTrigger>
            <TabsTrigger value="health" className="text-xs">
              Salud
            </TabsTrigger>
            <TabsTrigger value="education" className="text-xs">
              Educación
            </TabsTrigger>
            <TabsTrigger value="security" className="text-xs">
              Seguridad
            </TabsTrigger>
            <TabsTrigger value="infrastructure" className="text-xs">
              Infraestructura
            </TabsTrigger>
            <TabsTrigger value="environment" className="text-xs">
              Ambiente
            </TabsTrigger>
            <TabsTrigger value="social" className="text-xs">
              Social
            </TabsTrigger>
          </TabsList>

          {/* Economy */}
          <TabsContent value="economy" className="mt-4">
            <div className="space-y-3">
              <Badge variant="outline">Propuestas Económicas</Badge>
              <Streamdown>{analysis.economyAnalysis || "Sin información disponible"}</Streamdown>
            </div>
          </TabsContent>

          {/* Health */}
          <TabsContent value="health" className="mt-4">
            <div className="space-y-3">
              <Badge variant="outline">Propuestas de Salud</Badge>
              <Streamdown>{analysis.healthAnalysis || "Sin información disponible"}</Streamdown>
            </div>
          </TabsContent>

          {/* Education */}
          <TabsContent value="education" className="mt-4">
            <div className="space-y-3">
              <Badge variant="outline">Propuestas de Educación</Badge>
              <Streamdown>{analysis.educationAnalysis || "Sin información disponible"}</Streamdown>
            </div>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security" className="mt-4">
            <div className="space-y-3">
              <Badge variant="outline">Propuestas de Seguridad</Badge>
              <Streamdown>{analysis.securityAnalysis || "Sin información disponible"}</Streamdown>
            </div>
          </TabsContent>

          {/* Infrastructure */}
          <TabsContent value="infrastructure" className="mt-4">
            <div className="space-y-3">
              <Badge variant="outline">Propuestas de Infraestructura</Badge>
              <Streamdown>{analysis.infrastructureAnalysis || "Sin información disponible"}</Streamdown>
            </div>
          </TabsContent>

          {/* Environment */}
          <TabsContent value="environment" className="mt-4">
            <div className="space-y-3">
              <Badge variant="outline">Propuestas Ambientales</Badge>
              <Streamdown>{analysis.environmentAnalysis || "Sin información disponible"}</Streamdown>
            </div>
          </TabsContent>

          {/* Social */}
          <TabsContent value="social" className="mt-4">
            <div className="space-y-3">
              <Badge variant="outline">Propuestas Sociales</Badge>
              <Streamdown>{analysis.socialAnalysis || "Sin información disponible"}</Streamdown>
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      {/* Summary */}
      {analysis.summary && (
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <h4 className="font-semibold mb-2">Resumen Ejecutivo</h4>
          <Streamdown>{analysis.summary}</Streamdown>
        </Card>
      )}
    </div>
  );
}
