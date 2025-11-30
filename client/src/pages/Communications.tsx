import { useState } from "react";
import { CommunicationTimeline } from "@/components/CommunicationTimeline";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockCommunications = [
  {
    id: "COMM-001",
    type: "email" as const,
    sender: { name: "John Smith", email: "john@acme.com", initials: "JS" },
    recipients: ["sarah@traininghub.com"],
    subject: "Re: AI Workshop Scheduling",
    body: "Hi Sarah, I wanted to follow up on our earlier discussion about the AI Workshop. We've finalized the participant list and would like to confirm December 15th as the delivery date. Please let me know if there are any materials we should prepare in advance. The team is very excited about this training opportunity.",
    timestamp: "Today, 10:30 AM",
    attachments: [{ name: "participants.xlsx", size: "24 KB" }],
    tags: ["Client Decision"],
  },
  {
    id: "COMM-002",
    type: "call" as const,
    sender: { name: "Sarah Chen", initials: "SC" },
    subject: "Scoping Call Notes",
    body: "Discussed training objectives with client. Key requirements: focus on practical AI applications, include hands-on exercises, 4-hour duration. Client prefers morning sessions. Budget approved for 24 participants.",
    timestamp: "Yesterday, 2:15 PM",
    tags: ["Scoping Call"],
  },
  {
    id: "COMM-003",
    type: "note" as const,
    sender: { name: "Maria Garcia", initials: "MG" },
    body: "Updated curriculum outline based on client feedback. Added section on generative AI tools per their request. Waiting for final approval from sponsor before proceeding to materials development.",
    timestamp: "Nov 28, 2024",
  },
  {
    id: "COMM-004",
    type: "email" as const,
    sender: { name: "Sarah Chen", initials: "SC" },
    recipients: ["john@acme.com"],
    subject: "Proposal: AI Fundamentals Workshop",
    body: "Dear John, Please find attached our proposal for the AI Fundamentals Workshop. The proposal includes the learning objectives, agenda, pricing, and terms. Let me know if you have any questions.",
    timestamp: "Nov 25, 2024",
    attachments: [{ name: "Proposal_AI_Workshop.pdf", size: "256 KB" }],
  },
  {
    id: "COMM-005",
    type: "call" as const,
    sender: { name: "John Smith", initials: "JS" },
    subject: "Coordination Call - Logistics Review",
    body: "Reviewed logistics with client. Virtual session confirmed. Client will provide Zoom link. 24 participants expected. Materials to be sent digitally 1 week before.",
    timestamp: "Nov 22, 2024",
    tags: ["Coordination Call"],
  },
];

export default function Communications() {
  const { toast } = useToast();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newComm, setNewComm] = useState({
    type: "note",
    subject: "",
    body: "",
    recipients: "",
  });

  const handleAddCommunication = () => {
    console.log("Add communication:", newComm);
    toast({
      title: "Communication Added",
      description: "Email communication successfully recorded in engagement history.",
    });
    setAddDialogOpen(false);
    setNewComm({ type: "note", subject: "", body: "", recipients: "" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Communications</h1>
        <p className="text-sm text-muted-foreground">
          Track and manage client communications
        </p>
      </div>

      <CommunicationTimeline
        communications={mockCommunications}
        onAddCommunication={() => setAddDialogOpen(true)}
      />

      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Communication</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="comm-type">Type</Label>
              <Select
                value={newComm.type}
                onValueChange={(value) =>
                  setNewComm({ ...newComm, type: value })
                }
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
                  onChange={(e) =>
                    setNewComm({ ...newComm, recipients: e.target.value })
                  }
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
                onChange={(e) =>
                  setNewComm({ ...newComm, subject: e.target.value })
                }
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
                onChange={(e) =>
                  setNewComm({ ...newComm, body: e.target.value })
                }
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
