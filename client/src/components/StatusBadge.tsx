import { Badge } from "@/components/ui/badge";

type StatusType =
  | "tentative"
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
  | "closed";

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
  testId?: string;
}

const statusConfig: Record<StatusType, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  tentative: { label: "Tentative", variant: "secondary" },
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
};

export function StatusBadge({ status, className, testId }: StatusBadgeProps) {
  const config = statusConfig[status];
  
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
