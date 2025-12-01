import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  FileText,
  MessageSquare,
  Plus,
  Edit,
  MoreHorizontal,
  Download,
  ExternalLink,
  Eye,
  Users,
  Video,
  MapPin,
  CheckCircle2,
  AlertCircle,
  DollarSign,
  Mail,
  Phone,
  Trash2,
  Sparkles,
  Upload,
  UserPlus,
  Archive,
  XCircle,
  Copy,
  Inbox,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { StatusBadge } from "@/components/StatusBadge";
import { MaterialsChecklist } from "@/components/MaterialsChecklist";
import { useToast } from "@/hooks/use-toast";
import { useTimezone } from "@/contexts/TimezoneContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Engagement, Client, User, Communication, EngagementCost, EngagementDocument, ScheduledEvent, ChecklistItem, Attendee, EngagementEmail } from "@shared/schema";

type EngagementWithRelations = Engagement & { client?: Client; manager?: User };

const documentTypeLabels: Record<string, string> = {
  proposal: "Proposal",
  sow: "SOW / Contract",
  run_of_show: "Run of Show",
  courseware: "Courseware",
  outline: "Outline",
  other: "Other",
};

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  draft: { label: "Draft", variant: "secondary" },
  pending: { label: "Pending", variant: "outline" },
  signed: { label: "Signed", variant: "default" },
  final: { label: "Final", variant: "default" },
};

const engagementStatusLabels: Record<string, { label: string; description: string }> = {
  inquiry: { label: "Inquiry", description: "From time of request to scoping call" },
  processing: { label: "Processing", description: "Proposal, SOW, Draft run of show" },
  tentative: { label: "Tentative", description: "Dates held for the engagement" },
  scheduled: { label: "Scheduled", description: "Confirmed date on calendar" },
  in_progress: { label: "In Progress", description: "Training is underway" },
  completed: { label: "Completed", description: "Training completed" },
  cancelled: { label: "Cancelled", description: "Engagement cancelled" },
  archived: { label: "Archived", description: "Moved to archive" },
};

const costCategories = [
  { value: "training", label: "Training Fees" },
  { value: "materials", label: "Materials & Supplies" },
  { value: "travel", label: "Travel & Lodging" },
  { value: "venue", label: "Venue Rental" },
  { value: "technology", label: "Technology & Equipment" },
  { value: "other", label: "Other" },
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function RequestDetail() {
  const { toast } = useToast();
  const { formatDate, formatDateTime } = useTimezone();
  const [, params] = useRoute("/requests/:id");
  const requestId = params?.id;
  const [addDocDialogOpen, setAddDocDialogOpen] = useState(false);
  const [newDoc, setNewDoc] = useState({ type: "proposal", title: "", url: "", status: "draft" });
  const [addCommDialogOpen, setAddCommDialogOpen] = useState(false);
  const [newComm, setNewComm] = useState({ type: "note", subject: "", body: "", senderName: "" });
  const [addCostDialogOpen, setAddCostDialogOpen] = useState(false);
  const [newCost, setNewCost] = useState({ description: "", category: "training", amount: "", quantity: "1", notes: "" });
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [addSessionDialogOpen, setAddSessionDialogOpen] = useState(false);
  const [newSession, setNewSession] = useState({ title: "", date: "", startTime: "09:00", endTime: "17:00", mode: "virtual", location: "" });
  const [editDatesDialogOpen, setEditDatesDialogOpen] = useState(false);
  const [editEngagementDialogOpen, setEditEngagementDialogOpen] = useState(false);
  const [editedDates, setEditedDates] = useState({
    scopingCallDate: "",
    proposalDueDate: "",
    sowDueDate: "",
    curriculumDueDate: "",
    materialsDueDate: "",
    runOfShowDueDate: "",
  });
  const [editedEngagement, setEditedEngagement] = useState({
    title: "",
    deliveryMode: "",
    duration: "",
    participantCount: "",
    objectives: "",
    notes: "",
    isCustomized: false,
    customizationNotes: "",
  });
  const [addAttendeeDialogOpen, setAddAttendeeDialogOpen] = useState(false);
  const [newAttendee, setNewAttendee] = useState({ name: "", email: "", position: "" });
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importData, setImportData] = useState("");

  const { data: engagement, isLoading } = useQuery<EngagementWithRelations>({
    queryKey: ['/api/engagements', requestId],
    enabled: !!requestId,
  });

  const { data: communications = [] } = useQuery<Communication[]>({
    queryKey: ['/api/engagements', requestId, 'communications'],
    enabled: !!requestId,
  });

  const { data: costs = [] } = useQuery<EngagementCost[]>({
    queryKey: ['/api/engagements', requestId, 'costs'],
    enabled: !!requestId,
  });

  const { data: documents = [] } = useQuery<EngagementDocument[]>({
    queryKey: ['/api/engagements', requestId, 'documents'],
    enabled: !!requestId,
  });

  const { data: scheduledEvents = [] } = useQuery<ScheduledEvent[]>({
    queryKey: ['/api/engagements', requestId, 'events'],
    enabled: !!requestId,
  });

  const { data: checklistItems = [] } = useQuery<ChecklistItem[]>({
    queryKey: ['/api/engagements', requestId, 'checklist'],
    enabled: !!requestId,
  });

  const { data: attendees = [] } = useQuery<Attendee[]>({
    queryKey: ['/api/engagements', requestId, 'attendees'],
    enabled: !!requestId,
  });

  const { data: emails = [] } = useQuery<EngagementEmail[]>({
    queryKey: ['/api/engagements', requestId, 'emails'],
    enabled: !!requestId,
  });

  const generateEmailAliasMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', `/api/engagements/${requestId}/generate-email-alias`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId] });
      toast({ title: "Email Alias Generated", description: "Email alias has been generated for this engagement." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate email alias.", variant: "destructive" });
    },
  });

  const handleCopyEmailAddress = async () => {
    const domain = window.location.hostname.replace('www.', '');
    const emailAddress = `${engagement?.emailAlias}@${domain}`;
    try {
      await navigator.clipboard.writeText(emailAddress);
      toast({ title: "Copied", description: "Email address copied to clipboard." });
    } catch (error) {
      toast({ title: "Error", description: "Failed to copy email address.", variant: "destructive" });
    }
  };

  const updateEngagementMutation = useMutation({
    mutationFn: async (data: Partial<Engagement>) => {
      return apiRequest('PUT', `/api/engagements/${requestId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId] });
      queryClient.invalidateQueries({ queryKey: ['/api/engagements'] });
      queryClient.invalidateQueries({ queryKey: ['/api/clients'] });
      toast({ title: "Engagement Updated", description: "Changes saved successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update engagement.", variant: "destructive" });
    },
  });

  const createCommunicationMutation = useMutation({
    mutationFn: async (data: typeof newComm) => {
      return apiRequest('POST', `/api/engagements/${requestId}/communications`, {
        clientId: engagement?.clientId,
        type: data.type,
        subject: data.subject,
        body: data.body,
        senderName: data.senderName,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'communications'] });
      setAddCommDialogOpen(false);
      setNewComm({ type: "note", subject: "", body: "", senderName: "" });
      toast({ title: "Communication Added", description: "Communication has been logged." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add communication.", variant: "destructive" });
    },
  });

  const createCostMutation = useMutation({
    mutationFn: async (data: typeof newCost) => {
      return apiRequest('POST', `/api/engagements/${requestId}/costs`, {
        description: data.description,
        category: data.category,
        amount: data.amount,
        quantity: parseInt(data.quantity),
        notes: data.notes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'costs'] });
      setAddCostDialogOpen(false);
      setNewCost({ description: "", category: "training", amount: "", quantity: "1", notes: "" });
      toast({ title: "Cost Added", description: "Cost has been added to the engagement." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add cost.", variant: "destructive" });
    },
  });

  const createDocumentMutation = useMutation({
    mutationFn: async (data: typeof newDoc) => {
      return apiRequest('POST', `/api/engagements/${requestId}/documents`, {
        type: data.type,
        title: data.title,
        url: data.url,
        status: data.status,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'documents'] });
      setAddDocDialogOpen(false);
      setNewDoc({ type: "proposal", title: "", url: "", status: "draft" });
      toast({ title: "Document Added", description: "Document has been added to this engagement." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add document.", variant: "destructive" });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (docId: string) => {
      return apiRequest('DELETE', `/api/documents/${docId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'documents'] });
      toast({ title: "Document Deleted", description: "Document has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete document.", variant: "destructive" });
    },
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: typeof newSession) => {
      return apiRequest('POST', `/api/engagements/${requestId}/events`, {
        title: data.title || engagement?.title || "Training Session",
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        mode: data.mode,
        location: data.location,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/scheduled-events'] });
      setAddSessionDialogOpen(false);
      setNewSession({ title: "", date: "", startTime: "09:00", endTime: "17:00", mode: "virtual", location: "" });
      toast({ title: "Session Added", description: "Training session has been scheduled." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add session.", variant: "destructive" });
    },
  });

  const deleteSessionMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return apiRequest('DELETE', `/api/events/${eventId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/scheduled-events'] });
      toast({ title: "Session Deleted", description: "Training session has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete session.", variant: "destructive" });
    },
  });

  const createChecklistItemMutation = useMutation({
    mutationFn: async (data: { name: string; category: string; status: string; comments?: string }) => {
      return apiRequest('POST', `/api/engagements/${requestId}/checklist`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'checklist'] });
      toast({ title: "Item Added", description: "Checklist item has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add item.", variant: "destructive" });
    },
  });

  const updateChecklistItemMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest('PUT', `/api/checklist/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'checklist'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update item.", variant: "destructive" });
    },
  });

  const deleteChecklistItemMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/checklist/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'checklist'] });
      toast({ title: "Item Deleted", description: "Checklist item has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete item.", variant: "destructive" });
    },
  });

  const deleteCostMutation = useMutation({
    mutationFn: async (costId: string) => {
      return apiRequest('DELETE', `/api/costs/${costId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'costs'] });
      toast({ title: "Cost Deleted", description: "Cost has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete cost.", variant: "destructive" });
    },
  });

  const createAttendeeMutation = useMutation({
    mutationFn: async (data: typeof newAttendee) => {
      return apiRequest('POST', `/api/engagements/${requestId}/attendees`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'attendees'] });
      setAddAttendeeDialogOpen(false);
      setNewAttendee({ name: "", email: "", position: "" });
      toast({ title: "Attendee Added", description: "Attendee has been added to this engagement." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add attendee.", variant: "destructive" });
    },
  });

  const createAttendeesBulkMutation = useMutation({
    mutationFn: async (attendeeList: Array<{ name: string; email?: string; position?: string }>) => {
      return apiRequest('POST', `/api/engagements/${requestId}/attendees/bulk`, { attendees: attendeeList });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'attendees'] });
      setImportDialogOpen(false);
      setImportData("");
      toast({ title: "Attendees Imported", description: `${data?.length || 0} attendees have been imported.` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to import attendees.", variant: "destructive" });
    },
  });

  const deleteAttendeeMutation = useMutation({
    mutationFn: async (attendeeId: string) => {
      return apiRequest('DELETE', `/api/attendees/${attendeeId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId, 'attendees'] });
      toast({ title: "Attendee Removed", description: "Attendee has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to remove attendee.", variant: "destructive" });
    },
  });

  const handleAddDocument = () => {
    createDocumentMutation.mutate(newDoc);
  };

  const handleStatusChange = () => {
    if (selectedStatus) {
      updateEngagementMutation.mutate({ status: selectedStatus });
      setStatusDialogOpen(false);
    }
  };

  const handleCustomizationToggle = (checked: boolean) => {
    updateEngagementMutation.mutate({ isCustomized: checked });
  };

  const handleAddAttendee = () => {
    if (!newAttendee.name.trim()) {
      toast({ title: "Error", description: "Attendee name is required.", variant: "destructive" });
      return;
    }
    if (newAttendee.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newAttendee.email.trim())) {
        toast({ title: "Error", description: "Please enter a valid email address.", variant: "destructive" });
        return;
      }
    }
    createAttendeeMutation.mutate(newAttendee);
  };

  const handleImportAttendees = () => {
    const lines = importData.trim().split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      toast({ title: "Error", description: "No data to import.", variant: "destructive" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const attendeeList = lines.map(line => {
      const parts = line.split(/[,\t]/).map(p => p.trim());
      const email = parts[1] || "";
      return {
        name: parts[0] || "",
        email: email && emailRegex.test(email) ? email : undefined,
        position: parts[2] || undefined,
      };
    }).filter(a => a.name);

    if (attendeeList.length === 0) {
      toast({ title: "Error", description: "No valid attendees found in the data.", variant: "destructive" });
      return;
    }

    const invalidEmails = lines.filter(line => {
      const parts = line.split(/[,\t]/).map(p => p.trim());
      const email = parts[1] || "";
      return email && !emailRegex.test(email);
    });

    if (invalidEmails.length > 0) {
      toast({ 
        title: "Warning", 
        description: `${invalidEmails.length} attendee(s) had invalid emails that were skipped.`,
      });
    }

    createAttendeesBulkMutation.mutate(attendeeList);
  };

  const getDueDateStatus = (dueDate: string | Date | null | undefined) => {
    if (!dueDate) return { status: "not set", icon: Clock, color: "text-muted-foreground" };
    const due = new Date(dueDate);
    const now = new Date();
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: "overdue", icon: AlertCircle, color: "text-red-500" };
    if (diffDays <= 3) return { status: "due soon", icon: Clock, color: "text-yellow-500" };
    return { status: "on track", icon: CheckCircle2, color: "text-green-500" };
  };

  const totalCosts = costs.reduce((sum, cost) => {
    return sum + (parseFloat(cost.amount?.toString() || "0") * (cost.quantity || 1));
  }, 0);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-96" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96" />
          <Skeleton className="h-96 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (!engagement) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Engagement not found</p>
        <Button asChild className="mt-4">
          <Link href="/requests">Back to Requests</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/requests">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono text-sm text-muted-foreground" data-testid="text-request-number">{engagement.requestNumber}</span>
            <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
              <DialogTrigger asChild>
                <button className="hover-elevate rounded-md">
                  <StatusBadge status={engagement.status as any} />
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Update Status</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Select New Status</Label>
                    <Select value={selectedStatus || engagement.status} onValueChange={setSelectedStatus}>
                      <SelectTrigger data-testid="select-status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(engagementStatusLabels).map(([key, config]) => (
                          <SelectItem key={key} value={key}>
                            <div className="flex flex-col">
                              <span>{config.label}</span>
                              <span className="text-xs text-muted-foreground">{config.description}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleStatusChange} disabled={updateEngagementMutation.isPending}>
                    Update Status
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            {engagement.isCustomized && (
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" />
                Customized
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-semibold mt-1" data-testid="text-engagement-title">{engagement.title}</h1>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            data-testid="button-edit-engagement"
            onClick={() => {
              setEditedEngagement({
                title: engagement.title || "",
                deliveryMode: engagement.deliveryMode || "virtual",
                duration: engagement.duration || "",
                participantCount: engagement.participantCount?.toString() || "",
                objectives: engagement.objectives || "",
                notes: engagement.notes || "",
                isCustomized: engagement.isCustomized || false,
                customizationNotes: engagement.customizationNotes || "",
              });
              setEditEngagementDialogOpen(true);
            }}
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" data-testid="button-more-actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {engagement.status !== "cancelled" && (
                <DropdownMenuItem
                  onClick={() => {
                    updateEngagementMutation.mutate({ status: "cancelled" });
                  }}
                  className="text-destructive"
                  data-testid="menu-item-cancel"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Cancel Engagement
                </DropdownMenuItem>
              )}
              {engagement.status !== "archived" && (engagement.status === "completed" || engagement.status === "cancelled") && (
                <DropdownMenuItem
                  onClick={() => {
                    updateEngagementMutation.mutate({ status: "archived" });
                  }}
                  data-testid="menu-item-archive"
                >
                  <Archive className="h-4 w-4 mr-2" />
                  Archive Engagement
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Engagement Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Client</p>
              {engagement.client ? (
                <Link href={`/clients/${engagement.client.id}`}>
                  <div className="flex items-center gap-2 mt-1 hover:underline cursor-pointer">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium" data-testid="text-client-name">{engagement.client.name}</span>
                  </div>
                </Link>
              ) : (
                <span className="text-muted-foreground">No client assigned</span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Delivery Mode</p>
                <div className="flex items-center gap-1 mt-1">
                  {engagement.deliveryMode === "virtual" ? (
                    <Video className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="capitalize">{engagement.deliveryMode}</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Participants</p>
                <div className="flex items-center gap-1 mt-1">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{engagement.participantCount || 'TBD'}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Initial Request Date</p>
                <div className="flex items-center gap-1 mt-1">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{formatDate(engagement.createdAt)}</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <div className="flex items-center gap-1 mt-1">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{engagement.duration || 'TBD'}</span>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Scheduled Date</p>
              <div className="flex items-center gap-1 mt-1">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>
                  {scheduledEvents.length > 0 
                    ? formatDate([...scheduledEvents].sort((a, b) => 
                        new Date(a.date).getTime() - new Date(b.date).getTime()
                      )[0].date)
                    : 'No sessions scheduled'}
                </span>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Manager</p>
              {engagement.manager ? (
                <div className="flex items-center gap-2 mt-1">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs">
                      {getInitials(engagement.manager.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span>{engagement.manager.name}</span>
                </div>
              ) : (
                <span className="text-muted-foreground mt-1">Unassigned</span>
              )}
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Content Customization</p>
                  <p className="text-xs text-muted-foreground">Mark if content is customized</p>
                </div>
                <Switch
                  checked={engagement.isCustomized || false}
                  onCheckedChange={handleCustomizationToggle}
                  disabled={updateEngagementMutation.isPending}
                  data-testid="switch-customization"
                />
              </div>
              {engagement.isCustomized && engagement.customizationNotes && (
                <div className="mt-2 p-2 bg-muted rounded-md">
                  <p className="text-xs text-muted-foreground">Customization Notes:</p>
                  <p className="text-sm">{engagement.customizationNotes}</p>
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Email Filing Address</p>
                  <p className="text-xs text-muted-foreground">Forward client emails to file them here</p>
                </div>
              </div>
              {engagement.emailAlias ? (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 p-2 bg-muted rounded-md font-mono text-sm truncate">
                    {engagement.emailAlias}@{window.location.hostname.replace('www.', '')}
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={handleCopyEmailAddress}
                        data-testid="button-copy-email-alias"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Copy email address</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 w-full"
                  onClick={() => generateEmailAliasMutation.mutate()}
                  disabled={generateEmailAliasMutation.isPending}
                  data-testid="button-generate-email-alias"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  {generateEmailAliasMutation.isPending ? "Generating..." : "Generate Email Address"}
                </Button>
              )}
              {emails.length > 0 && (
                <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
                  <Inbox className="h-3 w-3" />
                  <span>{emails.length} email{emails.length !== 1 ? 's' : ''} filed</span>
                </div>
              )}
            </div>

            {engagement.objectives && (
              <div>
                <p className="text-sm text-muted-foreground">Objectives</p>
                <p className="text-sm mt-1">{engagement.objectives}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <CardTitle className="text-lg">Key Dates & Deliverables</CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                data-testid="button-edit-dates"
                onClick={() => {
                  setEditedDates({
                    scopingCallDate: engagement.scopingCallDate ? new Date(engagement.scopingCallDate).toISOString().split('T')[0] : "",
                    proposalDueDate: engagement.proposalDueDate ? new Date(engagement.proposalDueDate).toISOString().split('T')[0] : "",
                    sowDueDate: engagement.sowDueDate ? new Date(engagement.sowDueDate).toISOString().split('T')[0] : "",
                    curriculumDueDate: (engagement as any).curriculumDueDate ? new Date((engagement as any).curriculumDueDate).toISOString().split('T')[0] : "",
                    materialsDueDate: engagement.materialsDueDate ? new Date(engagement.materialsDueDate).toISOString().split('T')[0] : "",
                    runOfShowDueDate: engagement.runOfShowDueDate ? new Date(engagement.runOfShowDueDate).toISOString().split('T')[0] : "",
                  });
                  setEditDatesDialogOpen(true);
                }}
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit Dates
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Scoping Call", date: engagement.scopingCallDate },
                  { label: "Proposal Due", date: engagement.proposalDueDate },
                  { label: "SOW Due", date: engagement.sowDueDate },
                  { label: "Run of Show Due", date: engagement.runOfShowDueDate },
                  { label: "Curriculum Due", date: (engagement as any).curriculumDueDate },
                  { label: "Materials Due", date: engagement.materialsDueDate },
                ].map((item) => {
                  const dateStatus = getDueDateStatus(item.date);
                  const StatusIcon = dateStatus.icon;
                  return (
                    <div key={item.label} className="p-3 border rounded-md">
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="font-medium mt-1">{formatDate(item.date)}</p>
                      <div className={`flex items-center gap-1 mt-1 text-xs ${dateStatus.color}`}>
                        <StatusIcon className="h-3 w-3" />
                        <span className="capitalize">{dateStatus.status}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="documents">
            <TabsList>
              <TabsTrigger value="documents" data-testid="tab-documents">
                <FileText className="h-4 w-4 mr-2" />
                Documents
                {documents.length > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">{documents.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="schedule" data-testid="tab-schedule">
                <Calendar className="h-4 w-4 mr-2" />
                Schedule
              </TabsTrigger>
              <TabsTrigger value="communications" data-testid="tab-communications">
                <MessageSquare className="h-4 w-4 mr-2" />
                Communications
                {communications.length > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">{communications.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="invoicing" data-testid="tab-invoicing">
                <DollarSign className="h-4 w-4 mr-2" />
                Invoicing
              </TabsTrigger>
              <TabsTrigger value="materials" data-testid="tab-materials">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Materials
              </TabsTrigger>
              <TabsTrigger value="attendees" data-testid="tab-attendees">
                <Users className="h-4 w-4 mr-2" />
                Attendees
                {attendees.length > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">{attendees.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="emails" data-testid="tab-emails">
                <Mail className="h-4 w-4 mr-2" />
                Emails
                {emails.length > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">{emails.length}</Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="documents" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                  <CardTitle className="text-base">Engagement Documents</CardTitle>
                  <Dialog open={addDocDialogOpen} onOpenChange={setAddDocDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" data-testid="button-add-document">
                        <Plus className="h-4 w-4 mr-1" />
                        Add Document
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Document</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="doc-type">Document Type</Label>
                          <Select
                            value={newDoc.type}
                            onValueChange={(value) => setNewDoc({ ...newDoc, type: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(documentTypeLabels).map(([key, label]) => (
                                <SelectItem key={key} value={key}>
                                  {label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="doc-title">Title</Label>
                          <Input
                            id="doc-title"
                            placeholder="Document title"
                            value={newDoc.title}
                            onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="doc-url">URL / Link</Label>
                          <Input
                            id="doc-url"
                            placeholder="https://..."
                            value={newDoc.url}
                            onChange={(e) => setNewDoc({ ...newDoc, url: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="doc-status">Status</Label>
                          <Select
                            value={newDoc.status}
                            onValueChange={(value) => setNewDoc({ ...newDoc, status: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(statusLabels).map(([key, config]) => (
                                <SelectItem key={key} value={key}>
                                  {config.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setAddDocDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleAddDocument}
                          disabled={createDocumentMutation.isPending || !newDoc.title}
                        >
                          {createDocumentMutation.isPending ? "Adding..." : "Add Document"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {documents.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No documents yet. Add your first document.
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Title</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {documents.map((doc) => (
                          <TableRow key={doc.id} data-testid={`row-document-${doc.id}`}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                {doc.title}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {documentTypeLabels[doc.type] || doc.type}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={statusLabels[doc.status]?.variant || "secondary"}>
                                {statusLabels[doc.status]?.label || doc.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {formatDate(doc.createdAt)}
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" data-testid={`button-document-menu-${doc.id}`}>
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {doc.url && (
                                    <DropdownMenuItem asChild>
                                      <a href={doc.url} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="h-4 w-4 mr-2" />
                                        Open Link
                                      </a>
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem 
                                    className="text-destructive"
                                    onClick={() => deleteDocumentMutation.mutate(doc.id)}
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="schedule" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                  <CardTitle className="text-base">Scheduled Sessions</CardTitle>
                  <Button size="sm" data-testid="button-add-session" onClick={() => setAddSessionDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Session
                  </Button>
                </CardHeader>
                <CardContent>
                  {scheduledEvents.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No sessions scheduled yet
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Time</TableHead>
                          <TableHead>Title</TableHead>
                          <TableHead>Mode</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead className="w-[80px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {scheduledEvents.map((event) => (
                          <TableRow key={event.id} data-testid={`row-session-${event.id}`}>
                            <TableCell>{formatDate(event.date)}</TableCell>
                            <TableCell>{event.startTime} - {event.endTime}</TableCell>
                            <TableCell className="font-medium">{event.title}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{event.mode}</Badge>
                            </TableCell>
                            <TableCell>{event.location || "-"}</TableCell>
                            <TableCell>
                              <Button
                                size="icon"
                                variant="ghost"
                                data-testid={`button-delete-session-${event.id}`}
                                onClick={() => {
                                  if (confirm("Are you sure you want to delete this session?")) {
                                    deleteSessionMutation.mutate(event.id);
                                  }
                                }}
                                disabled={deleteSessionMutation.isPending}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="communications" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                  <CardTitle className="text-base">Communication Log</CardTitle>
                  <Dialog open={addCommDialogOpen} onOpenChange={setAddCommDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" data-testid="button-add-communication">
                        <Plus className="h-4 w-4 mr-1" />
                        Log Communication
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Log Communication</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Type</Label>
                          <Select
                            value={newComm.type}
                            onValueChange={(value) => setNewComm({ ...newComm, type: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="email">Email</SelectItem>
                              <SelectItem value="call">Phone Call</SelectItem>
                              <SelectItem value="note">Note</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>From</Label>
                          <Input
                            placeholder="Your name"
                            value={newComm.senderName}
                            onChange={(e) => setNewComm({ ...newComm, senderName: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Subject</Label>
                          <Input
                            placeholder="Communication subject"
                            value={newComm.subject}
                            onChange={(e) => setNewComm({ ...newComm, subject: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Details</Label>
                          <Textarea
                            placeholder="Communication details..."
                            rows={4}
                            value={newComm.body}
                            onChange={(e) => setNewComm({ ...newComm, body: e.target.value })}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setAddCommDialogOpen(false)}>Cancel</Button>
                        <Button 
                          onClick={() => createCommunicationMutation.mutate(newComm)}
                          disabled={createCommunicationMutation.isPending || !newComm.body}
                        >
                          Log Communication
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {communications.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No communications logged yet
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {communications.map((comm) => (
                        <div key={comm.id} className="border rounded-md p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {comm.type === 'email' && <Mail className="h-4 w-4 text-muted-foreground" />}
                              {comm.type === 'call' && <Phone className="h-4 w-4 text-muted-foreground" />}
                              {comm.type === 'note' && <MessageSquare className="h-4 w-4 text-muted-foreground" />}
                              <span className="font-medium">{comm.subject || 'No subject'}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatDateTime(comm.timestamp)}
                            </span>
                          </div>
                          {comm.senderName && (
                            <p className="text-sm text-muted-foreground mt-1">From: {comm.senderName}</p>
                          )}
                          <p className="text-sm mt-2 whitespace-pre-wrap">{comm.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="invoicing" className="mt-4">
              <div className="space-y-4">
                <Card className={engagement.invoiceReady ? "border-green-500 dark:border-green-600" : ""}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <DollarSign className={`h-5 w-5 ${engagement.invoiceReady ? "text-green-500" : "text-muted-foreground"}`} />
                        <div>
                          <p className="font-medium">Ready for Finance</p>
                          <p className="text-sm text-muted-foreground">
                            {engagement.invoiceReady 
                              ? "This engagement is ready for invoicing" 
                              : "Toggle when ready for Finance to process invoice"}
                          </p>
                        </div>
                      </div>
                      <Switch
                        data-testid="switch-invoice-ready"
                        checked={engagement.invoiceReady || false}
                        onCheckedChange={(checked) => updateEngagementMutation.mutate({ invoiceReady: checked })}
                        disabled={updateEngagementMutation.isPending}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                    <div>
                      <CardTitle className="text-base">Engagement Costs</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Total: ${totalCosts.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <Dialog open={addCostDialogOpen} onOpenChange={setAddCostDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" data-testid="button-add-cost">
                        <Plus className="h-4 w-4 mr-1" />
                        Add Cost
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Cost</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Input
                            placeholder="Cost description"
                            value={newCost.description}
                            onChange={(e) => setNewCost({ ...newCost, description: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Category</Label>
                          <Select
                            value={newCost.category}
                            onValueChange={(value) => setNewCost({ ...newCost, category: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {costCategories.map((cat) => (
                                <SelectItem key={cat.value} value={cat.value}>
                                  {cat.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Amount ($)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={newCost.amount}
                              onChange={(e) => setNewCost({ ...newCost, amount: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Quantity</Label>
                            <Input
                              type="number"
                              min="1"
                              value={newCost.quantity}
                              onChange={(e) => setNewCost({ ...newCost, quantity: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Notes (Optional)</Label>
                          <Textarea
                            placeholder="Additional notes..."
                            value={newCost.notes}
                            onChange={(e) => setNewCost({ ...newCost, notes: e.target.value })}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setAddCostDialogOpen(false)}>Cancel</Button>
                        <Button 
                          onClick={() => createCostMutation.mutate(newCost)}
                          disabled={createCostMutation.isPending || !newCost.description || !newCost.amount}
                        >
                          Add Cost
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {costs.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No costs added yet
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Description</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead className="text-right">Qty</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {costs.map((cost) => {
                          const amount = parseFloat(cost.amount?.toString() || "0");
                          const qty = cost.quantity || 1;
                          const total = amount * qty;
                          const categoryLabel = costCategories.find(c => c.value === cost.category)?.label || cost.category;
                          
                          return (
                            <TableRow key={cost.id}>
                              <TableCell>
                                <div>
                                  <span className="font-medium">{cost.description}</span>
                                  {cost.notes && (
                                    <p className="text-xs text-muted-foreground">{cost.notes}</p>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-muted-foreground">{categoryLabel}</TableCell>
                              <TableCell className="text-right">${amount.toFixed(2)}</TableCell>
                              <TableCell className="text-right">{qty}</TableCell>
                              <TableCell className="text-right font-medium">${total.toFixed(2)}</TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => deleteCostMutation.mutate(cost.id)}
                                  disabled={deleteCostMutation.isPending}
                                >
                                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="materials" className="mt-4">
              <MaterialsChecklist
                items={checklistItems}
                onAddItem={(item) => createChecklistItemMutation.mutate(item)}
                onUpdateStatus={(id, status) => updateChecklistItemMutation.mutate({ id, status })}
                onDeleteItem={(id) => deleteChecklistItemMutation.mutate(id)}
              />
            </TabsContent>

            <TabsContent value="attendees" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                  <CardTitle className="text-base">Training Attendees</CardTitle>
                  <div className="flex gap-2">
                    <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" data-testid="button-import-attendees">
                          <Upload className="h-4 w-4 mr-1" />
                          Import
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Import Attendees</DialogTitle>
                          <DialogDescription>
                            Paste data from Excel or CSV. Format: Name, Email, Position (one per line).
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="import-data">Paste Attendee Data</Label>
                            <Textarea
                              id="import-data"
                              data-testid="input-import-data"
                              placeholder="John Doe, john@example.com, Manager
Jane Smith, jane@example.com, Developer"
                              rows={8}
                              value={importData}
                              onChange={(e) => setImportData(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                              Each line should contain: Name, Email (optional), Position (optional). 
                              Separate fields with commas or tabs.
                            </p>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setImportDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleImportAttendees}
                            disabled={createAttendeesBulkMutation.isPending || !importData.trim()}
                          >
                            {createAttendeesBulkMutation.isPending ? "Importing..." : "Import Attendees"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <Dialog open={addAttendeeDialogOpen} onOpenChange={setAddAttendeeDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" data-testid="button-add-attendee">
                          <UserPlus className="h-4 w-4 mr-1" />
                          Add Attendee
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add Attendee</DialogTitle>
                          <DialogDescription>
                            Add a new attendee to this training engagement.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="attendee-name">Name *</Label>
                            <Input
                              id="attendee-name"
                              data-testid="input-attendee-name"
                              placeholder="Full name"
                              value={newAttendee.name}
                              onChange={(e) => setNewAttendee({ ...newAttendee, name: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="attendee-email">Email</Label>
                            <Input
                              id="attendee-email"
                              data-testid="input-attendee-email"
                              type="email"
                              placeholder="email@example.com"
                              value={newAttendee.email}
                              onChange={(e) => setNewAttendee({ ...newAttendee, email: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="attendee-position">Position</Label>
                            <Input
                              id="attendee-position"
                              data-testid="input-attendee-position"
                              placeholder="Job title or role"
                              value={newAttendee.position}
                              onChange={(e) => setNewAttendee({ ...newAttendee, position: e.target.value })}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setAddAttendeeDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleAddAttendee}
                            disabled={createAttendeeMutation.isPending || !newAttendee.name.trim()}
                          >
                            {createAttendeeMutation.isPending ? "Adding..." : "Add Attendee"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {attendees.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-sm text-muted-foreground">
                        No attendees registered yet. Add attendees individually or import from Excel/CSV.
                      </p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Position</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {attendees.map((attendee) => (
                          <TableRow key={attendee.id} data-testid={`row-attendee-${attendee.id}`}>
                            <TableCell className="font-medium">{attendee.name}</TableCell>
                            <TableCell>
                              {attendee.email ? (
                                <a 
                                  href={`mailto:${attendee.email}`} 
                                  className="text-primary hover:underline flex items-center gap-1"
                                >
                                  <Mail className="h-3 w-3" />
                                  {attendee.email}
                                </a>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell>{attendee.position || <span className="text-muted-foreground">-</span>}</TableCell>
                            <TableCell>
                              <Badge variant={attendee.status === "registered" ? "secondary" : "default"}>
                                {attendee.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteAttendeeMutation.mutate(attendee.id)}
                                disabled={deleteAttendeeMutation.isPending}
                                data-testid={`button-delete-attendee-${attendee.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="emails" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                  <CardTitle className="text-base">Email History</CardTitle>
                  {!engagement?.emailAlias && (
                    <Button 
                      size="sm" 
                      onClick={() => generateEmailAliasMutation.mutate()}
                      disabled={generateEmailAliasMutation.isPending}
                      data-testid="button-generate-email-alias-tab"
                    >
                      <Mail className="h-4 w-4 mr-1" />
                      {generateEmailAliasMutation.isPending ? "Generating..." : "Generate Email Address"}
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  {!engagement?.emailAlias ? (
                    <div className="text-center py-8">
                      <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-sm text-muted-foreground mb-4">
                        Generate an email address to start filing emails for this engagement.
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Forward any client emails to the generated address to automatically file them here.
                      </p>
                    </div>
                  ) : emails.length === 0 ? (
                    <div className="text-center py-8">
                      <Inbox className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-sm text-muted-foreground mb-2">
                        No emails filed yet
                      </p>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <p>Forward client emails to:</p>
                        <p className="font-mono bg-muted px-2 py-1 rounded inline-block">
                          {engagement.emailAlias}@{window.location.hostname.replace('www.', '')}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {emails.map((email) => (
                        <div 
                          key={email.id} 
                          className="p-4 border rounded-md hover-elevate cursor-pointer"
                          data-testid={`row-email-${email.id}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium truncate">
                                  {email.fromName || email.fromEmail}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDateTime(email.receivedAt)}
                                </span>
                              </div>
                              <p className="text-sm font-medium truncate mb-1">
                                {email.subject || "(No Subject)"}
                              </p>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {email.bodyText?.substring(0, 200) || "(No content)"}
                              </p>
                            </div>
                            <Badge variant="secondary" className="shrink-0">
                              {email.direction}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={addSessionDialogOpen} onOpenChange={setAddSessionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Training Session</DialogTitle>
            <DialogDescription>Schedule a new training session for this engagement.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="session-title">Session Title</Label>
              <Input
                id="session-title"
                data-testid="input-session-title"
                value={newSession.title}
                onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                placeholder={engagement?.title || "Training Session"}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="session-date">Date</Label>
              <Input
                id="session-date"
                data-testid="input-session-date"
                type="date"
                value={newSession.date}
                onChange={(e) => setNewSession({ ...newSession, date: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="session-start">Start Time</Label>
                <Input
                  id="session-start"
                  data-testid="input-session-start"
                  type="time"
                  value={newSession.startTime}
                  onChange={(e) => setNewSession({ ...newSession, startTime: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="session-end">End Time</Label>
                <Input
                  id="session-end"
                  data-testid="input-session-end"
                  type="time"
                  value={newSession.endTime}
                  onChange={(e) => setNewSession({ ...newSession, endTime: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="session-mode">Delivery Mode</Label>
              <Select value={newSession.mode} onValueChange={(v) => setNewSession({ ...newSession, mode: v })}>
                <SelectTrigger data-testid="select-session-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="virtual">Virtual</SelectItem>
                  <SelectItem value="in-person">In-Person</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="session-location">Location</Label>
              <Input
                id="session-location"
                data-testid="input-session-location"
                value={newSession.location}
                onChange={(e) => setNewSession({ ...newSession, location: e.target.value })}
                placeholder={newSession.mode === "virtual" ? "Zoom/Teams link" : "Physical address"}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddSessionDialogOpen(false)}>Cancel</Button>
            <Button
              data-testid="button-save-session"
              onClick={() => createSessionMutation.mutate(newSession)}
              disabled={!newSession.date || createSessionMutation.isPending}
            >
              {createSessionMutation.isPending ? "Adding..." : "Add Session"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editDatesDialogOpen} onOpenChange={setEditDatesDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Key Dates</DialogTitle>
            <DialogDescription>Update important milestone dates for this engagement.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date-scoping">Scoping Call</Label>
                <Input
                  id="date-scoping"
                  data-testid="input-scoping-date"
                  type="date"
                  value={editedDates.scopingCallDate}
                  onChange={(e) => setEditedDates({ ...editedDates, scopingCallDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-proposal">Proposal Due</Label>
                <Input
                  id="date-proposal"
                  data-testid="input-proposal-date"
                  type="date"
                  value={editedDates.proposalDueDate}
                  onChange={(e) => setEditedDates({ ...editedDates, proposalDueDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-sow">SOW Due</Label>
                <Input
                  id="date-sow"
                  data-testid="input-sow-date"
                  type="date"
                  value={editedDates.sowDueDate}
                  onChange={(e) => setEditedDates({ ...editedDates, sowDueDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-ros">Run of Show Due</Label>
                <Input
                  id="date-ros"
                  data-testid="input-ros-date"
                  type="date"
                  value={editedDates.runOfShowDueDate}
                  onChange={(e) => setEditedDates({ ...editedDates, runOfShowDueDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-curriculum">Curriculum Due</Label>
                <Input
                  id="date-curriculum"
                  data-testid="input-curriculum-date"
                  type="date"
                  value={editedDates.curriculumDueDate}
                  onChange={(e) => setEditedDates({ ...editedDates, curriculumDueDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-materials">Materials Due</Label>
                <Input
                  id="date-materials"
                  data-testid="input-materials-date"
                  type="date"
                  value={editedDates.materialsDueDate}
                  onChange={(e) => setEditedDates({ ...editedDates, materialsDueDate: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDatesDialogOpen(false)}>Cancel</Button>
            <Button
              data-testid="button-save-dates"
              onClick={() => {
                const updates: Partial<Engagement> = {};
                if (editedDates.scopingCallDate) updates.scopingCallDate = new Date(editedDates.scopingCallDate);
                if (editedDates.proposalDueDate) updates.proposalDueDate = new Date(editedDates.proposalDueDate);
                if (editedDates.sowDueDate) updates.sowDueDate = new Date(editedDates.sowDueDate);
                if (editedDates.materialsDueDate) updates.materialsDueDate = new Date(editedDates.materialsDueDate);
                if (editedDates.runOfShowDueDate) updates.runOfShowDueDate = new Date(editedDates.runOfShowDueDate);
                if (editedDates.curriculumDueDate) (updates as any).curriculumDueDate = new Date(editedDates.curriculumDueDate);
                updateEngagementMutation.mutate(updates, {
                  onSuccess: () => setEditDatesDialogOpen(false),
                });
              }}
              disabled={updateEngagementMutation.isPending}
            >
              {updateEngagementMutation.isPending ? "Saving..." : "Save Dates"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editEngagementDialogOpen} onOpenChange={setEditEngagementDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Engagement</DialogTitle>
            <DialogDescription>Update engagement details and requirements.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label htmlFor="eng-title">Title</Label>
              <Input
                id="eng-title"
                data-testid="input-eng-title"
                value={editedEngagement.title}
                onChange={(e) => setEditedEngagement({ ...editedEngagement, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="eng-mode">Delivery Mode</Label>
                <Select value={editedEngagement.deliveryMode} onValueChange={(v) => setEditedEngagement({ ...editedEngagement, deliveryMode: v })}>
                  <SelectTrigger data-testid="select-eng-mode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="virtual">Virtual</SelectItem>
                    <SelectItem value="in-person">In-Person</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="eng-duration">Duration</Label>
                <Input
                  id="eng-duration"
                  data-testid="input-eng-duration"
                  value={editedEngagement.duration}
                  onChange={(e) => setEditedEngagement({ ...editedEngagement, duration: e.target.value })}
                  placeholder="e.g., 2 days, 4 hours"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="eng-participants">Participant Count</Label>
              <Input
                id="eng-participants"
                data-testid="input-eng-participants"
                type="number"
                value={editedEngagement.participantCount}
                onChange={(e) => setEditedEngagement({ ...editedEngagement, participantCount: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="eng-objectives">Objectives</Label>
              <Textarea
                id="eng-objectives"
                data-testid="input-eng-objectives"
                value={editedEngagement.objectives}
                onChange={(e) => setEditedEngagement({ ...editedEngagement, objectives: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="eng-notes">Notes</Label>
              <Textarea
                id="eng-notes"
                data-testid="input-eng-notes"
                value={editedEngagement.notes}
                onChange={(e) => setEditedEngagement({ ...editedEngagement, notes: e.target.value })}
                rows={2}
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="eng-customized"
                data-testid="checkbox-eng-customized"
                checked={editedEngagement.isCustomized}
                onCheckedChange={(checked) => setEditedEngagement({ ...editedEngagement, isCustomized: !!checked })}
              />
              <Label htmlFor="eng-customized">Customized Training</Label>
            </div>
            {editedEngagement.isCustomized && (
              <div className="space-y-2">
                <Label htmlFor="eng-custom-notes">Customization Notes</Label>
                <Textarea
                  id="eng-custom-notes"
                  data-testid="input-eng-custom-notes"
                  value={editedEngagement.customizationNotes}
                  onChange={(e) => setEditedEngagement({ ...editedEngagement, customizationNotes: e.target.value })}
                  rows={2}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditEngagementDialogOpen(false)}>Cancel</Button>
            <Button
              data-testid="button-save-engagement"
              onClick={() => {
                const updates: Partial<Engagement> = {
                  title: editedEngagement.title,
                  deliveryMode: editedEngagement.deliveryMode,
                  duration: editedEngagement.duration,
                  participantCount: editedEngagement.participantCount ? parseInt(editedEngagement.participantCount) : undefined,
                  objectives: editedEngagement.objectives,
                  notes: editedEngagement.notes,
                  isCustomized: editedEngagement.isCustomized,
                  customizationNotes: editedEngagement.customizationNotes,
                };
                updateEngagementMutation.mutate(updates, {
                  onSuccess: () => setEditEngagementDialogOpen(false),
                });
              }}
              disabled={updateEngagementMutation.isPending}
            >
              {updateEngagementMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
