import { Badge } from "@/components/ui/badge";

type StatusType =
  | "inquiry"
  | "processing"
  | "tentative"
  | "scheduled"
  | "confirmed"
  | "completed"
  | "pending"
  | "signed"
  | "draft"
  | "sent"
  | "paid"
  | "overdue"
  | "cancelled"
  | "in_progress"
  | "open"
  | "closed"
  | "archived";

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
  testId?: string;
}

const statusConfig: Record<StatusType, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  inquiry: { label: "Inquiry", variant: "secondary" },
  processing: { label: "Processing", variant: "secondary" },
  tentative: { label: "Tentative", variant: "secondary" },
  scheduled: { label: "Scheduled", variant: "default" },
  confirmed: { label: "Confirmed", variant: "default" },
  completed: { label: "Completed", variant: "outline" },
  pending: { label: "Pending", variant: "secondary" },
  signed: { label: "Signed", variant: "default" },
  draft: { label: "Draft", variant: "secondary" },
  sent: { label: "Sent", variant: "outline" },
  paid: { label: "Paid", variant: "default" },
  overdue: { label: "Overdue", variant: "destructive" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  in_progress: { label: "In Progress", variant: "default" },
  open: { label: "Open", variant: "secondary" },
  closed: { label: "Closed", variant: "outline" },
  archived: { label: "Archived", variant: "outline" },
};

export function StatusBadge({ status, className, testId }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, variant: "secondary" as const };
  
  return (
    <Badge 
      variant={config.variant} 
      className={className}
      data-testid={testId}
    >
      {config.label}
    </Badge>
  );
}
