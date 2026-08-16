import React from "react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp } from "lucide-react";

/**
 * Dashboard de Scoring - Visualización de Índices
 * Muestra los 3 índices principales con gráficos neutros
 */

interface ScoringData {
  experienceIndex: number;
  complianceIndex: number;
  integrityIndex: number;
  overallScore: number;
}

interface ScoringDashboardProps {
  data: ScoringData;
  candidateName?: string;
  isLoading?: boolean;
}

// Colores neutros (sin asociación política)
const NEUTRAL_COLORS = {
  primary: "#2C5282", // Azul institucional
  secondary: "#4A5568", // Gris azulado
  tertiary: "#718096", // Gris claro
  accent: "#2D3748", // Gris oscuro
  background: "#EDF2F7", // Gris muy claro
};

/**
 * Obtener color basado en rango de puntuación
 */
function getScoreColor(score: number): string {
  if (score >= 80) return "#059669"; // Verde (excelente)
  if (score >= 60) return "#2563eb"; // Azul (bueno)
  if (score >= 40) return "#f59e0b"; // Ámbar (regular)
  return "#dc2626"; // Rojo (bajo)
}

/**
 * Obtener etiqueta de rango
 */
function getScoreLabel(score: number): string {
  if (score >= 80) return "Excelente";
  if (score >= 60) return "Bueno";
  if (score >= 40) return "Regular";
  return "Bajo";
}

export const ScoringDashboard: React.FC<ScoringDashboardProps> = ({
  data,
  candidateName = "Candidato",
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-muted rounded-lg animate-pulse" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // Datos para gráfico de barras
  const barChartData = [
    { name: "Experiencia", value: data.experienceIndex, fill: NEUTRAL_COLORS.primary },
    { name: "Cumplimiento", value: data.complianceIndex, fill: NEUTRAL_COLORS.secondary },
    { name: "Integridad", value: data.integrityIndex, fill: NEUTRAL_COLORS.tertiary },
  ];

  // Datos para gráfico de dona
  const pieChartData = [
    { name: "Experiencia", value: data.experienceIndex },
    { name: "Cumplimiento", value: data.complianceIndex },
    { name: "Integridad", value: data.integrityIndex },
  ];

  const pieColors = [NEUTRAL_COLORS.primary, NEUTRAL_COLORS.secondary, NEUTRAL_COLORS.tertiary];

  return (
    <div className="space-y-6">
      {/* Puntuación General */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Puntuación General</span>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <span className="text-3xl font-bold text-blue-600">
                {Math.round(data.overallScore)}
              </span>
              <span className="text-sm text-muted-foreground">/100</span>
            </div>
          </CardTitle>
          <CardDescription>
            Promedio ponderado de los 3 índices principales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Progreso</span>
              <Badge variant="outline">{getScoreLabel(data.overallScore)}</Badge>
            </div>
            <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${data.overallScore}%`,
                  backgroundColor: getScoreColor(data.overallScore),
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gráfico de Barras - Comparación de Índices */}
      <Card>
        <CardHeader>
          <CardTitle>Comparación de Índices</CardTitle>
          <CardDescription>
            Visualización de los tres índices principales (0-100)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: `1px solid ${NEUTRAL_COLORS.background}`,
                  borderRadius: "8px",
                }}
                formatter={(value) => `${Math.round(value as number)}%`}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Tarjetas de Índices Individuales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Índice de Experiencia */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Índice de Experiencia</CardTitle>
            <CardDescription className="text-xs">
              Años de cargo + Títulos académicos
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-blue-600">
                {Math.round(data.experienceIndex)}
              </span>
              <span className="text-xs text-muted-foreground">/100</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${data.experienceIndex}%`,
                  backgroundColor: NEUTRAL_COLORS.primary,
                }}
              />
            </div>
            <Badge variant="outline" className="w-full justify-center">
              {getScoreLabel(data.experienceIndex)}
            </Badge>
          </CardContent>
        </Card>

        {/* Índice de Cumplimiento */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Índice de Cumplimiento</CardTitle>
            <CardDescription className="text-xs">
              Promesas cumplidas vs totales
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-blue-600">
                {Math.round(data.complianceIndex)}
              </span>
              <span className="text-xs text-muted-foreground">/100</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${data.complianceIndex}%`,
                  backgroundColor: NEUTRAL_COLORS.secondary,
                }}
              />
            </div>
            <Badge variant="outline" className="w-full justify-center">
              {getScoreLabel(data.complianceIndex)}
            </Badge>
          </CardContent>
        </Card>

        {/* Índice de Integridad */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Índice de Integridad</CardTitle>
            <CardDescription className="text-xs">
              Investigaciones cerradas vs totales
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-blue-600">
                {Math.round(data.integrityIndex)}
              </span>
              <span className="text-xs text-muted-foreground">/100</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${data.integrityIndex}%`,
                  backgroundColor: NEUTRAL_COLORS.tertiary,
                }}
              />
            </div>
            <Badge variant="outline" className="w-full justify-center">
              {getScoreLabel(data.integrityIndex)}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de Dona - Distribución */}
      <Card>
        <CardHeader>
          <CardTitle>Distribución de Índices</CardTitle>
          <CardDescription>
            Proporción de cada índice en la puntuación general
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={({ name, value }) => `${name}: ${Math.round(value)}%`}
              >
                {pieColors.map((color, index) => (
                  <Cell key={`cell-${index}`} fill={color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${Math.round(value as number)}%`} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Nota de Transparencia */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-xs text-blue-900">
          <strong>Nota de Transparencia:</strong> Estos índices se calculan de forma
          automática y objetiva basándose en datos verificables. No representan
          opiniones políticas, sino métricas cuantificables de experiencia,
          cumplimiento de promesas e investigaciones cerradas.
        </p>
      </div>
    </div>
  );
};

export default ScoringDashboard;
