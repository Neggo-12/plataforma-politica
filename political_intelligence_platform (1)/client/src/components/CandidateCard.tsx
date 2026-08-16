import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Users, Briefcase, MapPin } from 'lucide-react';

interface CandidateCardProps {
  id: string;
  fullName: string;
  photoUrl?: string;
  partyName: string;
  partyAcronym: string;
  positionName: string;
  regionName: string;
  experienceYears: number;
  fulfillmentPercentage?: number;
  onClick?: () => void;
}

export function CandidateCard({
  id,
  fullName,
  photoUrl,
  partyName,
  partyAcronym,
  positionName,
  regionName,
  experienceYears,
  fulfillmentPercentage = 0,
  onClick,
}: CandidateCardProps) {
  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow duration-150 border-border bg-white"
      onClick={onClick}
    >
      <div className="p-6 space-y-4">
        {/* Header with photo and name */}
        <div className="flex gap-4">
          {photoUrl && (
            <img
              src={photoUrl}
              alt={fullName}
              className="w-16 h-16 rounded-lg object-cover border border-border"
            />
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-foreground truncate">
              {fullName}
            </h3>
            <p className="text-sm text-muted-foreground">
              {partyName} ({partyAcronym})
            </p>
          </div>
        </div>

        {/* Political information */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-foreground">
            <Briefcase className="w-4 h-4 text-muted-foreground" />
            <span>{positionName}</span>
          </div>
          <div className="flex items-center gap-2 text-foreground">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            <span>{regionName}</span>
          </div>
          {experienceYears > 0 && (
            <div className="flex items-center gap-2 text-foreground">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span>{experienceYears} años de experiencia</span>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Promise fulfillment indicator */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Cumplimiento de Promesas
            </span>
            <span className="text-sm font-bold text-foreground">
              {fulfillmentPercentage.toFixed(1)}%
            </span>
          </div>
          <Progress value={fulfillmentPercentage} className="h-2" />
        </div>

        {/* Status badge */}
        <div className="pt-2">
          {fulfillmentPercentage >= 70 && (
            <Badge className="bg-green-50 text-green-700 border border-green-200 hover:bg-green-50">
              Alto cumplimiento
            </Badge>
          )}
          {fulfillmentPercentage >= 40 && fulfillmentPercentage < 70 && (
            <Badge className="bg-yellow-50 text-yellow-700 border border-yellow-200 hover:bg-yellow-50">
              Cumplimiento parcial
            </Badge>
          )}
          {fulfillmentPercentage < 40 && (
            <Badge className="bg-red-50 text-red-700 border border-red-200 hover:bg-red-50">
              Bajo cumplimiento
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}
