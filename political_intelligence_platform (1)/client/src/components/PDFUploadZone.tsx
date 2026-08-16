import { useState, useRef } from 'react';
import { Upload, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface PDFUploadZoneProps {
  candidateId: number;
  onSuccess?: () => void;
}

export function PDFUploadZone({ candidateId, onSuccess }: PDFUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadPlanMutation = trpc.rag.uploadGovernmentPlan.useMutation({
    onSuccess: () => {
      toast.success('Plan de Gobierno subido exitosamente. Procesando...');
      setIsUploading(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al subir el PDF');
      setIsUploading(false);
    },
  });

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    // Validar tipo de archivo
    if (file.type !== 'application/pdf') {
      return { valid: false, error: 'Solo se permiten archivos PDF' };
    }

    // Validar tamaño (máximo 20MB)
    const maxSize = 20 * 1024 * 1024; // 20MB en bytes
    if (file.size > maxSize) {
      return { valid: false, error: 'El archivo no debe exceder 20MB' };
    }

    return { valid: true };
  };

  const handleFileSelect = async (file: File) => {
    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    setIsUploading(true);

    // Convertir archivo a base64
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      try {
        await uploadPlanMutation.mutateAsync({
          candidateId,
          fileName: file.name,
          fileContent: base64,
        });
      } catch (error) {
        console.error('Error uploading file:', error);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-all duration-200
          ${isDragging 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 bg-gray-50 hover:border-gray-400'
          }
          ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileInputChange}
          disabled={isUploading}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-3">
          {isUploading ? (
            <>
              <Loader className="w-8 h-8 text-blue-600 animate-spin" />
              <p className="text-sm font-medium text-gray-700">Procesando PDF...</p>
              <p className="text-xs text-gray-500">Esto puede tomar unos segundos</p>
            </>
          ) : (
            <>
              <Upload className="w-8 h-8 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Arrastra tu PDF aquí o haz clic para seleccionar
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Máximo 20MB • Solo archivos PDF
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Información de validación */}
      <div className="mt-4 space-y-2 text-sm">
        <div className="flex items-center gap-2 text-green-700">
          <CheckCircle className="w-4 h-4" />
          <span>Solo archivos PDF</span>
        </div>
        <div className="flex items-center gap-2 text-green-700">
          <CheckCircle className="w-4 h-4" />
          <span>Máximo 20MB</span>
        </div>
        <div className="flex items-center gap-2 text-amber-700">
          <AlertCircle className="w-4 h-4" />
          <span>Los datos se aislarán por candidato para evitar contaminación cruzada</span>
        </div>
      </div>
    </div>
  );
}
