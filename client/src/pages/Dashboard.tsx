import { useQuery } from "@tanstack/react-query";
import { MetricCard } from "@/components/MetricCard";
import { TrainingRequestCard } from "@/components/TrainingRequestCard";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useLocation } from "wouter";
import {
  FileText,
  Calendar,
  DollarSign,
  TrendingUp,
  Plus,
  ArrowRight,
} from "lucide-react";
import type { Engagement, Client, User, ScheduledEvent } from "@shared/schema";

type EngagementWithRelations = Engagement & { client?: Client; manager?: User };

const statusToStage: Record<string, string> = {
  inquiry: "Intake",
  processing: "Proposal",
  tentative: "Scheduling",
  confirmed: "Curriculum Dev",
  in_progress: "Delivery",
  delivered: "Follow-up",
  completed: "Completed",
  invoiced: "Invoiced",
  cancelled: "Cancelled",
  archived: "Archived",
};

const mapDeliveryMode = (mode: string | null | undefined): "Virtual" | "On-site" | "Hybrid" => {
  switch (mode?.toLowerCase()) {
    case "in-person":
    case "onsite":
    case "on-site":
      return "On-site";
    case "hybrid":
      return "Hybrid";
    default:
      return "Virtual";
  }
};

const mapStatus = (status: string | null | undefined): "tentative" | "confirmed" | "completed" | "pending" | "in_progress" | "cancelled" | "archived" => {
  switch (status) {
    case "tentative":
      return "tentative";
    case "confirmed":
    case "delivered":
      return "confirmed";
    case "completed":
    case "invoiced":
      return "completed";
    case "in_progress":
      return "in_progress";
    case "cancelled":
      return "cancelled";
    case "archived":
      return "archived";
    default:
      return "pending";
  }
};

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "??";
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
};

const formatDate = (date: Date | string | null | undefined): string => {
  if (!date) return "TBD";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
};

const formatEventDate = (date: Date | string | null | undefined): string => {
  if (!date) return "TBD";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
};

const formatTime = (startTime: string | null | undefined, endTime: string | null | undefined): string => {
  if (!startTime || !endTime) return "TBD";
  const formatTimeStr = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };
  return `${formatTimeStr(startTime)} - ${formatTimeStr(endTime)}`;
};

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { data: engagements = [], isLoading: engagementsLoading } = useQuery<EngagementWithRelations[]>({
    queryKey: ['/api/engagements'],
  });

  const { data: scheduledEvents = [], isLoading: eventsLoading } = useQuery<ScheduledEvent[]>({
    queryKey: ['/api/scheduled-events'],
  });

  const activeEngagements = engagements.filter(
    (e) => e.status !== "archived" && e.status !== "cancelled" && e.status !== "completed" && e.status !== "invoiced"
  );

  const recentEngagements = [...engagements]
    .filter((e) => e.status !== "archived" && e.status !== "cancelled")
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 5);

  const upcomingEvents = [...scheduledEvents]
    .filter((e) => {
      const engagement = engagements.find(eng => eng.id === e.engagementId);
      return engagement && engagement.status !== "archived" && engagement.status !== "cancelled";
    })
    .filter((e) => new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const metrics = {
    activeRequests: activeEngagements.length,
    upcomingEvents: upcomingEvents.length,
    pendingInvoices: engagements.filter((e) => e.status === "delivered" || e.status === "completed").length,
    conversionRate: engagements.length > 0 
      ? Math.round((engagements.filter(e => e.status === "completed" || e.status === "invoiced" || e.status === "confirmed" || e.status === "delivered").length / engagements.length) * 100)
      : 0,
  };

  const transformedRequests = recentEngagements.map((engagement) => {
    const engagementEvents = scheduledEvents
      .filter((e) => e.engagementId === engagement.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const earliestEventDate = engagementEvents.length > 0 ? engagementEvents[0].date : null;
    
    return {
      id: engagement.id,
      title: engagement.title || "Untitled Engagement",
      client: engagement.client?.name || "Unknown Client",
      status: mapStatus(engagement.status),
      deliveryMode: mapDeliveryMode(engagement.deliveryMode),
      startDate: earliestEventDate ? formatDate(earliestEventDate) : "Not Scheduled",
      manager: {
        name: engagement.manager?.name || "Unassigned",
        initials: getInitials(engagement.manager?.name),
      },
      stage: statusToStage[engagement.status || "inquiry"] || "Intake",
    };
  });

  const transformedEvents = upcomingEvents.map((event) => {
    const engagement = engagements.find((e) => e.id === event.engagementId);
    return {
      id: event.id,
      title: event.title || engagement?.title || "Training Session",
      client: engagement?.client?.name || "Unknown Client",
      date: formatEventDate(event.date),
      time: formatTime(event.startTime, event.endTime),
      mode: mapDeliveryMode(event.mode) as "Virtual" | "On-site" | "Hybrid",
      location: event.location || undefined,
      instructor: engagement?.manager?.name || "TBD",
      status: (engagement?.status === "confirmed" ? "confirmed" : "tentative") as "tentative" | "confirmed" | "completed",
    };
  });

  const isLoading = engagementsLoading || eventsLoading;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your training management pipeline
          </p>
        </div>
        <Button asChild data-testid="button-new-request">
          <Link href="/requests/new">
            <Plus className="h-4 w-4 mr-2" />
            New Request
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="cursor-pointer hover-elevate rounded-lg"
          onClick={() => setLocation("/requests?filter=active")}
          data-testid="metric-active-requests-clickable"
        >
          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <MetricCard
              title="Active Requests"
              value={metrics.activeRequests}
              icon={FileText}
              testId="metric-active-requests"
            />
          )}
        </div>
        <div
          className="cursor-pointer hover-elevate rounded-lg"
          onClick={() => setLocation("/schedule?view=upcoming")}
          data-testid="metric-upcoming-events-clickable"
        >
          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <MetricCard
              title="Upcoming Deliveries"
              value={metrics.upcomingEvents}
              icon={Calendar}
              testId="metric-upcoming-events"
            />
          )}
        </div>
        <div
          className="cursor-pointer hover-elevate rounded-lg"
          onClick={() => setLocation("/invoicing?filter=pending")}
          data-testid="metric-pending-invoices-clickable"
        >
          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <MetricCard
              title="Pending Invoices"
              value={metrics.pendingInvoices}
              icon={DollarSign}
              testId="metric-pending-invoices"
            />
          )}
        </div>
        <div
          className="cursor-pointer hover-elevate rounded-lg"
          onClick={() => setLocation("/reports")}
          data-testid="metric-conversion-rate-clickable"
        >
          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <MetricCard
              title="Conversion Rate"
              value={`${metrics.conversionRate}%`}
              icon={TrendingUp}
              testId="metric-conversion-rate"
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <CardTitle className="text-lg font-semibold">Most Recent Requests</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/requests">
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : transformedRequests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No training requests yet</p>
                <Button asChild className="mt-4">
                  <Link href="/requests/new">Create Your First Request</Link>
                </Button>
              </div>
            ) : (
              transformedRequests.map((request) => (
                <TrainingRequestCard
                  key={request.id}
                  request={request}
                  onView={(id) => setLocation(`/requests/${id}`)}
                  onEdit={(id) => setLocation(`/requests/${id}/edit`)}
                />
              ))
            )}
          </CardContent>
        </Card>

        {isLoading ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Upcoming Deliveries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </CardContent>
          </Card>
        ) : (
          <UpcomingEvents events={transformedEvents} />
        )}
      </div>
    </div>
  );
}
