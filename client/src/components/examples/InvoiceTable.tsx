import { InvoiceTable } from "../InvoiceTable";

export default function InvoiceTableExample() {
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
  ];

  return (
    <InvoiceTable
      invoices={mockInvoices}
      onCreateInvoice={(inv) => console.log("Create invoice:", inv)}
      onSendInvoice={(id) => console.log("Send invoice:", id)}
      onMarkPaid={(id) => console.log("Mark paid:", id)}
      onViewInvoice={(id) => console.log("View invoice:", id)}
    />
  );
}
