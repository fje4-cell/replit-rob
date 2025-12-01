import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrainingRequestCard } from "@/components/TrainingRequestCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useLocation } from "wouter";
import { Plus, Search, Filter, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Engagement, Client, User, ScheduledEvent } from "@shared/schema";

type EngagementWithRelations = Engagement & { client?: Client; manager?: User };

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(date: Date | string | null | undefined): string {
  if (!date) return 'TBD';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function getStageFromStatus(status: string): string {
  const stageMap: Record<string, string> = {
    'intake': 'Intake',
    'inquiry': 'Inquiry',
    'processing': 'Processing',
    'scoping': 'Scoping',
    'proposal': 'Proposal',
    'negotiation': 'Negotiation',
    'tentative': 'Tentative',
    'scheduled': 'Scheduled',
    'confirmed': 'Confirmed',
    'in_progress': 'In Progress',
    'completed': 'Completed',
    'cancelled': 'Cancelled',
    'archived': 'Archived',
  };
  return stageMap[status] || status;
}

function mapDeliveryMode(mode: string): "Virtual" | "On-site" | "Hybrid" {
  const modeMap: Record<string, "Virtual" | "On-site" | "Hybrid"> = {
    'virtual': 'Virtual',
    'onsite': 'On-site',
    'hybrid': 'Hybrid',
  };
  return modeMap[mode.toLowerCase()] || 'Virtual';
}

function mapStatus(status: string): "pending" | "tentative" | "confirmed" | "in_progress" | "completed" | "cancelled" | "archived" {
  const statusMap: Record<string, "pending" | "tentative" | "confirmed" | "in_progress" | "completed" | "cancelled" | "archived"> = {
    'intake': 'pending',
    'inquiry': 'pending',
    'processing': 'tentative',
    'scoping': 'tentative',
    'proposal': 'tentative',
    'negotiation': 'tentative',
    'tentative': 'tentative',
    'scheduled': 'confirmed',
    'confirmed': 'confirmed',
    'in_progress': 'in_progress',
    'completed': 'completed',
    'cancelled': 'cancelled',
    'archived': 'archived',
  };
  return statusMap[status] || 'pending';
}

export default function TrainingRequests() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");

  const { data: engagements = [], isLoading, error } = useQuery<EngagementWithRelations[]>({
    queryKey: ['/api/engagements'],
  });

  const { data: scheduledEvents = [] } = useQuery<ScheduledEvent[]>({
    queryKey: ['/api/scheduled-events'],
  });

  const filteredRequests = engagements.filter((engagement) => {
    if (statusFilter !== "all" && mapStatus(engagement.status) !== statusFilter) return false;
    if (modeFilter !== "all") {
      const engagementMode = mapDeliveryMode(engagement.deliveryMode).toLowerCase();
      if (engagementMode !== modeFilter.toLowerCase()) return false;
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        engagement.title.toLowerCase().includes(query) ||
        engagement.client?.name.toLowerCase().includes(query) ||
        engagement.requestNumber.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const requestCards = filteredRequests.map((engagement) => {
    const engagementEvents = scheduledEvents
      .filter((e) => e.engagementId === engagement.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const earliestEventDate = engagementEvents.length > 0 ? engagementEvents[0].date : null;
    
    return {
      id: engagement.requestNumber,
      title: engagement.title,
      client: engagement.client?.name || 'Unknown Client',
      status: mapStatus(engagement.status),
      deliveryMode: mapDeliveryMode(engagement.deliveryMode),
      startDate: earliestEventDate ? formatDate(earliestEventDate) : "Not Scheduled",
      manager: engagement.manager 
        ? { name: engagement.manager.name, initials: getInitials(engagement.manager.name) }
        : { name: 'Unassigned', initials: 'UA' },
      stage: getStageFromStatus(engagement.status),
      engagementId: engagement.id,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Training Requests</h1>
          <p className="text-sm text-muted-foreground">
            Manage your training intake and pipeline
          </p>
        </div>
        <Button asChild data-testid="button-new-request">
          <Link href="/requests/new">
            <Plus className="h-4 w-4 mr-2" />
            New Request
          </Link>
        </Button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[250px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search requests..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-requests"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-status-filter">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="tentative">Tentative</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select value={modeFilter} onValueChange={setModeFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-mode-filter">
            <SelectValue placeholder="Mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Modes</SelectItem>
            <SelectItem value="virtual">Virtual</SelectItem>
            <SelectItem value="on-site">On-site</SelectItem>
            <SelectItem value="hybrid">Hybrid</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load training requests. Please try again.
          </AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : requestCards.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            {searchQuery || statusFilter !== "all" || modeFilter !== "all"
              ? "No training requests match your filters"
              : "No training requests yet. Create your first request to get started."}
          </p>
          {!searchQuery && statusFilter === "all" && modeFilter === "all" && (
            <Button asChild className="mt-4" data-testid="button-create-first-request">
              <Link href="/requests/new">
                <Plus className="h-4 w-4 mr-2" />
                Create Request
              </Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requestCards.map((request) => (
            <TrainingRequestCard
              key={request.id}
              request={request}
              onView={(id) => {
                const engagement = filteredRequests.find(e => e.requestNumber === id);
                if (engagement) {
                  setLocation(`/requests/${engagement.id}`);
                }
              }}
              onEdit={(id) => {
                const engagement = filteredRequests.find(e => e.requestNumber === id);
                if (engagement) {
                  setLocation(`/requests/${engagement.id}`);
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
