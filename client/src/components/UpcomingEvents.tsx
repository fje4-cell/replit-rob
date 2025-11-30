import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "./StatusBadge";
import { Calendar, Clock, MapPin, Video, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface Event {
  id: string;
  title: string;
  client: string;
  date: string;
  time: string;
  mode: "Virtual" | "On-site" | "Hybrid";
  location?: string;
  instructor: string;
  status: "tentative" | "confirmed" | "completed";
}

interface UpcomingEventsProps {
  events: Event[];
  onViewAll?: () => void;
}

export function UpcomingEvents({ events, onViewAll }: UpcomingEventsProps) {
  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "Virtual":
        return <Video className="h-3.5 w-3.5" />;
      case "On-site":
        return <MapPin className="h-3.5 w-3.5" />;
      default:
        return <Video className="h-3.5 w-3.5" />;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="text-lg font-semibold">Upcoming Deliveries</CardTitle>
        <Button variant="ghost" size="sm" onClick={onViewAll} asChild>
          <Link href="/schedule">
            View All
            <ArrowRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No upcoming events scheduled
          </p>
        ) : (
          events.map((event) => (
            <div
              key={event.id}
              className="flex items-start gap-4 p-3 rounded-md border hover-elevate cursor-pointer"
              data-testid={`event-${event.id}`}
            >
              <div className="flex flex-col items-center justify-center min-w-[48px] rounded-md bg-muted p-2">
                <span className="text-xs text-muted-foreground">
                  {event.date.split(" ")[0]}
                </span>
                <span className="text-lg font-semibold">
                  {event.date.split(" ")[1]?.replace(",", "")}
                </span>
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-sm truncate">{event.title}</h4>
                  <StatusBadge status={event.status} />
                </div>
                <p className="text-sm text-muted-foreground truncate">
                  {event.client}
                </p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {event.time}
                  </span>
                  <span className="flex items-center gap-1">
                    {getModeIcon(event.mode)}
                    {event.mode}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
