import { AuditLog } from "../AuditLog";

export default function AuditLogExample() {
  // todo: remove mock functionality
  const mockEntries = [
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
      object: { type: "Training Request", id: "TR-042", name: "AI Workshop - Acme Corp" },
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
  ];

  return <AuditLog entries={mockEntries} onExport={() => console.log("Export audit log")} />;
}
