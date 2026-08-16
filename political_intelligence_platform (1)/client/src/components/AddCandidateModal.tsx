import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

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

const POSITIONS = [
  { id: 'president', name: 'Presidente' },
  { id: 'senator', name: 'Senador' },
  { id: 'representative', name: 'Representante' },
  { id: 'governor', name: 'Gobernador' },
  { id: 'mayor', name: 'Alcalde' },
];

interface AddCandidateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AddCandidateModal({ open, onOpenChange, onSuccess }: AddCandidateModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    photoUrl: '',
    position: '',
    partyId: '',
    sourceJustification: '',
    sourceUrl: '',
  });

  const [isLoading, setIsLoading] = useState(false);

  const createCandidateMutation = trpc.admin.createCandidate.useMutation({
    onSuccess: () => {
      toast.success('Candidato creado exitosamente');
      setFormData({
        name: '',
        age: '',
        photoUrl: '',
        position: '',
        partyId: '',
        sourceJustification: '',
        sourceUrl: '',
      });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al crear candidato');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones
    if (!formData.name || !formData.age || !formData.position || !formData.partyId) {
      toast.error('Por favor completa todos los campos requeridos');
      return;
    }

    if (!formData.sourceJustification || formData.sourceJustification.length < 10) {
      toast.error('La justificación de la fuente debe tener al menos 10 caracteres');
      return;
    }

    if (!formData.sourceUrl.includes('.gov.co')) {
      toast.error('La URL debe ser de un dominio gubernamental (.gov.co)');
      return;
    }

    setIsLoading(true);

    try {
      await createCandidateMutation.mutateAsync({
        name: formData.name,
        age: parseInt(formData.age),
        photoUrl: formData.photoUrl || undefined,
        position: formData.position,
        partyId: formData.partyId,
        sourceJustification: formData.sourceJustification,
        sourceUrl: formData.sourceUrl,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Añadir Nuevo Candidato</DialogTitle>
          <DialogDescription>
            Completa el formulario para registrar un nuevo candidato político. Todos los datos deben tener fuente verificada.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Nombre */}
          <div className="space-y-2">
            <Label htmlFor="name">Nombre del Candidato *</Label>
            <Input
              id="name"
              placeholder="Ej: Juan Pérez García"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          {/* Edad y Foto */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="age">Edad *</Label>
              <Input
                id="age"
                type="number"
                min="18"
                max="120"
                placeholder="Ej: 45"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="photoUrl">Foto (URL)</Label>
              <Input
                id="photoUrl"
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={formData.photoUrl}
                onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
              />
            </div>
          </div>

          {/* Cargo y Partido */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="position">Cargo al que Aspira *</Label>
              <Select value={formData.position} onValueChange={(val) => setFormData({ ...formData, position: val })}>
                <SelectTrigger id="position">
                  <SelectValue placeholder="Seleccionar cargo..." />
                </SelectTrigger>
                <SelectContent>
                  {POSITIONS.map((pos) => (
                    <SelectItem key={pos.id} value={pos.id}>
                      {pos.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="party">Partido Político *</Label>
              <Select value={formData.partyId} onValueChange={(val) => setFormData({ ...formData, partyId: val })}>
                <SelectTrigger id="party">
                  <SelectValue placeholder="Seleccionar partido..." />
                </SelectTrigger>
                <SelectContent>
                  {HARDCODED_PARTIES.map((party) => (
                    <SelectItem key={party.id} value={party.id}>
                      {party.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Auditoría Obligatoria */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-4">
            <h3 className="font-semibold text-blue-900">Auditoría y Transparencia (Obligatorio)</h3>

            <div className="space-y-2">
              <Label htmlFor="sourceJustification">Justificación de la Fuente *</Label>
              <Textarea
                id="sourceJustification"
                placeholder="Explica de dónde obtuviste esta información. Mínimo 10 caracteres."
                value={formData.sourceJustification}
                onChange={(e) => setFormData({ ...formData, sourceJustification: e.target.value })}
                minLength={10}
                required
                className="min-h-24"
              />
              <p className="text-xs text-muted-foreground">
                {formData.sourceJustification.length} / 10 caracteres mínimo
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sourceUrl">URL Oficial (.gov.co) *</Label>
              <Input
                id="sourceUrl"
                type="url"
                placeholder="https://www.example.gov.co/..."
                value={formData.sourceUrl}
                onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
                required
              />
              <p className="text-xs text-muted-foreground">
                {formData.sourceUrl.includes('.gov.co') ? '✓ Dominio válido' : '✗ Debe ser .gov.co'}
              </p>
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !formData.sourceUrl.includes('.gov.co')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? 'Creando...' : 'Crear Candidato'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
