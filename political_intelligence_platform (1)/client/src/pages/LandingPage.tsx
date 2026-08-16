import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { ArrowRight, CheckCircle2, Search, Zap } from "lucide-react";
import { useLocation } from "wouter";

const mockCandidates = [
  {
    id: "1",
    name: "Carlos Andrés Moreno",
    party: "Alianza Verde",
    city: "Medellín",
    position: "Alcaldía",
    compliance: 68,
    initials: "CAM",
  },
  {
    id: "2",
    name: "María Fernanda López",
    party: "Centro Democrático",
    city: "Bogotá",
    position: "Alcaldía",
    compliance: 72,
    initials: "MFL",
  },
  {
    id: "3",
    name: "Juan Pablo Rodríguez",
    party: "Partido Liberal Colombiano",
    city: "Cali",
    position: "Gobernación",
    compliance: 65,
    initials: "JPR",
  },
];

const scoringData = [
  { name: "Experiencia", value: 75 },
  { name: "Cumplimiento", value: 68 },
  { name: "Integridad", value: 72 },
];

const COLORS = ["#2C5282", "#4A90E2", "#7CB9E8"];

export default function LandingPage() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = React.useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 py-20 sm:py-32">
        {/* Subtle gradient pattern */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100/20 rounded-full blur-3xl opacity-30" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-slate-200/20 rounded-full blur-3xl opacity-30" />
        </div>

        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-black tracking-tight text-slate-900 text-5xl sm:text-6xl mb-6">
            Vota con Datos,<br />No con Sesgos.
          </h1>

          <p className="text-lg text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed">
            La primera plataforma independiente en Colombia impulsada por Inteligencia Artificial para analizar planes de gobierno, contrastar promesas y medir la integridad de tus candidatos sin posiciones políticas.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-12">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Busca un candidato, partido o pregunta sobre propuestas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-3 rounded-xl border border-slate-200/60 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <Button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4"
              >
                Buscar
              </Button>
            </div>
          </form>

          <p className="text-sm text-slate-500">
            💡 Presiona <kbd className="bg-slate-200 px-2 py-1 rounded text-xs">Cmd + K</kbd> para búsqueda global
          </p>
        </div>
      </section>

      {/* Bento Grid - Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">
          Herramientas de Inteligencia Electoral
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Match Electoral */}
          <div className="border border-slate-200/60 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 bg-white hover:-translate-y-1">
            <div className="mb-6">
              <Zap className="w-8 h-8 text-blue-600 mb-4" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">Match Electoral</h3>
              <p className="text-sm text-slate-600">Descubre tu afinidad con cada candidato en 2 minutos</p>
            </div>
            <Button
              onClick={() => navigate("/electoral-questionnaire")}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              Hacer Test <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          {/* Scoring */}
          <div className="border border-slate-200/60 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 bg-white hover:-translate-y-1">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Scoring de Integridad</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={scoringData}>
                <Bar dataKey="value" fill="#2C5282" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-slate-500 mt-4 text-center">Cálculo matemático de índices</p>
          </div>

          {/* RAG Analysis */}
          <div className="border border-slate-200/60 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 bg-white hover:-translate-y-1">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Análisis RAG de Planes</h3>
            <div className="space-y-3">
              {["Seguridad", "Economía", "Salud"].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-slate-600">{item}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-4">Desmenuzado por IA en segundos</p>
          </div>
        </div>
      </section>

      {/* Candidates Grid */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">
          Explora Candidatos Destacados
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mockCandidates.map((candidate) => (
            <button
              key={candidate.id}
              onClick={() => navigate(`/candidate/${candidate.id}`)}
              className="border border-slate-200/60 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 bg-white hover:-translate-y-1 text-left"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center font-bold text-blue-600">
                  {candidate.initials}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{candidate.name}</h3>
                  <p className="text-xs text-slate-500">{candidate.party}</p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">{candidate.position}</span>
                  <span className="text-slate-600">{candidate.city}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${candidate.compliance}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500">
                  {candidate.compliance}% cumplimiento de promesas
                </p>
              </div>

              <Button variant="outline" className="w-full text-sm">
                Ver Perfil <ArrowRight className="w-3 h-3 ml-2" />
              </Button>
            </button>
          ))}
        </div>
      </section>

      {/* Transparency Banner */}
      <section className="bg-slate-900 text-white py-12 px-4 mt-20">
        <div className="max-w-4xl mx-auto text-center">
          <CheckCircle2 className="w-8 h-8 mx-auto mb-4 text-green-400" />
          <h3 className="text-2xl font-bold mb-3">100% Imparcial</h3>
          <p className="text-slate-300 max-w-2xl mx-auto">
            Cada dato y respuesta de la IA está anclada a una gaceta o documento oficial (.gov.co). Sin propaganda, sin opiniones. Solo datos verificables.
          </p>
        </div>
      </section>
    </div>
  );
}

import React from "react";
