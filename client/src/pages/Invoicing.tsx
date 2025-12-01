import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { EngagementCost } from "@shared/schema";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Plus,
  DollarSign,
  Search,
  CheckCircle2,
  Clock,
  Archive,
  FileText,
  ArrowRight,
  Lock,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/contexts/UserContext";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Invoice, Engagement, Client } from "@shared/schema";

type InvoiceWithRelations = Invoice & { 
  engagement?: Engagement & { client?: Client } 
};

interface InvoiceSummary {
  pendingRevenue: number;
  totalRevenue: number;
  activeCount: number;
  archivedCount: number;
}

export default function Invoicing() {
  const { toast } = useToast();
  const { currentUser, canProcessFinance } = useUser();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"active" | "archived">("active");
  const [periodType, setPeriodType] = useState<"year" | "quarter" | "month">("year");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedQuarter, setSelectedQuarter] = useState(Math.floor(new Date().getMonth() / 3) + 1);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceWithRelations | null>(null);
  const [financeNotes, setFinanceNotes] = useState("");
  const [newInvoice, setNewInvoice] = useState({
    engagementId: "",
    amount: "",
    invoiceDate: new Date().toISOString().split("T")[0],
    notes: "",
  });
  const [engagementCosts, setEngagementCosts] = useState<{ total: number; costs: EngagementCost[] } | null>(null);
  const [loadingCosts, setLoadingCosts] = useState(false);

  // Fetch costs when engagement is selected
  useEffect(() => {
    if (newInvoice.engagementId) {
      setLoadingCosts(true);
      fetch(`/api/engagements/${newInvoice.engagementId}/costs/total`)
        .then(res => res.json())
        .then(data => {
          setEngagementCosts(data);
          // Auto-populate amount if there are costs
          if (data.total > 0 && !newInvoice.amount) {
            setNewInvoice(prev => ({ ...prev, amount: data.total.toFixed(2) }));
          }
        })
        .catch(() => setEngagementCosts(null))
        .finally(() => setLoadingCosts(false));
    } else {
      setEngagementCosts(null);
    }
  }, [newInvoice.engagementId]);

  const buildQueryParams = () => {
    const params = new URLSearchParams();
    params.append("includeArchived", activeTab === "archived" ? "true" : "false");
    params.append("year", selectedYear.toString());
    if (periodType === "quarter") {
      params.append("quarter", selectedQuarter.toString());
    }
    if (periodType === "month") {
      params.append("month", selectedMonth.toString());
    }
    return params.toString();
  };

  const buildSummaryParams = () => {
    const params = new URLSearchParams();
    params.append("year", selectedYear.toString());
    if (periodType === "quarter") {
      params.append("quarter", selectedQuarter.toString());
    }
    if (periodType === "month") {
      params.append("month", selectedMonth.toString());
    }
    return params.toString();
  };

  const { data: invoices = [], isLoading } = useQuery<InvoiceWithRelations[]>({
    queryKey: ["/api/invoices", activeTab, selectedYear, periodType, selectedQuarter, selectedMonth],
    queryFn: () => fetch(`/api/invoices?${buildQueryParams()}`).then(res => res.json()),
  });

  const { data: summary } = useQuery<InvoiceSummary>({
    queryKey: ["/api/invoices/summary", selectedYear, periodType, selectedQuarter, selectedMonth],
    queryFn: () => fetch(`/api/invoices/summary?${buildSummaryParams()}`).then(res => res.json()),
  });

  const { data: engagements = [] } = useQuery<(Engagement & { client?: Client })[]>({
    queryKey: ["/api/engagements"],
  });

  const createInvoiceMutation = useMutation({
    mutationFn: (data: { engagementId: string; amount: string; invoiceDate: string; notes: string }) =>
      apiRequest("POST", "/api/invoices", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices/summary"] });
      toast({ title: "Invoice Created", description: "Invoice has been created successfully." });
      setCreateDialogOpen(false);
      setNewInvoice({ engagementId: "", amount: "", invoiceDate: new Date().toISOString().split("T")[0], notes: "" });
      setEngagementCosts(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create invoice.", variant: "destructive" });
    },
  });

  const setReadyForFinanceMutation = useMutation({
    mutationFn: ({ id, ready }: { id: string; ready: boolean }) =>
      apiRequest("POST", `/api/invoices/${id}/ready-for-finance`, { ready }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices/summary"] });
      toast({ title: "Invoice Updated", description: "Invoice status has been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update invoice.", variant: "destructive" });
    },
  });

  const setFinanceProcessedMutation = useMutation({
    mutationFn: ({ id, processed }: { id: string; processed: boolean }) =>
      apiRequest("POST", `/api/invoices/${id}/finance-processed`, { processed, userId: currentUser?.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices/summary"] });
      toast({ title: "Invoice Updated", description: "Invoice has been processed by finance." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update invoice.", variant: "destructive" });
    },
  });

  const updateInvoiceMutation = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) =>
      apiRequest("PUT", `/api/invoices/${id}`, { financeNotes: notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      toast({ title: "Notes Saved", description: "Finance notes have been updated." });
      setNotesDialogOpen(false);
      setSelectedInvoice(null);
      setFinanceNotes("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save notes.", variant: "destructive" });
    },
  });

  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(num || 0);
  };

  const formatDate = (dateStr: string | Date | null | undefined) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const filteredInvoices = invoices.filter((invoice) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        invoice.invoiceNumber.toLowerCase().includes(query) ||
        invoice.engagement?.client?.name?.toLowerCase().includes(query) ||
        invoice.engagement?.title?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const displayedInvoices = filteredInvoices.filter((invoice) => {
    if (activeTab === "archived") {
      return invoice.financeProcessed === true;
    }
    return invoice.financeProcessed !== true;
  });

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
  const quarters = [1, 2, 3, 4];
  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const handleCreateInvoice = () => {
    if (!newInvoice.engagementId || !newInvoice.amount) {
      toast({ title: "Missing Information", description: "Please select an engagement and enter an amount.", variant: "destructive" });
      return;
    }
    createInvoiceMutation.mutate(newInvoice);
  };

  const handleSaveNotes = () => {
    if (selectedInvoice) {
      updateInvoiceMutation.mutate({ id: selectedInvoice.id, notes: financeNotes });
    }
  };

  const getPeriodLabel = () => {
    if (periodType === "year") return selectedYear.toString();
    if (periodType === "quarter") return `Q${selectedQuarter} ${selectedYear}`;
    if (periodType === "month") {
      const month = months.find(m => m.value === selectedMonth);
      return `${month?.label} ${selectedYear}`;
    }
    return "";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Invoicing</h1>
          <p className="text-sm text-muted-foreground">
            Manage billing and track finance processing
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
                  onValueChange={(value) => setNewInvoice({ ...newInvoice, engagementId: value, amount: "" })}
                >
                  <SelectTrigger data-testid="select-invoice-engagement">
                    <SelectValue placeholder="Select engagement" />
                  </SelectTrigger>
                  <SelectContent>
                    {engagements.map((eng) => (
                      <SelectItem key={eng.id} value={eng.id}>
                        {eng.requestNumber} - {eng.title} ({eng.client?.name || "Unknown Client"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {newInvoice.engagementId && (
                <div className="rounded-md border p-3 bg-muted/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Engagement Costs</span>
                    {loadingCosts && <span className="text-xs text-muted-foreground">Loading...</span>}
                  </div>
                  {engagementCosts && engagementCosts.costs.length > 0 ? (
                    <div className="space-y-1">
                      {engagementCosts.costs.map((cost) => (
                        <div key={cost.id} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{cost.description} ({cost.category})</span>
                          <span>${parseFloat(cost.amount).toFixed(2)} × {cost.quantity || 1}</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm font-medium pt-2 border-t mt-2">
                        <span>Total Costs</span>
                        <span className="text-primary">${engagementCosts.total.toFixed(2)}</span>
                      </div>
                    </div>
                  ) : !loadingCosts ? (
                    <p className="text-sm text-muted-foreground">No costs recorded for this engagement</p>
                  ) : null}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="invoice-amount">Amount</Label>
                <Input
                  id="invoice-amount"
                  type="number"
                  placeholder="0.00"
                  value={newInvoice.amount}
                  onChange={(e) => setNewInvoice({ ...newInvoice, amount: e.target.value })}
                  data-testid="input-invoice-amount"
                />
                {engagementCosts && engagementCosts.total > 0 && newInvoice.amount !== engagementCosts.total.toFixed(2) && (
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    className="h-auto p-0 text-xs text-primary"
                    onClick={() => setNewInvoice(prev => ({ ...prev, amount: engagementCosts.total.toFixed(2) }))}
                  >
                    Use total costs (${engagementCosts.total.toFixed(2)})
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoice-date">Invoice Date</Label>
                <Input
                  id="invoice-date"
                  type="date"
                  value={newInvoice.invoiceDate}
                  onChange={(e) => setNewInvoice({ ...newInvoice, invoiceDate: e.target.value })}
                  data-testid="input-invoice-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoice-notes">Notes</Label>
                <Textarea
                  id="invoice-notes"
                  placeholder="Additional notes..."
                  value={newInvoice.notes}
                  onChange={(e) => setNewInvoice({ ...newInvoice, notes: e.target.value })}
                  data-testid="input-invoice-notes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateInvoice} 
                disabled={createInvoiceMutation.isPending}
                data-testid="button-save-invoice"
              >
                Create Invoice
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <Select value={periodType} onValueChange={(v) => setPeriodType(v as "year" | "quarter" | "month")}>
          <SelectTrigger className="w-[140px]" data-testid="select-period-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="year">Yearly</SelectItem>
            <SelectItem value="quarter">Quarterly</SelectItem>
            <SelectItem value="month">Monthly</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
          <SelectTrigger className="w-[120px]" data-testid="select-year">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((year) => (
              <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {periodType === "quarter" && (
          <Select value={selectedQuarter.toString()} onValueChange={(v) => setSelectedQuarter(parseInt(v))}>
            <SelectTrigger className="w-[100px]" data-testid="select-quarter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {quarters.map((q) => (
                <SelectItem key={q} value={q.toString()}>Q{q}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {periodType === "month" && (
          <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
            <SelectTrigger className="w-[140px]" data-testid="select-month">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((m) => (
                <SelectItem key={m.value} value={m.value.toString()}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <span className="text-sm text-muted-foreground">
          Showing data for: <span className="font-medium">{getPeriodLabel()}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-total-revenue">
                  {formatCurrency(summary?.totalRevenue || 0)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Invoices marked ready for finance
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
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Pending Revenue</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="text-pending-revenue">
                  {formatCurrency(summary?.pendingRevenue || 0)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Not yet ready for finance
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
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Invoice Count</p>
                <div className="flex items-center gap-3">
                  <div>
                    <p className="text-2xl font-bold" data-testid="text-active-count">
                      {summary?.activeCount || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Active</p>
                  </div>
                  <div className="text-muted-foreground">/</div>
                  <div>
                    <p className="text-2xl font-bold text-muted-foreground" data-testid="text-archived-count">
                      {summary?.archivedCount || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Archived</p>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-full bg-muted">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "active" | "archived")}>
              <TabsList>
                <TabsTrigger value="active" className="gap-2" data-testid="tab-active">
                  <Clock className="h-4 w-4" />
                  Active ({summary?.activeCount || 0})
                </TabsTrigger>
                <TabsTrigger value="archived" className="gap-2" data-testid="tab-archived">
                  <Archive className="h-4 w-4" />
                  Archived ({summary?.archivedCount || 0})
                </TabsTrigger>
              </TabsList>
            </Tabs>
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
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : displayedInvoices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                {activeTab === "archived" ? "No archived invoices" : "No active invoices"}
              </p>
              {activeTab === "active" && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setCreateDialogOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Invoice
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Engagement</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Invoice Date</TableHead>
                  <TableHead>Ready for Finance</TableHead>
                  <TableHead>Finance Processed</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedInvoices.map((invoice) => (
                  <TableRow key={invoice.id} data-testid={`invoice-row-${invoice.id}`}>
                    <TableCell className="font-mono font-medium">
                      {invoice.invoiceNumber}
                    </TableCell>
                    <TableCell>{invoice.engagement?.client?.name || "-"}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {invoice.engagement?.title || "-"}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(invoice.amount)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(invoice.invoiceDate)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant={invoice.readyForFinance ? "default" : "outline"}
                        size="sm"
                        onClick={() => setReadyForFinanceMutation.mutate({ 
                          id: invoice.id, 
                          ready: !invoice.readyForFinance 
                        })}
                        disabled={setReadyForFinanceMutation.isPending || !!invoice.financeProcessed}
                        data-testid={`button-ready-finance-${invoice.id}`}
                      >
                        {invoice.readyForFinance ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Ready
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3 mr-1" />
                            Not Ready
                          </>
                        )}
                      </Button>
                    </TableCell>
                    <TableCell>
                      {invoice.readyForFinance && (
                        canProcessFinance ? (
                          <Button
                            variant={invoice.financeProcessed ? "secondary" : "outline"}
                            size="sm"
                            onClick={() => setFinanceProcessedMutation.mutate({ 
                              id: invoice.id, 
                              processed: !invoice.financeProcessed 
                            })}
                            disabled={setFinanceProcessedMutation.isPending}
                            data-testid={`button-finance-processed-${invoice.id}`}
                          >
                            {invoice.financeProcessed ? (
                              <>
                                <Archive className="h-3 w-3 mr-1" />
                                Archived
                              </>
                            ) : (
                              <>
                                <ArrowRight className="h-3 w-3 mr-1" />
                                Mark Processed
                              </>
                            )}
                          </Button>
                        ) : (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled
                                data-testid={`button-finance-processed-${invoice.id}`}
                              >
                                <Lock className="h-3 w-3 mr-1" />
                                {invoice.financeProcessed ? "Archived" : "Finance Only"}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Only Finance or Admin roles can process invoices</p>
                            </TooltipContent>
                          </Tooltip>
                        )
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedInvoice(invoice);
                          setFinanceNotes(invoice.financeNotes || "");
                          setNotesDialogOpen(true);
                        }}
                        data-testid={`button-notes-${invoice.id}`}
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Finance Notes</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Notes for invoice{" "}
              <span className="font-mono font-medium">
                {selectedInvoice?.invoiceNumber}
              </span>
            </p>
            <div className="space-y-2">
              <Label htmlFor="finance-notes">Notes</Label>
              <Textarea
                id="finance-notes"
                placeholder="e.g., PO number, payment terms, special instructions..."
                value={financeNotes}
                onChange={(e) => setFinanceNotes(e.target.value)}
                data-testid="input-finance-notes"
              />
            </div>
            {selectedInvoice?.readyForFinanceAt && (
              <p className="text-xs text-muted-foreground">
                Marked ready for finance: {formatDate(selectedInvoice.readyForFinanceAt)}
              </p>
            )}
            {selectedInvoice?.financeProcessedAt && (
              <p className="text-xs text-muted-foreground">
                Finance processed: {formatDate(selectedInvoice.financeProcessedAt)}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNotesDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveNotes}
              disabled={updateInvoiceMutation.isPending}
              data-testid="button-save-notes"
            >
              Save Notes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
