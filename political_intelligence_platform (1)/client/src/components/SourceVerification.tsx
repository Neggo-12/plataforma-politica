import React from "react";
import { AlertCircle, CheckCircle2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/**
 * Componente de Verificación de Fuentes - Anti-Fake News
 * Valida que las fuentes sean de dominios gubernamentales oficiales
 */

interface SourceVerificationProps {
  sourceUrl?: string;
  sourceName?: string;
  officialGazetteUrl?: string;
  isVerified?: boolean;
  verificationStatus?: "verified" | "unverified" | "pending";
  confidence?: number;
}

// Dominios oficiales permitidos (Colombia)
const OFFICIAL_DOMAINS = [
  ".gov.co",
  "registraduria.gov.co",
  "jep.gov.co",
  "fiscalia.gov.co",
  "procuraduria.gov.co",
  "defensoria.gov.co",
  "corteconstitucional.gov.co",
  "cortesuprema.gov.co",
  "consejodeestado.gov.co",
  "mintrabajo.gov.co",
  "minsalud.gov.co",
  "mineducacion.gov.co",
  "mindefensa.gov.co",
  "minhacienda.gov.co",
  "minambiente.gov.co",
  "mininterior.gov.co",
  "minrelext.gov.co",
  "dnp.gov.co",
  "dane.gov.co",
  "banrep.gov.co",
  "superfinanciera.gov.co",
  "superintendencia.gov.co",
  "supersalud.gov.co",
  "superservicios.gov.co",
  "superintendencia.gov.co",
  "conpes.gov.co",
  "presidencia.gov.co",
  "congreso.gov.co",
  "senado.gov.co",
  "camara.gov.co",
];

/**
 * Validar si una URL es de un dominio oficial
 */
function isOfficialDomain(url: string): boolean {
  if (!url) return false;

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    return OFFICIAL_DOMAINS.some(
      (domain) =>
        hostname === domain || hostname.endsWith(domain)
    );
  } catch {
    return false;
  }
}

/**
 * Obtener nombre amigable del dominio
 */
function getDomainName(url: string): string {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;

    // Mapeo de dominios a nombres amigables
    const domainNames: Record<string, string> = {
      "registraduria.gov.co": "Registraduría Nacional",
      "jep.gov.co": "Jurisdicción Especial para la Paz",
      "fiscalia.gov.co": "Fiscalía General de la Nación",
      "procuraduria.gov.co": "Procuraduría General de la Nación",
      "defensoria.gov.co": "Defensoría del Pueblo",
      "corteconstitucional.gov.co": "Corte Constitucional",
      "cortesuprema.gov.co": "Corte Suprema de Justicia",
      "consejodeestado.gov.co": "Consejo de Estado",
      "mintrabajo.gov.co": "Ministerio del Trabajo",
      "minsalud.gov.co": "Ministerio de Salud",
      "mineducacion.gov.co": "Ministerio de Educación",
      "mindefensa.gov.co": "Ministerio de Defensa",
      "minhacienda.gov.co": "Ministerio de Hacienda",
      "minambiente.gov.co": "Ministerio de Ambiente",
      "mininterior.gov.co": "Ministerio del Interior",
      "minrelext.gov.co": "Ministerio de Relaciones Exteriores",
      "dane.gov.co": "DANE",
      "banrep.gov.co": "Banco de la República",
      "presidencia.gov.co": "Presidencia de la República",
      "congreso.gov.co": "Congreso de la República",
      "senado.gov.co": "Senado de la República",
      "camara.gov.co": "Cámara de Representantes",
    };

    return domainNames[hostname] || hostname;
  } catch {
    return url;
  }
}

export const SourceVerification: React.FC<SourceVerificationProps> = ({
  sourceUrl,
  sourceName,
  officialGazetteUrl,
  isVerified = false,
  verificationStatus = "pending",
  confidence = 0.95,
}) => {
  const isOfficial = sourceUrl ? isOfficialDomain(sourceUrl) : false;
  const domainName = sourceUrl ? getDomainName(sourceUrl) : sourceName;

  return (
    <div className="mt-4 space-y-3 border-t border-border pt-4">
      {/* Encabezado de Verificación */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-foreground">Fuente Oficial</h4>
        {isOfficial && verificationStatus === "verified" ? (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Verificado
          </Badge>
        ) : verificationStatus === "unverified" ? (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
            <AlertCircle className="mr-1 h-3 w-3" />
            No Verificado
          </Badge>
        ) : (
          <Badge variant="outline">Pendiente</Badge>
        )}
      </div>

      {/* Información de Fuente */}
      {sourceUrl && (
        <div className="space-y-2">
          {/* Dominio Oficial */}
          <div className="flex items-start gap-2">
            {isOfficial ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-yellow-600" />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{domainName}</p>
              {!isOfficial && (
                <p className="text-xs text-muted-foreground">
                  ⚠️ Esta fuente no es un dominio gubernamental oficial
                </p>
              )}
            </div>
          </div>

          {/* Nivel de Confianza */}
          {confidence && (
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Confianza
                  </span>
                  <span className="text-xs font-semibold text-foreground">
                    {Math.round(confidence * 100)}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all"
                    style={{ width: `${confidence * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Enlaces a Fuentes */}
          <div className="flex flex-col gap-2 pt-2">
            {sourceUrl && (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
              >
                Ver Fuente Original
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            {officialGazetteUrl && (
              <a
                href={officialGazetteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
              >
                Ver en Gaceta Oficial
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Aviso de Falta de Fuente */}
      {!sourceUrl && (
        <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-yellow-600" />
          <p className="text-xs text-yellow-800">
            Esta información no tiene fuente verificada. Úsala con precaución.
          </p>
        </div>
      )}

      {/* Leyenda de Transparencia */}
      <p className="text-xs text-muted-foreground italic">
        Nos comprometemos con la transparencia. Todas las fuentes deben ser de
        organismos gubernamentales oficiales de Colombia.
      </p>
    </div>
  );
};

export default SourceVerification;
