import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

interface TrainingRequestFormProps {
  onSubmit?: (data: TrainingRequestData) => void;
  onCancel?: () => void;
}

interface TrainingRequestData {
  title: string;
  client: string;
  contactName: string;
  contactEmail: string;
  deliveryMode: string;
  preferredStartDate: string;
  preferredEndDate: string;
  duration: string;
  participantCount: string;
  objectives: string;
  notes: string;
}

export function TrainingRequestForm({ onSubmit, onCancel }: TrainingRequestFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState<TrainingRequestData>({
    title: "",
    client: "",
    contactName: "",
    contactEmail: "",
    deliveryMode: "",
    preferredStartDate: "",
    preferredEndDate: "",
    duration: "",
    participantCount: "",
    objectives: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.client || !formData.deliveryMode) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    onSubmit?.(formData);
    toast({
      title: "Request Created",
      description: "Training request has been submitted successfully.",
    });
  };

  const updateField = (field: keyof TrainingRequestData, value: string) => {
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
              <Input
                id="client"
                placeholder="e.g., Acme Corporation"
                value={formData.client}
                onChange={(e) => updateField("client", e.target.value)}
                data-testid="input-request-client"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactName">Contact Name</Label>
              <Input
                id="contactName"
                placeholder="Primary contact person"
                value={formData.contactName}
                onChange={(e) => updateField("contactName", e.target.value)}
                data-testid="input-contact-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactEmail">Contact Email</Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="contact@example.com"
                value={formData.contactEmail}
                onChange={(e) => updateField("contactEmail", e.target.value)}
                data-testid="input-contact-email"
              />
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

          <div className="flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" data-testid="button-submit-request">
              Create Request
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
