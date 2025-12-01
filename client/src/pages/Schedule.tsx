import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ScheduleCalendar } from "@/components/ScheduleCalendar";
import { SlotFinder } from "@/components/SlotFinder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  Search,
  Clock,
  User,
  Building2,
  Video,
  MapPin,
  Monitor,
  FileText,
  ExternalLink,
  Plus,
  Trash2,
  CalendarOff,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useTimezone } from "@/contexts/TimezoneContext";
import type { User as UserType, TrainerAvailability, ScheduledEvent, Engagement } from "@shared/schema";

type ScheduleEvent = {
  id: string;
  title: string;
  client: string;
  date: Date;
  startTime: string;
  endTime: string;
  mode: "Virtual" | "On-site" | "Hybrid";
  instructor: string;
  status: "confirmed" | "tentative" | "completed" | "processing" | "inquiry";
  engagementId?: string;
};

function getTimeFromDuration(duration: string | null): { startTime: string; endTime: string } {
  switch (duration) {
    case "half-day":
      return { startTime: "9:00 AM", endTime: "12:00 PM" };
    case "full-day":
      return { startTime: "9:00 AM", endTime: "5:00 PM" };
    case "multi-day":
      return { startTime: "9:00 AM", endTime: "5:00 PM" };
    default:
      return { startTime: "9:00 AM", endTime: "5:00 PM" };
  }
}

function getDeliveryMode(mode: string | null): "Virtual" | "On-site" | "Hybrid" {
  switch (mode) {
    case "virtual":
      return "Virtual";
    case "onsite":
      return "On-site";
    case "hybrid":
      return "Hybrid";
    default:
      return "Virtual";
  }
}

function mapEngagementStatus(status: string): "confirmed" | "tentative" | "completed" | "processing" | "inquiry" {
  switch (status) {
    case "confirmed":
    case "scheduled":
      return "confirmed";
    case "tentative":
      return "tentative";
    case "completed":
      return "completed";
    case "processing":
      return "processing";
    default:
      return "inquiry";
  }
}

function mapEventStatus(status: string): "confirmed" | "tentative" | "completed" | "processing" | "inquiry" {
  switch (status) {
    case "confirmed":
      return "confirmed";
    case "tentative":
      return "tentative";
    case "completed":
      return "completed";
    case "cancelled":
      return "processing";
    default:
      return "tentative";
  }
}

const blockReasons = [
  { value: "vacation", label: "Vacation" },
  { value: "holiday", label: "Holiday" },
  { value: "personal", label: "Personal Day" },
  { value: "training", label: "Internal Training" },
  { value: "conference", label: "Conference" },
  { value: "other", label: "Other" },
];

type EngagementWithClient = Engagement & {
  client?: { id: string; name: string } | null;
};

export default function Schedule() {
  const { toast } = useToast();
  const { formatDate, formatFullDate } = useTimezone();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("calendar");
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [selectedTrainerId, setSelectedTrainerId] = useState("");
  const [newBlock, setNewBlock] = useState({
    startDate: "",
    endDate: "",
    reason: "vacation",
    notes: "",
  });

  const { data: engagements = [], isLoading: engagementsLoading } = useQuery<EngagementWithClient[]>({
    queryKey: ['/api/engagements'],
  });

  const { data: scheduledEvents = [], isLoading: eventsLoading } = useQuery<ScheduledEvent[]>({
    queryKey: ['/api/scheduled-events'],
  });

  const { data: trainers = [], isLoading: trainersLoading } = useQuery<UserType[]>({
    queryKey: ['/api/trainers'],
  });

  // Build calendar events from actual scheduled events, joining with engagement/client data
  const calendarEvents: ScheduleEvent[] = scheduledEvents.map((event) => {
    const engagement = engagements.find((eng) => eng.id === event.engagementId);
    return {
      id: event.id,
      title: event.title,
      client: engagement?.client?.name || "Unknown Client",
      date: new Date(event.date),
      startTime: event.startTime,
      endTime: event.endTime,
      mode: getDeliveryMode(event.mode),
      instructor: "Unassigned",
      status: mapEventStatus(event.status),
      engagementId: event.engagementId,
    };
  });

  const { data: trainerAvailability = [], isLoading: availabilityLoading } = useQuery<TrainerAvailability[]>({
    queryKey: ['/api/trainers', selectedTrainerId, 'availability'],
    enabled: !!selectedTrainerId,
  });

  const createBlockMutation = useMutation({
    mutationFn: async (data: typeof newBlock) => {
      return apiRequest('POST', `/api/trainers/${selectedTrainerId}/availability`, {
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        type: 'blocked',
        reason: `${blockReasons.find(r => r.value === data.reason)?.label}${data.notes ? ': ' + data.notes : ''}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trainers', selectedTrainerId, 'availability'] });
      setBlockDialogOpen(false);
      setNewBlock({ startDate: "", endDate: "", reason: "vacation", notes: "" });
      toast({ title: "Time Blocked", description: "The time has been blocked successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to block time.", variant: "destructive" });
    },
  });

  const deleteBlockMutation = useMutation({
    mutationFn: async (blockId: string) => {
      return apiRequest('DELETE', `/api/availability/${blockId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trainers', selectedTrainerId, 'availability'] });
      toast({ title: "Block Removed", description: "The blocked time has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to remove blocked time.", variant: "destructive" });
    },
  });

  const handleEventClick = (id: string) => {
    const event = calendarEvents.find((e) => e.id === id);
    if (event) {
      setSelectedEvent(event);
      setDialogOpen(true);
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "confirmed":
        return "default";
      case "tentative":
      case "processing":
        return "secondary";
      case "completed":
        return "outline";
      case "inquiry":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "Virtual":
        return <Video className="h-4 w-4" />;
      case "On-site":
        return <MapPin className="h-4 w-4" />;
      case "Hybrid":
        return <Monitor className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const selectedTrainer = trainers.find(t => t.id === selectedTrainerId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Schedule</h1>
        <p className="text-sm text-muted-foreground">
          View and manage training delivery sessions
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="calendar" data-testid="tab-calendar">
            <Calendar className="h-4 w-4 mr-2" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="find-slots" data-testid="tab-find-slots">
            <Search className="h-4 w-4 mr-2" />
            Find Slots
          </TabsTrigger>
          <TabsTrigger value="availability" data-testid="tab-availability">
            <CalendarOff className="h-4 w-4 mr-2" />
            Block Time
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="mt-6">
          {engagementsLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-[400px] w-full" />
            </div>
          ) : calendarEvents.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Scheduled Events</h3>
                <p className="text-muted-foreground">
                  Training requests with start dates will appear here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <ScheduleCalendar
              events={calendarEvents}
              onEventClick={handleEventClick}
              onAddEvent={() => console.log("Add event")}
            />
          )}
        </TabsContent>

        <TabsContent value="find-slots" className="mt-6">
          <SlotFinder />
        </TabsContent>

        <TabsContent value="availability" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <CalendarOff className="h-5 w-5" />
                Manage Trainer Availability
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-end gap-4 flex-wrap">
                <div className="space-y-2 flex-1 min-w-[250px]">
                  <Label>Select Trainer</Label>
                  {trainersLoading ? (
                    <Skeleton className="h-10 w-full" />
                  ) : (
                    <Select
                      value={selectedTrainerId}
                      onValueChange={setSelectedTrainerId}
                    >
                      <SelectTrigger data-testid="select-trainer-availability">
                        <SelectValue placeholder="Select a trainer" />
                      </SelectTrigger>
                      <SelectContent>
                        {trainers.map((trainer) => (
                          <SelectItem key={trainer.id} value={trainer.id}>
                            {trainer.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {selectedTrainerId && (
                  <Dialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-block-time">
                        <Plus className="h-4 w-4 mr-2" />
                        Block Time
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Block Time for {selectedTrainer?.name}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Start Date</Label>
                            <Input
                              type="date"
                              value={newBlock.startDate}
                              onChange={(e) => setNewBlock({ ...newBlock, startDate: e.target.value })}
                              data-testid="input-block-start"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>End Date</Label>
                            <Input
                              type="date"
                              value={newBlock.endDate}
                              onChange={(e) => setNewBlock({ ...newBlock, endDate: e.target.value })}
                              data-testid="input-block-end"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Reason</Label>
                          <Select
                            value={newBlock.reason}
                            onValueChange={(value) => setNewBlock({ ...newBlock, reason: value })}
                          >
                            <SelectTrigger data-testid="select-block-reason">
                              <SelectValue placeholder="Select reason" />
                            </SelectTrigger>
                            <SelectContent>
                              {blockReasons.map((reason) => (
                                <SelectItem key={reason.value} value={reason.value}>
                                  {reason.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Notes (Optional)</Label>
                          <Textarea
                            placeholder="Additional details..."
                            value={newBlock.notes}
                            onChange={(e) => setNewBlock({ ...newBlock, notes: e.target.value })}
                            data-testid="input-block-notes"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setBlockDialogOpen(false)}>Cancel</Button>
                        <Button
                          onClick={() => createBlockMutation.mutate(newBlock)}
                          disabled={createBlockMutation.isPending || !newBlock.startDate || !newBlock.endDate}
                        >
                          Block Time
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </div>

              {selectedTrainerId ? (
                availabilityLoading ? (
                  <Skeleton className="h-48" />
                ) : trainerAvailability.length === 0 ? (
                  <div className="text-center py-8">
                    <CalendarOff className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      No blocked time for {selectedTrainer?.name}. Click "Block Time" to add vacation or unavailable dates.
                    </p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Start Date</TableHead>
                        <TableHead>End Date</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {trainerAvailability.map((block) => (
                        <TableRow key={block.id}>
                          <TableCell>{formatDate(block.startDate)}</TableCell>
                          <TableCell>{formatDate(block.endDate)}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{block.reason || 'Blocked'}</Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteBlockMutation.mutate(block.id)}
                              disabled={deleteBlockMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )
              ) : (
                <div className="text-center py-8">
                  <User className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Select a trainer to view and manage their blocked time.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]" data-testid="dialog-event-details">
          {selectedEvent && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between gap-4">
                  <DialogTitle className="text-xl" data-testid="text-event-title">
                    {selectedEvent.title}
                  </DialogTitle>
                  <Badge variant={getStatusVariant(selectedEvent.status)} data-testid="badge-event-status">
                    {selectedEvent.status}
                  </Badge>
                </div>
              </DialogHeader>

              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Date</span>
                    </div>
                    <p className="font-medium" data-testid="text-event-date">
                      {formatFullDate(selectedEvent.date)}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Time</span>
                    </div>
                    <p className="font-medium" data-testid="text-event-time">
                      {selectedEvent.startTime} - {selectedEvent.endTime}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      <span>Client</span>
                    </div>
                    <p className="font-medium" data-testid="text-event-client">
                      {selectedEvent.client}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <User className="h-4 w-4" />
                      <span>Instructor</span>
                    </div>
                    <p className="font-medium" data-testid="text-event-instructor">
                      {selectedEvent.instructor}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {getModeIcon(selectedEvent.mode)}
                    <span>Delivery Mode</span>
                  </div>
                  <p className="font-medium" data-testid="text-event-mode">
                    {selectedEvent.mode}
                  </p>
                </div>

                <Separator />

                <div className="flex items-center gap-2 flex-wrap">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    data-testid="button-view-request"
                    onClick={() => {
                      if (selectedEvent?.engagementId) {
                        setDialogOpen(false);
                        setLocation(`/requests/${selectedEvent.engagementId}`);
                      }
                    }}
                    disabled={!selectedEvent?.engagementId}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    View Training Request
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    data-testid="button-view-client"
                    onClick={() => {
                      const engagement = engagements.find(e => e.id === selectedEvent?.engagementId);
                      if (engagement?.client?.id) {
                        setDialogOpen(false);
                        setLocation(`/clients/${engagement.client.id}`);
                      }
                    }}
                    disabled={!engagements.find(e => e.id === selectedEvent?.engagementId)?.client?.id}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Client
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
