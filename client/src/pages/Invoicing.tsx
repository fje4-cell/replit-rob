import { InvoiceTable } from "@/components/InvoiceTable";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockInvoices = [
  {
    id: "INV-001",
    invoiceNumber: "INV-2024-042",
    client: "Acme Corporation",
    engagement: "AI Workshop",
    amount: 12500,
    status: "paid" as const,
    issueDate: "Nov 15, 2024",
    dueDate: "Dec 15, 2024",
    paidDate: "Nov 28, 2024",
  },
  {
    id: "INV-002",
    invoiceNumber: "INV-2024-043",
    client: "TechStart Inc",
    engagement: "Product Strategy",
    amount: 8750,
    status: "sent" as const,
    issueDate: "Nov 20, 2024",
    dueDate: "Dec 20, 2024",
  },
  {
    id: "INV-003",
    invoiceNumber: "INV-2024-044",
    client: "Global Solutions",
    engagement: "Leadership Training",
    amount: 15000,
    status: "draft" as const,
    issueDate: "Nov 30, 2024",
    dueDate: "Dec 30, 2024",
  },
  {
    id: "INV-004",
    invoiceNumber: "INV-2024-040",
    client: "Finance Corp",
    engagement: "Data Analytics Bootcamp",
    amount: 22000,
    status: "paid" as const,
    issueDate: "Nov 1, 2024",
    dueDate: "Dec 1, 2024",
    paidDate: "Nov 25, 2024",
  },
  {
    id: "INV-005",
    invoiceNumber: "INV-2024-039",
    client: "StartupXYZ",
    engagement: "Agile Training",
    amount: 6500,
    status: "overdue" as const,
    issueDate: "Oct 15, 2024",
    dueDate: "Nov 15, 2024",
  },
];

export default function Invoicing() {
  const { toast } = useToast();

  const handleCreateInvoice = (invoice: any) => {
    console.log("Create invoice:", invoice);
    toast({
      title: "Invoice Created",
      description: "Invoice has been created as a draft.",
    });
  };

  const handleSendInvoice = (id: string) => {
    console.log("Send invoice:", id);
    toast({
      title: "Invoice Sent",
      description: "Invoice has been sent to the client.",
    });
  };

  const handleMarkPaid = (id: string) => {
    console.log("Mark paid:", id);
    toast({
      title: "Payment Recorded",
      description: "Invoice has been marked as paid.",
    });
  };

  const handleViewInvoice = (id: string) => {
    console.log("View invoice:", id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Invoicing</h1>
        <p className="text-sm text-muted-foreground">
          Manage billing and track payments
        </p>
      </div>

      <InvoiceTable
        invoices={mockInvoices}
        onCreateInvoice={handleCreateInvoice}
        onSendInvoice={handleSendInvoice}
        onMarkPaid={handleMarkPaid}
        onViewInvoice={handleViewInvoice}
      />
    </div>
  );
}
