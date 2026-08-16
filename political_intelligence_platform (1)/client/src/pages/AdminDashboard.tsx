import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { AlertCircle, CheckCircle, Users, FileText, Activity, Badge, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { AddCandidateModal } from "@/components/AddCandidateModal";
import { AddDataEditorModal } from "@/components/AddDataEditorModal";

function PartiesTab() {
  const { data: parties, isLoading } = trpc.admin.listParties.useQuery();

  if (isLoading) {
    return <p className="text-gray-600">Cargando partidos...</p>;
  }

  return (
    <div className="space-y-4">
      {parties?.map((party) => (
        <div
          key={party.id}
          className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <div className="flex items-center gap-4 flex-1">
            <div
              className="w-8 h-8 rounded-full border-2"
              style={{ backgroundColor: party.color || "#ccc", borderColor: party.color || "#ccc" }}
            />
            <div className="flex-1">
              <p className="font-semibold text-lg">{party.name}</p>
              <p className="text-sm text-gray-600">{party.description}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">{party.acronym}</span>
                <span className="text-xs text-gray-500">Fundado: {party.foundedYear}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [addCandidateOpen, setAddCandidateOpen] = useState(false);
  const [addDataEditorOpen, setAddDataEditorOpen] = useState(false);

  // Proteger acceso solo para master_admin
  useEffect(() => {
    if (!authLoading && user?.role !== "master_admin") {
      setLocation("/");
    }
  }, [user, authLoading, setLocation]);

  // Refetch users cuando se crea un data editor
  const { refetch: refetchUsers } = trpc.admin.listUsers.useQuery();
  const handleDataEditorSuccess = () => {
    refetchUsers();
  };

  // Refetch candidates cuando se crea uno
  const handleCandidateSuccess = () => {
    // Aquí iría refetch de candidatos
  };

  const { data: users, isLoading: usersLoading, refetch: refetchUsersQuery } = trpc.admin.listUsers.useQuery();
  const { data: auditLogs, isLoading: logsLoading } = trpc.admin.getAuditLogs.useQuery({
    limit: 50,
  });
  const { data: auditStats } = trpc.admin.getAuditStats.useQuery({ days: 7 });

  const toggleUserMutation = trpc.admin.toggleUserStatus.useMutation({
    onSuccess: () => refetchUsersQuery(),
  });
  const promoteUserMutation = trpc.admin.promoteToDataEditor.useMutation({
    onSuccess: () => refetchUsersQuery(),
  });

  if (authLoading || user?.role !== "master_admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg font-semibold">Acceso Denegado</p>
          <p className="text-gray-600">Solo master_admin puede acceder a este panel</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Modales */}
        <AddCandidateModal
          open={addCandidateOpen}
          onOpenChange={setAddCandidateOpen}
          onSuccess={handleCandidateSuccess}
        />
        <AddDataEditorModal
          open={addDataEditorOpen}
          onOpenChange={setAddDataEditorOpen}
          onSuccess={handleDataEditorSuccess}
        />

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Panel de Control Maestro</h1>
              <p className="text-gray-600 mt-2">Gobernanza de datos y auditoría transparente</p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => setAddCandidateOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 gap-2"
              >
                <Plus className="w-4 h-4" />
                Añadir Candidato
              </Button>
              <Button
                onClick={() => setAddDataEditorOpen(true)}
                className="bg-green-600 hover:bg-green-700 gap-2"
              >
                <Plus className="w-4 h-4" />
                Crear Data Editor
              </Button>
            </div>
          </div>
        </div>

        {/* Estadísticas */}
        {auditStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total de Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{auditStats.totalLogs}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Últimos 7 días</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{auditStats.logsInPeriod}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Usuarios Activos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{auditStats.uniqueUsers}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Data Editors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {users?.filter((u) => u.role === "data_editor").length || 0}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="parties" className="space-y-4">
          <TabsList>
            <TabsTrigger value="parties" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Partidos Políticos
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Usuarios
            </TabsTrigger>
            <TabsTrigger value="audit" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Auditoría
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Actividad
            </TabsTrigger>
          </TabsList>

          {/* Tab: Partidos Políticos */}
          <TabsContent value="parties">
            <Card>
              <CardHeader>
                <CardTitle>Partidos Políticos de Colombia</CardTitle>
                <CardDescription>Listado de partidos registrados en el sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <PartiesTab />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Usuarios */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de Usuarios</CardTitle>
                <CardDescription>Administra data_editors y sus permisos</CardDescription>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <p className="text-gray-600">Cargando usuarios...</p>
                ) : (
                  <div className="space-y-4">
                    {users?.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-semibold">{u.name}</p>
                          <p className="text-sm text-gray-600">{u.email}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                u.role === "master_admin"
                                  ? "bg-red-100 text-red-800"
                                  : u.role === "data_editor"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {u.role}
                            </span>
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                u.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                              }`}
                            >
                              {u.isActive ? "Activo" : "Inactivo"}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {u.role !== "master_admin" && u.role !== "data_editor" && (
                            <Button
                              size="sm"
                              onClick={() =>
                                promoteUserMutation.mutate({ userId: u.id }, {
                                  onSuccess: () => {
                                    // Refrescar lista
                                  },
                                })
                              }
                            >
                              Promover
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant={u.isActive ? "destructive" : "default"}
                            onClick={() =>
                              toggleUserMutation.mutate(
                                { userId: u.id, isActive: !u.isActive },
                                {
                                  onSuccess: () => {
                                    // Refrescar lista
                                  },
                                }
                              )
                            }
                          >
                            {u.isActive ? "Desactivar" : "Activar"}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Auditoría */}
          <TabsContent value="audit">
            <Card>
              <CardHeader>
                <CardTitle>Feed de Auditoría en Tiempo Real</CardTitle>
                <CardDescription>Registro transparente de todas las acciones</CardDescription>
              </CardHeader>
              <CardContent>
                {logsLoading ? (
                  <p className="text-gray-600">Cargando logs...</p>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {auditLogs?.map((log) => (
                      <div key={log.id} className="p-3 border border-gray-200 rounded-lg text-sm">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold">{log.actionType}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-gray-700">
                          {log.entityType}: {log.entityId}
                        </p>
                        {log.sourceJustification && (
                          <p className="text-xs text-gray-600 mt-1">{log.sourceJustification}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Actividad */}
          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle>Resumen de Actividad</CardTitle>
                <CardDescription>Estadísticas de los últimos 7 días</CardDescription>
              </CardHeader>
              <CardContent>
                {auditStats && (
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-gray-600">Total de Eventos</p>
                      <p className="text-2xl font-bold text-blue-600">{auditStats.logsInPeriod}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-gray-600">Usuarios Únicos</p>
                      <p className="text-2xl font-bold text-green-600">{auditStats.uniqueUsers}</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-gray-600">Acciones Registradas</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {(auditStats.actionCounts?.CREATE || 0) + (auditStats.actionCounts?.UPDATE || 0) + (auditStats.actionCounts?.DELETE || 0)}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
