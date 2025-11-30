import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Building2,
  Search,
  Plus,
  Mail,
  Phone,
  FileText,
  ChevronDown,
  ChevronUp,
  Paperclip,
  MessageSquare,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockClients = [
  {
    id: "client-001",
    name: "Acme Corporation",
    engagements: [
      {
        id: "TR-2024-042",
        title: "AI Fundamentals Workshop",
        communications: [
          {
            id: "COMM-001",
            type: "email",
            sender: { name: "John Smith", initials: "JS" },
            recipients: ["sarah@traininghub.com"],
            subject: "Re: AI Workshop Scheduling",
            body: "Hi Sarah, I wanted to follow up on our earlier discussion about the AI Workshop. We've finalized the participant list and would like to confirm December 15th as the delivery date.",
            timestamp: "Today, 10:30 AM",
            attachments: [{ name: "participants.xlsx", size: "24 KB" }],
            tags: ["Client Decision"],
          },
          {
            id: "COMM-002",
            type: "call",
            sender: { name: "Sarah Chen", initials: "SC" },
            subject: "Scoping Call Notes",
            body: "Discussed training objectives with client. Key requirements: focus on practical AI applications, include hands-on exercises, 4-hour duration.",
            timestamp: "Yesterday, 2:15 PM",
            tags: ["Scoping Call"],
          },
        ],
      },
      {
        id: "TR-2024-035",
        title: "Product Strategy Workshop",
        communications: [
          {
            id: "COMM-003",
            type: "email",
            sender: { name: "Sarah Chen", initials: "SC" },
            recipients: ["john@acme.com"],
            subject: "Follow-up: Product Strategy Workshop",
            body: "Thank you for your feedback on the workshop. We're glad the team found it valuable.",
            timestamp: "Nov 15, 2024",
          },
        ],
      },
    ],
    generalCommunications: [
      {
        id: "COMM-004",
        type: "email",
        sender: { name: "John Smith", initials: "JS" },
        recipients: ["info@traininghub.com"],
        subject: "Training Programs Inquiry",
        body: "We're interested in exploring additional training options for our product team in Q1 2025.",
        timestamp: "Nov 10, 2024",
        tags: ["Inquiry"],
      },
    ],
  },
  {
    id: "client-002",
    name: "TechStart Inc",
    engagements: [
      {
        id: "TR-2024-041",
        title: "Product Strategy Masterclass",
        communications: [
          {
            id: "COMM-005",
            type: "email",
            sender: { name: "Sarah Johnson", initials: "SJ" },
            recipients: ["sarah@traininghub.com"],
            subject: "Venue Confirmation",
            body: "We've confirmed the conference room for the on-site training on December 18th.",
            timestamp: "Nov 28, 2024",
          },
        ],
      },
    ],
    generalCommunications: [],
  },
  {
    id: "client-003",
    name: "Global Solutions",
    engagements: [
      {
        id: "TR-2024-040",
        title: "Leadership Skills Workshop",
        communications: [
          {
            id: "COMM-006",
            type: "call",
            sender: { name: "Maria Garcia", initials: "MG" },
            subject: "Initial Discovery Call",
            body: "Discussed leadership training needs. Client wants focus on communication and delegation skills.",
            timestamp: "Nov 25, 2024",
            tags: ["Discovery Call"],
          },
        ],
      },
    ],
    generalCommunications: [],
  },
];

interface Communication {
  id: string;
  type: string;
  sender: { name: string; initials: string };
  recipients?: string[];
  subject?: string;
  body: string;
  timestamp: string;
  attachments?: { name: string; size: string }[];
  tags?: string[];
}

function CommunicationItem({ comm }: { comm: Communication }) {
  const [expanded, setExpanded] = useState(false);

  const getIcon = (type: string) => {
    switch (type) {
      case "email":
        return <Mail className="h-4 w-4" />;
      case "call":
        return <Phone className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="border rounded-md p-4 hover-elevate" data-testid={`comm-${comm.id}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{comm.sender.initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm">{comm.sender.name}</span>
              <Badge variant="secondary" className="text-xs">
                {getIcon(comm.type)}
                <span className="ml-1 capitalize">{comm.type}</span>
              </Badge>
              {comm.tags?.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
            {comm.subject && <p className="text-sm font-medium mt-1">{comm.subject}</p>}
            {comm.recipients && (
              <p className="text-xs text-muted-foreground">
                To: {comm.recipients.join(", ")}
              </p>
            )}
          </div>
        </div>
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {comm.timestamp}
        </span>
      </div>

      <div className="mt-3">
        <p className={`text-sm text-muted-foreground ${!expanded ? "line-clamp-2" : ""}`}>
          {comm.body}
        </p>
        {comm.body.length > 150 && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 h-auto p-0 text-xs"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3 w-3 mr-1" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="h-3 w-3 mr-1" />
                Show more
              </>
            )}
          </Button>
        )}
      </div>

      {comm.attachments && comm.attachments.length > 0 && (
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
          {comm.attachments.map((att, idx) => (
            <Button key={idx} variant="outline" size="sm" className="h-7 text-xs">
              {att.name} ({att.size})
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Communications() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newComm, setNewComm] = useState({
    type: "note",
    subject: "",
    body: "",
    recipients: "",
    clientId: "",
    engagementId: "",
    isGeneral: false,
  });

  const filteredClients = mockClients.filter((client) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (client.name.toLowerCase().includes(query)) return true;
      for (const eng of client.engagements) {
        if (eng.title.toLowerCase().includes(query)) return true;
        for (const comm of eng.communications) {
          if (
            comm.subject?.toLowerCase().includes(query) ||
            comm.body.toLowerCase().includes(query)
          ) {
            return true;
          }
        }
      }
      return false;
    }
    return true;
  });

  const handleAddCommunication = () => {
    console.log("Add communication:", newComm);
    toast({
      title: "Communication Added",
      description: "Communication has been recorded successfully.",
    });
    setAddDialogOpen(false);
    setNewComm({
      type: "note",
      subject: "",
      body: "",
      recipients: "",
      clientId: "",
      engagementId: "",
      isGeneral: false,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Communications</h1>
          <p className="text-sm text-muted-foreground">
            Track and manage client communications by engagement
          </p>
        </div>
        <Button onClick={() => setAddDialogOpen(true)} data-testid="button-add-communication">
          <Plus className="h-4 w-4 mr-2" />
          Add Communication
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search communications..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-communications"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredClients.map((client) => (
          <Card key={client.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-lg">{client.name}</CardTitle>
                <Badge variant="secondary">
                  {client.engagements.reduce(
                    (sum, e) => sum + e.communications.length,
                    0
                  ) + client.generalCommunications.length}{" "}
                  communications
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={client.engagements[0]?.id || "general"}>
                <TabsList className="flex-wrap h-auto gap-1">
                  {client.engagements.map((eng) => (
                    <TabsTrigger key={eng.id} value={eng.id} className="text-sm">
                      {eng.title}
                      <Badge variant="outline" className="ml-2 text-xs">
                        {eng.communications.length}
                      </Badge>
                    </TabsTrigger>
                  ))}
                  <TabsTrigger value="general" className="text-sm">
                    General
                    <Badge variant="outline" className="ml-2 text-xs">
                      {client.generalCommunications.length}
                    </Badge>
                  </TabsTrigger>
                </TabsList>

                {client.engagements.map((eng) => (
                  <TabsContent key={eng.id} value={eng.id} className="mt-4">
                    {eng.communications.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No communications for this engagement
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {eng.communications.map((comm) => (
                          <CommunicationItem key={comm.id} comm={comm} />
                        ))}
                      </div>
                    )}
                  </TabsContent>
                ))}

                <TabsContent value="general" className="mt-4">
                  {client.generalCommunications.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No general communications for this client
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {client.generalCommunications.map((comm) => (
                        <CommunicationItem key={comm.id} comm={comm} />
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Communication</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="comm-client">Client</Label>
                <Select
                  value={newComm.clientId}
                  onValueChange={(value) =>
                    setNewComm({ ...newComm, clientId: value, engagementId: "" })
                  }
                >
                  <SelectTrigger data-testid="select-comm-client">
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockClients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="comm-engagement">Engagement</Label>
                <Select
                  value={newComm.engagementId}
                  onValueChange={(value) =>
                    setNewComm({
                      ...newComm,
                      engagementId: value,
                      isGeneral: value === "general",
                    })
                  }
                  disabled={!newComm.clientId}
                >
                  <SelectTrigger data-testid="select-comm-engagement">
                    <SelectValue placeholder="Select engagement" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General (No specific engagement)</SelectItem>
                    {newComm.clientId &&
                      mockClients
                        .find((c) => c.id === newComm.clientId)
                        ?.engagements.map((eng) => (
                          <SelectItem key={eng.id} value={eng.id}>
                            {eng.title}
                          </SelectItem>
                        ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comm-type">Type</Label>
              <Select
                value={newComm.type}
                onValueChange={(value) => setNewComm({ ...newComm, type: value })}
              >
                <SelectTrigger data-testid="select-comm-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="call">Call Notes</SelectItem>
                  <SelectItem value="note">Note</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {newComm.type === "email" && (
              <div className="space-y-2">
                <Label htmlFor="comm-recipients">Recipients</Label>
                <Input
                  id="comm-recipients"
                  placeholder="email@example.com"
                  value={newComm.recipients}
                  onChange={(e) => setNewComm({ ...newComm, recipients: e.target.value })}
                  data-testid="input-comm-recipients"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="comm-subject">Subject</Label>
              <Input
                id="comm-subject"
                placeholder="Enter subject"
                value={newComm.subject}
                onChange={(e) => setNewComm({ ...newComm, subject: e.target.value })}
                data-testid="input-comm-subject"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="comm-body">Content</Label>
              <Textarea
                id="comm-body"
                placeholder="Enter message content or notes..."
                rows={4}
                value={newComm.body}
                onChange={(e) => setNewComm({ ...newComm, body: e.target.value })}
                data-testid="input-comm-body"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCommunication} data-testid="button-save-comm">
              Save Communication
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
