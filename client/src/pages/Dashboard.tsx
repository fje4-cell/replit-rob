import { MetricCard } from "@/components/MetricCard";
import { TrainingRequestCard } from "@/components/TrainingRequestCard";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import {
  FileText,
  Calendar,
  DollarSign,
  TrendingUp,
  Plus,
  ArrowRight,
} from "lucide-react";

// todo: remove mock functionality - replace with API calls
const mockMetrics = {
  activeRequests: 24,
  upcomingEvents: 8,
  pendingInvoices: 3,
  conversionRate: 71,
};

const mockRecentRequests = [
  {
    id: "TR-2024-042",
    title: "AI Fundamentals for Product Teams",
    client: "Acme Corporation",
    clientId: "client-001",
    status: "confirmed" as const,
    deliveryMode: "Virtual" as const,
    startDate: "Dec 15, 2024",
    manager: { name: "Sarah Chen", initials: "SC" },
    stage: "Curriculum Dev",
  },
  {
    id: "TR-2024-041",
    title: "Product Strategy Masterclass",
    client: "TechStart Inc",
    clientId: "client-002",
    status: "in_progress" as const,
    deliveryMode: "On-site" as const,
    startDate: "Dec 18, 2024",
    manager: { name: "John Smith", initials: "JS" },
    stage: "Proposal",
  },
  {
    id: "TR-2024-040",
    title: "Leadership Skills Workshop",
    client: "Global Solutions",
    clientId: "client-003",
    status: "tentative" as const,
    deliveryMode: "Hybrid" as const,
    startDate: "Dec 20, 2024",
    manager: { name: "Maria Garcia", initials: "MG" },
    stage: "Scoping",
  },
];

const mockUpcomingEvents = [
  {
    id: "EVT-001",
    title: "AI Fundamentals Workshop",
    client: "Acme Corporation",
    date: "Dec 15",
    time: "9:00 AM - 12:00 PM",
    mode: "Virtual" as const,
    instructor: "John Smith",
    status: "confirmed" as const,
  },
  {
    id: "EVT-002",
    title: "Product Strategy Masterclass",
    client: "TechStart Inc",
    date: "Dec 18",
    time: "1:00 PM - 5:00 PM",
    mode: "On-site" as const,
    location: "NYC Office",
    instructor: "Maria Garcia",
    status: "tentative" as const,
  },
  {
    id: "EVT-003",
    title: "Leadership Skills Workshop",
    client: "Global Solutions",
    date: "Dec 20",
    time: "10:00 AM - 4:00 PM",
    mode: "Hybrid" as const,
    instructor: "Sarah Chen",
    status: "confirmed" as const,
  },
];

export default function Dashboard() {
  const [, setLocation] = useLocation();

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
          <MetricCard
            title="Active Requests"
            value={mockMetrics.activeRequests}
            trend={{ value: 12, label: "vs last month" }}
            icon={FileText}
            testId="metric-active-requests"
          />
        </div>
        <div
          className="cursor-pointer hover-elevate rounded-lg"
          onClick={() => setLocation("/schedule?view=upcoming")}
          data-testid="metric-upcoming-events-clickable"
        >
          <MetricCard
            title="Upcoming Deliveries"
            value={mockMetrics.upcomingEvents}
            trend={{ value: -5, label: "vs last month" }}
            icon={Calendar}
            testId="metric-upcoming-events"
          />
        </div>
        <div
          className="cursor-pointer hover-elevate rounded-lg"
          onClick={() => setLocation("/invoicing?filter=pending")}
          data-testid="metric-pending-invoices-clickable"
        >
          <MetricCard
            title="Pending Invoices"
            value={mockMetrics.pendingInvoices}
            trend={{ value: 0, label: "no change" }}
            icon={DollarSign}
            testId="metric-pending-invoices"
          />
        </div>
        <div
          className="cursor-pointer hover-elevate rounded-lg"
          onClick={() => setLocation("/reports")}
          data-testid="metric-conversion-rate-clickable"
        >
          <MetricCard
            title="Conversion Rate"
            value={`${mockMetrics.conversionRate}%`}
            trend={{ value: 8, label: "vs last month" }}
            icon={TrendingUp}
            testId="metric-conversion-rate"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <CardTitle className="text-lg font-semibold">Recent Requests</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/requests">
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {mockRecentRequests.map((request) => (
              <TrainingRequestCard
                key={request.id}
                request={request}
                onView={(id) => setLocation(`/requests/${id}`)}
                onEdit={(id) => setLocation(`/requests/${id}/edit`)}
              />
            ))}
          </CardContent>
        </Card>

        <UpcomingEvents events={mockUpcomingEvents} />
      </div>
    </div>
  );
}
