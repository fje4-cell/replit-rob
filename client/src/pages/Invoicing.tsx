import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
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
  Plus,
  MoreHorizontal,
  Send,
  Download,
  Eye,
  DollarSign,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

type InvoiceStatus = "draft" | "sent_to_finance" | "invoiced" | "paid" | "overdue";

interface Invoice {
  id: string;
  invoiceNumber: string;
  client: string;
  engagement: string;
  engagementId: string;
  amount: number;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  sentToFinanceAt?: string;
  financeActionTaken?: boolean;
  financeNotes?: string;
  paidDate?: string;
}

// todo: remove mock functionality
const mockInvoices: Invoice[] = [
  {
    id: "INV-001",
    invoiceNumber: "INV-2024-042",
    client: "Acme Corporation",
    engagement: "AI Workshop",
    engagementId: "TR-2024-042",
    amount: 12500,
    status: "paid",
    issueDate: "Nov 15, 2024",
    dueDate: "Dec 15, 2024",
    sentToFinanceAt: "Nov 16, 2024",
    financeActionTaken: true,
    paidDate: "Nov 28, 2024",
  },
  {
    id: "INV-002",
    invoiceNumber: "INV-2024-043",
    client: "TechStart Inc",
    engagement: "Product Strategy",
    engagementId: "TR-2024-041",
    amount: 8750,
    status: "sent_to_finance",
    issueDate: "Nov 20, 2024",
    dueDate: "Dec 20, 2024",
    sentToFinanceAt: "Nov 21, 2024",
    financeActionTaken: false,
  },
  {
    id: "INV-003",
    invoiceNumber: "INV-2024-044",
    client: "Global Solutions",
    engagement: "Leadership Training",
    engagementId: "TR-2024-040",
    amount: 15000,
    status: "draft",
    issueDate: "Nov 30, 2024",
    dueDate: "Dec 30, 2024",
  },
  {
    id: "INV-004",
    invoiceNumber: "INV-2024-040",
    client: "Finance Corp",
    engagement: "Data Analytics Bootcamp",
    engagementId: "TR-2024-038",
    amount: 22000,
    status: "paid",
    issueDate: "Nov 1, 2024",
    dueDate: "Dec 1, 2024",
    sentToFinanceAt: "Nov 2, 2024",
    financeActionTaken: true,
    paidDate: "Nov 25, 2024",
  },
  {
    id: "INV-005",
    invoiceNumber: "INV-2024-039",
    client: "StartupXYZ",
    engagement: "Agile Training",
    engagementId: "TR-2024-037",
    amount: 6500,
    status: "overdue",
    issueDate: "Oct 15, 2024",
    dueDate: "Nov 15, 2024",
    sentToFinanceAt: "Oct 16, 2024",
    financeActionTaken: true,
    financeNotes: "Invoice sent to client, awaiting payment",
  },
];

const statusConfig: Record<
  InvoiceStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof CheckCircle2 }
> = {
  draft: { label: "Draft", variant: "secondary", icon: Clock },
  sent_to_finance: { label: "Sent to Finance", variant: "outline", icon: Send },
  invoiced: { label: "Invoiced", variant: "default", icon: Send },
  paid: { label: "Paid", variant: "default", icon: CheckCircle2 },
  overdue: { label: "Overdue", variant: "destructive", icon: AlertCircle },
};

export default function Invoicing() {
  const { toast } = useToast();
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [financeDialogOpen, setFinanceDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [financeNotes, setFinanceNotes] = useState("");
  const [newInvoice, setNewInvoice] = useState({
    engagementId: "",
    amount: "",
    dueDate: "",
    notes: "",
  });

  const urlParams = new URLSearchParams(location.split("?")[1] || "");
  const filterFromUrl = urlParams.get("filter");

  const effectiveFilter = filterFromUrl === "pending" ? "sent_to_finance" : statusFilter;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const filteredInvoices = mockInvoices.filter((invoice) => {
    if (effectiveFilter !== "all" && invoice.status !== effectiveFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        invoice.invoiceNumber.toLowerCase().includes(query) ||
        invoice.client.toLowerCase().includes(query) ||
        invoice.engagement.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const totalRevenue = mockInvoices
    .filter((inv) => inv.status === "paid")
    .reduce((sum, inv) => sum + inv.amount, 0);

  const pendingRevenue = mockInvoices
    .filter((inv) => inv.status === "sent_to_finance" || inv.status === "invoiced")
    .reduce((sum, inv) => sum + inv.amount, 0);

  const overdueRevenue = mockInvoices
    .filter((inv) => inv.status === "overdue")
    .reduce((sum, inv) => sum + inv.amount, 0);

  const handleCreateInvoice = () => {
    console.log("Create invoice:", newInvoice);
    toast({
      title: "Invoice Created",
      description: "Invoice has been created as a draft.",
    });
    setCreateDialogOpen(false);
    setNewInvoice({ engagementId: "", amount: "", dueDate: "", notes: "" });
  };

  const handleSendToFinance = (invoice: Invoice) => {
    console.log("Send to finance:", invoice.id);
    toast({
      title: "Sent to Finance",
      description: `Invoice ${invoice.invoiceNumber} has been sent to the finance team.`,
    });
  };

  const handleFinanceAction = () => {
    if (selectedInvoice) {
      console.log("Finance action:", selectedInvoice.id, financeNotes);
      toast({
        title: "Action Recorded",
        description: "Finance action has been recorded for this invoice.",
      });
    }
    setFinanceDialogOpen(false);
    setSelectedInvoice(null);
    setFinanceNotes("");
  };

  const handleMarkPaid = (invoice: Invoice) => {
    console.log("Mark paid:", invoice.id);
    toast({
      title: "Payment Recorded",
      description: `Invoice ${invoice.invoiceNumber} has been marked as paid.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Invoicing</h1>
          <p className="text-sm text-muted-foreground">
            Manage billing and track payments
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-invoice">
              <Plus className="h-4 w-4 mr-2" />
              Create Invoice
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Invoice</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="invoice-engagement">Engagement</Label>
                <Select
                  value={newInvoice.engagementId}
                  onValueChange={(value) =>
                    setNewInvoice({ ...newInvoice, engagementId: value })
                  }
                >
                  <SelectTrigger data-testid="select-invoice-engagement">
                    <SelectValue placeholder="Select engagement" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TR-2024-042">
                      TR-2024-042 - AI Workshop (Acme Corp)
                    </SelectItem>
                    <SelectItem value="TR-2024-041">
                      TR-2024-041 - Product Strategy (TechStart)
                    </SelectItem>
                    <SelectItem value="TR-2024-040">
                      TR-2024-040 - Leadership Training (Global Solutions)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoice-amount">Amount</Label>
                <Input
                  id="invoice-amount"
                  type="number"
                  placeholder="0.00"
                  value={newInvoice.amount}
                  onChange={(e) =>
                    setNewInvoice({ ...newInvoice, amount: e.target.value })
                  }
                  data-testid="input-invoice-amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoice-due">Due Date</Label>
                <Input
                  id="invoice-due"
                  type="date"
                  value={newInvoice.dueDate}
                  onChange={(e) =>
                    setNewInvoice({ ...newInvoice, dueDate: e.target.value })
                  }
                  data-testid="input-invoice-due"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoice-notes">Notes</Label>
                <Textarea
                  id="invoice-notes"
                  placeholder="Additional notes..."
                  value={newInvoice.notes}
                  onChange={(e) =>
                    setNewInvoice({ ...newInvoice, notes: e.target.value })
                  }
                  data-testid="input-invoice-notes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateInvoice} data-testid="button-save-invoice">
                Create Invoice
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(totalRevenue)}
                </p>
              </div>
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
                <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Revenue</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                  {formatCurrency(pendingRevenue)}
                </p>
              </div>
              <div className="p-3 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {formatCurrency(overdueRevenue)}
                </p>
              </div>
              <div className="p-3 rounded-full bg-red-100 dark:bg-red-900/30">
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Invoices</p>
                <p className="text-2xl font-bold">{mockInvoices.length}</p>
              </div>
              <div className="p-3 rounded-full bg-muted">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="text-lg font-semibold">All Invoices</CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative w-[250px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search invoices..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-invoices"
                />
              </div>
              <Select value={effectiveFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent_to_finance">Sent to Finance</SelectItem>
                  <SelectItem value="invoiced">Invoiced</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredInvoices.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No invoices found
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Engagement</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Finance Action</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => {
                  const status = statusConfig[invoice.status];
                  const StatusIcon = status.icon;
                  return (
                    <TableRow key={invoice.id} data-testid={`invoice-row-${invoice.id}`}>
                      <TableCell className="font-mono font-medium">
                        {invoice.invoiceNumber}
                      </TableCell>
                      <TableCell>{invoice.client}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {invoice.engagement}
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(invoice.amount)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant} className="gap-1">
                          <StatusIcon className="h-3 w-3" />
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {invoice.status !== "draft" && (
                          <div className="flex items-center gap-2">
                            {invoice.financeActionTaken ? (
                              <Badge variant="outline" className="text-green-600 border-green-500">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Taken
                              </Badge>
                            ) : (
                              <Badge variant="secondary">
                                <Clock className="h-3 w-3 mr-1" />
                                Pending
                              </Badge>
                            )}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {invoice.dueDate}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="h-4 w-4 mr-2" />
                              Download PDF
                            </DropdownMenuItem>
                            {invoice.status === "draft" && (
                              <DropdownMenuItem
                                onClick={() => handleSendToFinance(invoice)}
                              >
                                <Send className="h-4 w-4 mr-2" />
                                Send to Finance
                              </DropdownMenuItem>
                            )}
                            {invoice.status === "sent_to_finance" && (
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedInvoice(invoice);
                                  setFinanceDialogOpen(true);
                                }}
                              >
                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                Record Finance Action
                              </DropdownMenuItem>
                            )}
                            {(invoice.status === "invoiced" ||
                              invoice.status === "overdue") && (
                              <DropdownMenuItem
                                onClick={() => handleMarkPaid(invoice)}
                              >
                                <DollarSign className="h-4 w-4 mr-2" />
                                Mark as Paid
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={financeDialogOpen} onOpenChange={setFinanceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Finance Action</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Record that the finance team has taken action on invoice{" "}
              <span className="font-mono font-medium">
                {selectedInvoice?.invoiceNumber}
              </span>
            </p>
            <div className="space-y-2">
              <Label htmlFor="finance-notes">Notes</Label>
              <Textarea
                id="finance-notes"
                placeholder="e.g., Invoice sent to client via email on..."
                value={financeNotes}
                onChange={(e) => setFinanceNotes(e.target.value)}
                data-testid="input-finance-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFinanceDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleFinanceAction} data-testid="button-record-finance-action">
              Record Action
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
