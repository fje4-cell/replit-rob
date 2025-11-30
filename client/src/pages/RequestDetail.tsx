import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { MaterialsChecklist } from "@/components/MaterialsChecklist";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockEngagement = {
  id: "TR-2024-042",
  title: "AI Fundamentals for Product Teams",
  client: {
    id: "client-001",
    name: "Acme Corporation",
    contactName: "John Smith",
    contactEmail: "john.smith@acme.com",
  },
  status: "confirmed",
  deliveryMode: "Virtual",
  preferredStartDate: "Dec 15, 2024",
  preferredEndDate: "Dec 15, 2024",
  duration: "Half Day (4 hours)",
  participantCount: 24,
  objectives: "Provide foundational AI knowledge for product teams to better evaluate and integrate AI capabilities into their products.",
  notes: "Client prefers morning sessions. Focus on practical applications.",
  manager: { name: "Sarah Chen", initials: "SC" },
  trainer: { name: "John Smith", initials: "JS" },
  stage: "Curriculum Dev",
  proposalDueDate: "Nov 20, 2024",
  sowDueDate: "Nov 25, 2024",
  outlineDueDate: "Dec 1, 2024",
  materialsDueDate: "Dec 10, 2024",
  createdAt: "Nov 15, 2024",
};

const mockDocuments = [
  {
    id: "DOC-001",
    type: "proposal",
    title: "AI Workshop Proposal.pdf",
    status: "final",
    version: "Current",
    updatedAt: "Nov 28, 2024",
  },
  {
    id: "DOC-002",
    type: "sow",
    title: "Statement of Work.docx",
    status: "signed",
    version: "v2.0",
    updatedAt: "Nov 25, 2024",
  },
  {
    id: "DOC-003",
    type: "run_of_show",
    title: "Workshop Agenda.pdf",
    status: "draft",
    version: "v1.1",
    updatedAt: "Nov 30, 2024",
  },
  {
    id: "DOC-004",
    type: "courseware",
    title: "AI Fundamentals Slides.pptx",
    status: "draft",
    version: "v1.0",
    updatedAt: "Nov 29, 2024",
  },
];

const mockScheduledEvents = [
  {
    id: "EVT-001",
    title: "AI Fundamentals Workshop - Day 1",
    date: "Dec 15, 2024",
    startTime: "9:00 AM",
    endTime: "1:00 PM",
    mode: "Virtual",
    status: "confirmed",
    instructor: "John Smith",
  },
];

const mockMaterialsItems = [
  {
    id: "ITEM-001",
    name: "Participant Guides",
    category: "materials" as const,
    status: "shipped" as const,
    comments: "FedEx tracking #1234567890",
    lastUpdated: "Nov 30",
    updatedBy: "Sarah",
  },
  {
    id: "ITEM-002",
    name: "Trainer Kit",
    category: "materials" as const,
    status: "ordered" as const,
    lastUpdated: "Nov 29",
    updatedBy: "Maria",
  },
  {
    id: "ITEM-003",
    name: "Zoom Link Test",
    category: "logistics" as const,
    status: "not_started" as const,
    lastUpdated: "Nov 25",
    updatedBy: "Sarah",
  },
];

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

export default function RequestDetail() {
  const { toast } = useToast();
  const [, params] = useRoute("/requests/:id");
  const requestId = params?.id;
  const [addDocDialogOpen, setAddDocDialogOpen] = useState(false);
  const [newDoc, setNewDoc] = useState({ type: "proposal", title: "", url: "", status: "draft" });

  const handleAddDocument = () => {
    console.log("Add document:", newDoc);
    toast({
      title: "Document Added",
      description: "Document has been added to this engagement.",
    });
    setAddDocDialogOpen(false);
    setNewDoc({ type: "proposal", title: "", url: "", status: "draft" });
  };

  const getDueDateStatus = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { status: "overdue", icon: AlertCircle, color: "text-red-500" };
    if (diffDays <= 3) return { status: "due soon", icon: Clock, color: "text-yellow-500" };
    return { status: "on track", icon: CheckCircle2, color: "text-green-500" };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/requests">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm text-muted-foreground">{requestId}</span>
            <StatusBadge status={mockEngagement.status as any} />
            <Badge variant="outline">{mockEngagement.stage}</Badge>
          </div>
          <h1 className="text-2xl font-semibold mt-1">{mockEngagement.title}</h1>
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
              <Link href={`/clients/${mockEngagement.client.id}`}>
                <div className="flex items-center gap-2 mt-1 hover:underline cursor-pointer">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{mockEngagement.client.name}</span>
                </div>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Delivery Mode</p>
                <div className="flex items-center gap-1 mt-1">
                  {mockEngagement.deliveryMode === "Virtual" ? (
                    <Video className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span>{mockEngagement.deliveryMode}</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Participants</p>
                <div className="flex items-center gap-1 mt-1">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{mockEngagement.participantCount}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Start Date</p>
                <div className="flex items-center gap-1 mt-1">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{mockEngagement.preferredStartDate}</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <div className="flex items-center gap-1 mt-1">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{mockEngagement.duration}</span>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Manager</p>
              <div className="flex items-center gap-2 mt-1">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {mockEngagement.manager.initials}
                  </AvatarFallback>
                </Avatar>
                <span>{mockEngagement.manager.name}</span>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Trainer</p>
              <div className="flex items-center gap-2 mt-1">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {mockEngagement.trainer.initials}
                  </AvatarFallback>
                </Avatar>
                <span>{mockEngagement.trainer.name}</span>
              </div>
            </div>

            {mockEngagement.objectives && (
              <div>
                <p className="text-sm text-muted-foreground">Objectives</p>
                <p className="text-sm mt-1">{mockEngagement.objectives}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Key Dates & Deliverables</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Proposal Due", date: mockEngagement.proposalDueDate },
                  { label: "SOW Due", date: mockEngagement.sowDueDate },
                  { label: "Outline Due", date: mockEngagement.outlineDueDate },
                  { label: "Materials Due", date: mockEngagement.materialsDueDate },
                ].map((item) => {
                  const dateStatus = getDueDateStatus(item.date);
                  const StatusIcon = dateStatus.icon;
                  return (
                    <div key={item.label} className="p-3 border rounded-md">
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="font-medium mt-1">{item.date}</p>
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
              </TabsTrigger>
              <TabsTrigger value="schedule" data-testid="tab-schedule">
                <Calendar className="h-4 w-4 mr-2" />
                Schedule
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
                        <Button onClick={handleAddDocument}>Add Document</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Document</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Version</TableHead>
                        <TableHead>Updated</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockDocuments.map((doc) => {
                        const status = statusLabels[doc.status];
                        return (
                          <TableRow key={doc.id}>
                            <TableCell className="font-medium">{doc.title}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {documentTypeLabels[doc.type]}
                            </TableCell>
                            <TableCell>
                              <Badge variant={status.variant}>{status.label}</Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {doc.version}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {doc.updatedAt}
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem>
                                    <Eye className="h-4 w-4 mr-2" />
                                    View
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Download className="h-4 w-4 mr-2" />
                                    Download
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    Open Link
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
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
                  {mockScheduledEvents.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No sessions scheduled yet
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Session</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Time</TableHead>
                          <TableHead>Mode</TableHead>
                          <TableHead>Instructor</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockScheduledEvents.map((event) => (
                          <TableRow key={event.id}>
                            <TableCell className="font-medium">{event.title}</TableCell>
                            <TableCell>{event.date}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {event.startTime} - {event.endTime}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {event.mode === "Virtual" ? (
                                  <Video className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                  <MapPin className="h-4 w-4 text-muted-foreground" />
                                )}
                                <span>{event.mode}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {event.instructor}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={event.status as any} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="materials" className="mt-4">
              <MaterialsChecklist
                items={mockMaterialsItems}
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
