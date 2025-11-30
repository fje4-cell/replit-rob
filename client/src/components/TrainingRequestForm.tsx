import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Client, InsertEngagement } from "@shared/schema";

interface TrainingRequestFormProps {
  onSubmit?: (data: TrainingRequestData) => void;
  onCancel?: () => void;
}

interface TrainingRequestData {
  title: string;
  clientId: string;
  deliveryMode: string;
  status: string;
  preferredStartDate: string;
  preferredEndDate: string;
  duration: string;
  participantCount: string;
  objectives: string;
  notes: string;
  isCustomized: boolean;
  customizationNotes: string;
}

const statusOptions = [
  { value: "inquiry", label: "Inquiry", description: "From time of request to scoping call" },
  { value: "processing", label: "Processing", description: "Proposal, SOW, Draft run of show" },
  { value: "tentative", label: "Tentative", description: "Dates held for the engagement" },
  { value: "scheduled", label: "Scheduled", description: "Confirmed date on calendar" },
];

export function TrainingRequestForm({ onSubmit, onCancel }: TrainingRequestFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState<TrainingRequestData>({
    title: "",
    clientId: "",
    deliveryMode: "",
    status: "inquiry",
    preferredStartDate: "",
    preferredEndDate: "",
    duration: "",
    participantCount: "",
    objectives: "",
    notes: "",
    isCustomized: false,
    customizationNotes: "",
  });

  const { data: clients = [], isLoading: clientsLoading } = useQuery<Client[]>({
    queryKey: ['/api/clients'],
  });

  const activeClients = clients.filter(c => c.status === 'active');

  const createEngagementMutation = useMutation({
    mutationFn: async (data: Partial<InsertEngagement>) => {
      const res = await apiRequest('POST', '/api/engagements', data);
      return res.json();
    },
    onSuccess: (engagement) => {
      queryClient.invalidateQueries({ queryKey: ['/api/engagements'] });
      toast({
        title: "Request Created",
        description: `Training request ${engagement.requestNumber} has been created successfully.`,
      });
      onSubmit?.(formData);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create training request. Please try again.",
        variant: "destructive",
      });
      console.error("Create engagement error:", error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.clientId || !formData.deliveryMode) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const engagementData: Partial<InsertEngagement> = {
      title: formData.title,
      clientId: formData.clientId,
      deliveryMode: formData.deliveryMode,
      status: formData.status,
      preferredStartDate: formData.preferredStartDate ? new Date(formData.preferredStartDate) : undefined,
      preferredEndDate: formData.preferredEndDate ? new Date(formData.preferredEndDate) : undefined,
      duration: formData.duration,
      participantCount: formData.participantCount ? parseInt(formData.participantCount) : undefined,
      objectives: formData.objectives,
      notes: formData.notes,
      isCustomized: formData.isCustomized,
      customizationNotes: formData.customizationNotes,
    };

    createEngagementMutation.mutate(engagementData);
  };

  const updateField = (field: keyof TrainingRequestData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">New Training Request</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title">
                Training Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                placeholder="e.g., AI Fundamentals Workshop"
                value={formData.title}
                onChange={(e) => updateField("title", e.target.value)}
                data-testid="input-request-title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client">
                Client / Organization <span className="text-destructive">*</span>
              </Label>
              {clientsLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select
                  value={formData.clientId}
                  onValueChange={(value) => updateField("clientId", value)}
                >
                  <SelectTrigger data-testid="select-client">
                    <SelectValue placeholder="Select a client" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeClients.length === 0 ? (
                      <div className="py-2 px-3 text-sm text-muted-foreground">No active clients</div>
                    ) : (
                      activeClients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">
                Status
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value) => updateField("status", value)}
              >
                <SelectTrigger data-testid="select-status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div className="flex flex-col">
                        <span>{opt.label}</span>
                        <span className="text-xs text-muted-foreground">{opt.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="deliveryMode">
                Delivery Mode <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.deliveryMode}
                onValueChange={(value) => updateField("deliveryMode", value)}
              >
                <SelectTrigger data-testid="select-delivery-mode">
                  <SelectValue placeholder="Select delivery mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="virtual">Virtual</SelectItem>
                  <SelectItem value="onsite">On-site</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Select
                value={formData.duration}
                onValueChange={(value) => updateField("duration", value)}
              >
                <SelectTrigger data-testid="select-duration">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="half-day">Half Day (4 hours)</SelectItem>
                  <SelectItem value="full-day">Full Day (8 hours)</SelectItem>
                  <SelectItem value="two-days">2 Days</SelectItem>
                  <SelectItem value="three-days">3 Days</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="participantCount">Expected Participants</Label>
              <Input
                id="participantCount"
                type="number"
                placeholder="e.g., 24"
                value={formData.participantCount}
                onChange={(e) => updateField("participantCount", e.target.value)}
                data-testid="input-participant-count"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="preferredStartDate">Preferred Start Date</Label>
              <Input
                id="preferredStartDate"
                type="date"
                value={formData.preferredStartDate}
                onChange={(e) => updateField("preferredStartDate", e.target.value)}
                data-testid="input-start-date"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="preferredEndDate">Preferred End Date</Label>
              <Input
                id="preferredEndDate"
                type="date"
                value={formData.preferredEndDate}
                onChange={(e) => updateField("preferredEndDate", e.target.value)}
                data-testid="input-end-date"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="objectives">Training Objectives</Label>
            <Textarea
              id="objectives"
              placeholder="Describe the key learning objectives and outcomes..."
              rows={3}
              value={formData.objectives}
              onChange={(e) => updateField("objectives", e.target.value)}
              data-testid="input-objectives"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any additional requirements or context..."
              rows={2}
              value={formData.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              data-testid="input-notes"
            />
          </div>

          <div className="border rounded-md p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Content Customization</Label>
                <p className="text-sm text-muted-foreground">
                  Does this training require customized content?
                </p>
              </div>
              <Switch
                checked={formData.isCustomized}
                onCheckedChange={(checked) => updateField("isCustomized", checked)}
                data-testid="switch-customization"
              />
            </div>
            
            {formData.isCustomized && (
              <div className="space-y-2">
                <Label htmlFor="customizationNotes">Customization Details</Label>
                <Textarea
                  id="customizationNotes"
                  placeholder="Describe the customization requirements..."
                  rows={3}
                  value={formData.customizationNotes}
                  onChange={(e) => updateField("customizationNotes", e.target.value)}
                  data-testid="input-customization-notes"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createEngagementMutation.isPending}
              data-testid="button-submit-request"
            >
              {createEngagementMutation.isPending ? "Creating..." : "Create Request"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
