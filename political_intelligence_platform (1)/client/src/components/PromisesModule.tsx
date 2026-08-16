import { CheckCircle2, AlertCircle, XCircle, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface Promise {
  id: string;
  title: string;
  description: string;
  category: string;
  announcedDate: string;
  status: 'fulfilled' | 'partially_fulfilled' | 'not_fulfilled' | 'in_progress' | 'abandoned';
  completionPercentage: number;
  evaluationDate?: string;
}

interface PromisesModuleProps {
  promises: Promise[];
  totalCount?: number;
  fulfilledCount?: number;
  partiallyFulfilledCount?: number;
  notFulfilledCount?: number;
}

const statusConfig = {
  fulfilled: {
    icon: CheckCircle2,
    color: 'text-green-700',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    label: 'Cumplida',
  },
  partially_fulfilled: {
    icon: AlertCircle,
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    label: 'Parcialmente Cumplida',
  },
  not_fulfilled: {
    icon: XCircle,
    color: 'text-red-700',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    label: 'No Cumplida',
  },
  in_progress: {
    icon: Clock,
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    label: 'En Progreso',
  },
  abandoned: {
    icon: XCircle,
    color: 'text-gray-700',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    label: 'Abandonada',
  },
};

export function PromisesModule({
  promises,
  totalCount = 0,
  fulfilledCount = 0,
  partiallyFulfilledCount = 0,
  notFulfilledCount = 0,
}: PromisesModuleProps) {
  if (!promises || promises.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No hay promesas registradas
      </div>
    );
  }

  // Calculate fulfillment percentage
  const fulfillmentPercentage =
    totalCount > 0
      ? ((fulfilledCount + partiallyFulfilledCount * 0.5) / totalCount) * 100
      : 0;

  return (
    <div className="space-y-6">
      {/* Summary statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white border border-border rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{totalCount}</p>
          <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">
            Total
          </p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-green-700">{fulfilledCount}</p>
          <p className="text-xs text-green-700 uppercase tracking-wide mt-1">
            Cumplidas
          </p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-yellow-700">{partiallyFulfilledCount}</p>
          <p className="text-xs text-yellow-700 uppercase tracking-wide mt-1">
            Parciales
          </p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-red-700">{notFulfilledCount}</p>
          <p className="text-xs text-red-700 uppercase tracking-wide mt-1">
            No Cumplidas
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-blue-700">
            {fulfillmentPercentage.toFixed(0)}%
          </p>
          <p className="text-xs text-blue-700 uppercase tracking-wide mt-1">
            Cumplimiento
          </p>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-foreground">
            Cumplimiento General
          </span>
          <span className="text-sm font-bold text-foreground">
            {fulfillmentPercentage.toFixed(1)}%
          </span>
        </div>
        <Progress value={fulfillmentPercentage} className="h-3" />
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Promises list */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-foreground">Detalle de Promesas</h3>
        {promises.map((promise) => {
          const config = statusConfig[promise.status];
          const Icon = config.icon;

          return (
            <div
              key={promise.id}
              className="bg-white border border-border rounded-lg p-4 space-y-3"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3 flex-1">
                  <Icon className={`w-5 h-5 ${config.color} mt-1 flex-shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-foreground">{promise.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      Anunciada:{' '}
                      {new Date(promise.announcedDate).toLocaleDateString('es-UY')}
                    </p>
                  </div>
                </div>
                <Badge
                  className={`${config.bgColor} ${config.color} border ${config.borderColor} hover:${config.bgColor} flex-shrink-0`}
                >
                  {config.label}
                </Badge>
              </div>

              {/* Description */}
              <p className="text-sm text-foreground leading-relaxed">
                {promise.description}
              </p>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">Avance</span>
                  <span className="font-bold text-foreground">
                    {promise.completionPercentage}%
                  </span>
                </div>
                <Progress value={promise.completionPercentage} className="h-2" />
              </div>

              {/* Category and date */}
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded">
                  {promise.category}
                </span>
                {promise.evaluationDate && (
                  <span>
                    Evaluada:{' '}
                    {new Date(promise.evaluationDate).toLocaleDateString('es-UY')}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
