import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, TrendingUp, Users } from "lucide-react";

/**
 * Componente de Resultados de Compatibilidad Electoral
 * Muestra el ranking de candidatos por afinidad con el votante
 */

export interface CompatibilityResult {
  candidateId: string;
  candidateName: string;
  matchPercentage: number;
  ranking: number;
  compatibilityScore: number;
  matchedCategories: string[];
}

interface CompatibilityResultsProps {
  results: CompatibilityResult[];
  topMatch: CompatibilityResult | null;
  isLoading?: boolean;
  onViewProfile?: (candidateId: string) => void;
}

// Mapeo de categorías a emojis/iconos
const CATEGORY_LABELS: Record<string, string> = {
  security: "🛡️ Seguridad",
  economy: "💼 Economía",
  health: "🏥 Salud",
  education: "📚 Educación",
  infrastructure: "🏗️ Infraestructura",
  environment: "🌍 Ambiente",
  social: "👥 Social",
};

/**
 * Obtener color basado en porcentaje de compatibilidad
 */
function getCompatibilityColor(percentage: number): string {
  if (percentage >= 80) return "bg-green-100 text-green-900";
  if (percentage >= 60) return "bg-blue-100 text-blue-900";
  if (percentage >= 40) return "bg-yellow-100 text-yellow-900";
  return "bg-red-100 text-red-900";
}

/**
 * Obtener icono de ranking
 */
function getRankingIcon(ranking: number): React.ReactNode {
  if (ranking === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
  if (ranking === 2) return <Trophy className="h-5 w-5 text-gray-400" />;
  if (ranking === 3) return <Trophy className="h-5 w-5 text-orange-600" />;
  return <span className="text-lg font-bold text-muted-foreground">#{ranking}</span>;
}

export const CompatibilityResults: React.FC<CompatibilityResultsProps> = ({
  results,
  topMatch,
  isLoading = false,
  onViewProfile,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            No hay resultados disponibles. Completa el cuestionario para ver tu compatibilidad.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Resumen General */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            Tu Compatibilidad Electoral
          </CardTitle>
          <CardDescription>
            Basado en tus respuestas al cuestionario de prioridades políticas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Candidatos evaluados</p>
              <p className="text-2xl font-bold text-blue-600">{results.length}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Mayor compatibilidad</p>
              <p className="text-2xl font-bold text-blue-600">
                {topMatch ? `${Math.round(topMatch.matchPercentage)}%` : "N/A"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Promedio</p>
              <p className="text-2xl font-bold text-blue-600">
                {Math.round(results.reduce((sum, r) => sum + r.matchPercentage, 0) / results.length)}%
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Tu mejor opción</p>
              <p className="text-lg font-bold text-blue-600 truncate">
                {topMatch?.candidateName || "—"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ranking de Candidatos */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-foreground">Ranking de Afinidad</h3>

        {results.map((result, index) => (
          <Card key={result.candidateId} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between gap-4">
                {/* Ranking e Información */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="flex flex-col items-center gap-2">
                    {getRankingIcon(result.ranking)}
                    <span className="text-xs font-medium text-muted-foreground">
                      Puesto {result.ranking}
                    </span>
                  </div>

                  <div className="flex-1 space-y-2">
                    <h4 className="font-semibold text-foreground">{result.candidateName}</h4>

                    {/* Barra de Compatibilidad */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Afinidad</span>
                        <span className={`text-sm font-bold px-2 py-1 rounded ${getCompatibilityColor(result.matchPercentage)}`}>
                          {Math.round(result.matchPercentage)}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all"
                          style={{ width: `${result.matchPercentage}%` }}
                        />
                      </div>
                    </div>

                    {/* Categorías Coincidentes */}
                    {result.matchedCategories.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-2">
                        {result.matchedCategories.map((category) => (
                          <Badge key={category} variant="secondary" className="text-xs">
                            {CATEGORY_LABELS[category] || category}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Botón de Acción */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewProfile?.(result.candidateId)}
                  className="whitespace-nowrap"
                >
                  Ver Perfil
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Nota de Transparencia */}
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="pt-6">
          <p className="text-xs text-amber-900">
            <strong>Nota:</strong> Este ranking se basa en la comparación automática de tus
            respuestas con los Planes de Gobierno analizados por IA. No es un endorso político,
            sino una herramienta informativa para ayudarte a tomar decisiones fundamentadas.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompatibilityResults;
