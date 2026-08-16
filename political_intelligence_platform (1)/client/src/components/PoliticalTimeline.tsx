import { CheckCircle2, Award, AlertCircle, Clock } from 'lucide-react';

interface TimelineEvent {
  id: string;
  date: string;
  type: 'election' | 'appointment' | 'achievement' | 'controversy' | 'resignation';
  title: string;
  description?: string;
  verified: boolean;
}

interface PoliticalTimelineProps {
  events: TimelineEvent[];
}

const eventIcons = {
  election: CheckCircle2,
  appointment: Award,
  achievement: Award,
  controversy: AlertCircle,
  resignation: Clock,
};

const eventColors = {
  election: 'bg-blue-100 text-blue-700',
  appointment: 'bg-green-100 text-green-700',
  achievement: 'bg-green-100 text-green-700',
  controversy: 'bg-red-100 text-red-700',
  resignation: 'bg-gray-100 text-gray-700',
};

export function PoliticalTimeline({ events }: PoliticalTimelineProps) {
  if (!events || events.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No hay eventos en la línea de tiempo
      </div>
    );
  }

  // Sort events by date (newest first)
  const sortedEvents = [...events].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="space-y-6">
      {sortedEvents.map((event, index) => {
        const Icon = eventIcons[event.type];
        const colorClass = eventColors[event.type];
        const eventDate = new Date(event.date);
        const formattedDate = eventDate.toLocaleDateString('es-UY', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });

        return (
          <div key={event.id} className="flex gap-4">
            {/* Timeline line and icon */}
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${colorClass}`}>
                <Icon className="w-5 h-5" />
              </div>
              {index < sortedEvents.length - 1 && (
                <div className="w-0.5 h-12 bg-border my-2" />
              )}
            </div>

            {/* Event content */}
            <div className="flex-1 pb-6">
              <div className="bg-white border border-border rounded-lg p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h4 className="font-bold text-foreground">{event.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{formattedDate}</p>
                  </div>
                  {event.verified && (
                    <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded border border-green-200">
                      Verificado
                    </span>
                  )}
                </div>
                {event.description && (
                  <p className="text-sm text-foreground mt-3 leading-relaxed">
                    {event.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
