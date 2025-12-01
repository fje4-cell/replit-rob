import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  List,
  Plus,
  Video,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ScheduleEvent {
  id: string;
  title: string;
  client: string;
  date: Date;
  startTime: string;
  endTime: string;
  mode: "Virtual" | "On-site" | "Hybrid";
  instructor: string;
  status: "tentative" | "confirmed" | "completed" | "processing" | "inquiry";
}

interface ScheduleCalendarProps {
  events: ScheduleEvent[];
  onEventClick?: (id: string) => void;
  onAddEvent?: () => void;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function ScheduleCalendar({
  events,
  onEventClick,
  onAddEvent,
}: ScheduleCalendarProps) {
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startDay = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const getEventsForDay = (day: number) => {
    return events.filter((event) => {
      const eventDate = new Date(event.date);
      // Use UTC methods to match how dates are stored in the database
      return (
        eventDate.getUTCDate() === day &&
        eventDate.getUTCMonth() === month &&
        eventDate.getUTCFullYear() === year
      );
    });
  };

  const today = new Date();
  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-primary";
      case "tentative":
      case "processing":
        return "bg-muted-foreground/50";
      case "completed":
        return "bg-muted-foreground/30";
      case "inquiry":
        return "bg-amber-500/70";
      default:
        return "bg-muted";
    }
  };

  const renderCalendarView = () => {
    const days = [];

    for (let i = 0; i < startDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-24 border-t border-l" />
      );
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = getEventsForDay(day);
      days.push(
        <div
          key={day}
          className={cn(
            "h-24 border-t border-l p-1 overflow-hidden",
            isToday(day) && "bg-primary/5"
          )}
        >
          <div
            className={cn(
              "text-sm font-medium mb-1",
              isToday(day) &&
                "bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center"
            )}
          >
            {day}
          </div>
          <div className="space-y-0.5">
            {dayEvents.slice(0, 2).map((event) => (
              <div
                key={event.id}
                className={cn(
                  "text-xs truncate px-1 py-0.5 rounded cursor-pointer text-primary-foreground",
                  getStatusColor(event.status)
                )}
                onClick={() => onEventClick?.(event.id)}
                data-testid={`cal-event-${event.id}`}
              >
                {event.title}
              </div>
            ))}
            {dayEvents.length > 2 && (
              <div className="text-xs text-muted-foreground px-1">
                +{dayEvents.length - 2} more
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const renderListView = () => {
    const sortedEvents = [...events].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return (
      <div className="space-y-2">
        {sortedEvents.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No events scheduled
          </p>
        ) : (
          sortedEvents.map((event) => (
            <div
              key={event.id}
              className="flex items-center gap-4 p-3 border rounded-md hover-elevate cursor-pointer"
              onClick={() => onEventClick?.(event.id)}
              data-testid={`list-event-${event.id}`}
            >
              <div className="min-w-[100px]">
                <p className="text-sm font-medium">
                  {new Date(event.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  })}
                </p>
                <p className="text-xs text-muted-foreground">
                  {event.startTime} - {event.endTime}
                </p>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{event.title}</p>
                <p className="text-sm text-muted-foreground truncate">
                  {event.client}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    event.status === "confirmed"
                      ? "default"
                      : event.status === "tentative"
                      ? "secondary"
                      : "outline"
                  }
                >
                  {event.status}
                </Badge>
                {event.mode === "Virtual" ? (
                  <Video className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg font-semibold">Schedule</CardTitle>
          <div className="flex items-center gap-2">
            <div className="flex items-center border rounded-md">
              <Button
                variant={viewMode === "calendar" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("calendar")}
                data-testid="button-view-calendar"
              >
                <CalendarIcon className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                data-testid="button-view-list"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
            <Button size="sm" onClick={onAddEvent} data-testid="button-add-event">
              <Plus className="h-4 w-4 mr-1" />
              Add Event
            </Button>
          </div>
        </div>

        {viewMode === "calendar" && (
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={prevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-medium">
              {MONTHS[month]} {year}
            </span>
            <Button variant="ghost" size="icon" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardHeader>

      <CardContent>
        {viewMode === "calendar" ? (
          <div>
            <div className="grid grid-cols-7 border-b">
              {DAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-sm font-medium text-muted-foreground py-2"
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 border-r border-b">
              {renderCalendarView()}
            </div>
          </div>
        ) : (
          renderListView()
        )}
      </CardContent>
    </Card>
  );
}
