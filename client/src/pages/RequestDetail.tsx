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
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { MaterialsChecklist } from "@/components/MaterialsChecklist";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Engagement, Client, User, Communication, EngagementCost, EngagementDocument } from "@shared/schema";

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

function formatDate(date: Date | string | null | undefined): string {
  if (!date) return 'TBD';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function RequestDetail() {
  const { toast } = useToast();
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

  const updateEngagementMutation = useMutation({
    mutationFn: async (data: Partial<Engagement>) => {
      return apiRequest('PUT', `/api/engagements/${requestId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements', requestId] });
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
        <Button variant="outline" data-testid="button-edit-engagement">
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </Button>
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
                <p className="text-sm text-muted-foreground">Start Date</p>
                <div className="flex items-center gap-1 mt-1">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{formatDate(engagement.preferredStartDate)}</span>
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
              <Button variant="outline" size="sm" data-testid="button-edit-dates">
                <Edit className="h-4 w-4 mr-1" />
                Edit Dates
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Scoping Call", date: engagement.scopingCallDate },
                  { label: "Proposal Due", date: engagement.proposalDueDate },
                  { label: "SOW Due", date: engagement.sowDueDate },
                  { label: "Outline Due", date: engagement.outlineDueDate },
                  { label: "Materials Due", date: engagement.materialsDueDate },
                  { label: "Run of Show Due", date: engagement.runOfShowDueDate },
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
                  <Button size="sm" data-testid="button-add-session">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Session
                  </Button>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No sessions scheduled yet
                  </p>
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
            </TabsContent>

            <TabsContent value="materials" className="mt-4">
              <MaterialsChecklist
                items={[]}
                onAddItem={(item) => console.log("Add item:", item)}
                onUpdateStatus={(id, status) => console.log("Update:", id, status)}
                onDeleteItem={(id) => console.log("Delete:", id)}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
