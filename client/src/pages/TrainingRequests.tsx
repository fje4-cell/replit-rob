import { useState } from "react";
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
import { Link } from "wouter";
import { Plus, Search, Filter } from "lucide-react";

// todo: remove mock functionality
const mockRequests = [
  {
    id: "TR-2024-042",
    title: "AI Fundamentals for Product Teams",
    client: "Acme Corporation",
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
    status: "tentative" as const,
    deliveryMode: "Hybrid" as const,
    startDate: "Dec 20, 2024",
    manager: { name: "Maria Garcia", initials: "MG" },
    stage: "Scoping",
  },
  {
    id: "TR-2024-039",
    title: "Data Analytics Bootcamp",
    client: "Finance Corp",
    status: "completed" as const,
    deliveryMode: "Virtual" as const,
    startDate: "Nov 28, 2024",
    manager: { name: "Sarah Chen", initials: "SC" },
    stage: "Completed",
  },
  {
    id: "TR-2024-038",
    title: "Agile Methodology Training",
    client: "StartupXYZ",
    status: "pending" as const,
    deliveryMode: "On-site" as const,
    startDate: "Jan 5, 2025",
    manager: { name: "John Smith", initials: "JS" },
    stage: "Intake",
  },
  {
    id: "TR-2024-037",
    title: "Communication Skills for Engineers",
    client: "Tech Giants Ltd",
    status: "confirmed" as const,
    deliveryMode: "Virtual" as const,
    startDate: "Jan 10, 2025",
    manager: { name: "Maria Garcia", initials: "MG" },
    stage: "Materials Prep",
  },
];

export default function TrainingRequests() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");

  const filteredRequests = mockRequests.filter((request) => {
    if (statusFilter !== "all" && request.status !== statusFilter) return false;
    if (modeFilter !== "all" && request.deliveryMode.toLowerCase() !== modeFilter)
      return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        request.title.toLowerCase().includes(query) ||
        request.client.toLowerCase().includes(query) ||
        request.id.toLowerCase().includes(query)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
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

      {filteredRequests.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No training requests found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRequests.map((request) => (
            <TrainingRequestCard
              key={request.id}
              request={request}
              onView={(id) => console.log("View request:", id)}
              onEdit={(id) => console.log("Edit request:", id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
