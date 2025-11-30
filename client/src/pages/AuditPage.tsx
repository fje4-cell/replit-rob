import { AuditLog } from "@/components/AuditLog";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockAuditEntries = [
  {
    id: "AUDIT-001",
    timestamp: "2024-11-30 10:45:23",
    subject: { id: "USR-001", name: "Sarah Chen", role: "Training Manager" },
    action: "login" as const,
    object: { type: "Session" },
    outcome: "success" as const,
    ipAddress: "192.168.1.100",
  },
  {
    id: "AUDIT-002",
    timestamp: "2024-11-30 10:47:15",
    subject: { id: "USR-001", name: "Sarah Chen", role: "Training Manager" },
    action: "update" as const,
    object: {
      type: "Training Request",
      id: "TR-042",
      name: "AI Workshop - Acme Corp",
    },
    outcome: "success" as const,
    ipAddress: "192.168.1.100",
  },
  {
    id: "AUDIT-003",
    timestamp: "2024-11-30 10:50:02",
    subject: { id: "USR-002", name: "John Smith", role: "Trainer" },
    action: "view" as const,
    object: { type: "Document", id: "DOC-015", name: "SOW - TechStart.pdf" },
    outcome: "denied" as const,
    ipAddress: "192.168.1.105",
    details: "Insufficient permissions for confidential document",
  },
  {
    id: "AUDIT-004",
    timestamp: "2024-11-30 11:02:44",
    subject: { id: "USR-003", name: "Admin User", role: "Administrator" },
    action: "export" as const,
    object: { type: "Audit Log" },
    outcome: "success" as const,
    ipAddress: "192.168.1.50",
  },
  {
    id: "AUDIT-005",
    timestamp: "2024-11-30 11:15:30",
    subject: { id: "USR-001", name: "Sarah Chen", role: "Training Manager" },
    action: "create" as const,
    object: { type: "Invoice", id: "INV-044", name: "Global Solutions" },
    outcome: "success" as const,
    ipAddress: "192.168.1.100",
  },
  {
    id: "AUDIT-006",
    timestamp: "2024-11-30 11:20:18",
    subject: { id: "USR-002", name: "John Smith", role: "Trainer" },
    action: "upload" as const,
    object: { type: "Courseware", name: "Slides_v2.pptx" },
    outcome: "success" as const,
    ipAddress: "192.168.1.105",
  },
  {
    id: "AUDIT-007",
    timestamp: "2024-11-30 11:25:00",
    subject: { id: "USR-004", name: "Unknown User", role: "Guest" },
    action: "login" as const,
    object: { type: "Session" },
    outcome: "failure" as const,
    ipAddress: "203.0.113.45",
    details: "Invalid credentials - 3rd attempt",
  },
  {
    id: "AUDIT-008",
    timestamp: "2024-11-30 11:30:45",
    subject: { id: "USR-003", name: "Admin User", role: "Administrator" },
    action: "delete" as const,
    object: { type: "User", id: "USR-010", name: "Inactive Account" },
    outcome: "success" as const,
    ipAddress: "192.168.1.50",
  },
];

export default function AuditPage() {
  const { toast } = useToast();

  const handleExport = () => {
    console.log("Export audit log");
    toast({
      title: "Export Started",
      description: "Audit log export will download shortly.",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Audit Log</h1>
        <p className="text-sm text-muted-foreground">
          Security event history for SOC2 compliance
        </p>
      </div>

      <AuditLog entries={mockAuditEntries} onExport={handleExport} />
    </div>
  );
}
