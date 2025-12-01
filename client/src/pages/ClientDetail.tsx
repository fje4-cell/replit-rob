import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  FileText,
  MessageSquare,
  Plus,
  Calendar,
  DollarSign,
  Link2,
  ExternalLink,
  Trash2,
  MoreHorizontal,
  FolderOpen,
  Upload,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Client, Engagement, ClientDocument } from "@shared/schema";

const documentTypes = [
  { value: "contract", label: "Contract" },
  { value: "nda", label: "NDA" },
  { value: "msa", label: "MSA" },
  { value: "proposal_template", label: "Proposal Template" },
  { value: "branding", label: "Branding Guidelines" },
  { value: "reference", label: "Reference Material" },
  { value: "other", label: "Other" },
];

function formatDate(date: Date | string | null | undefined): string {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export default function ClientDetail() {
  const { toast } = useToast();
  const [, params] = useRoute("/clients/:id");
  const clientId = params?.id;
  const [addDocDialogOpen, setAddDocDialogOpen] = useState(false);
  const [newDoc, setNewDoc] = useState({ title: "", type: "reference", url: "", description: "" });

  const { data: client, isLoading: clientLoading } = useQuery<Client>({
    queryKey: ['/api/clients', clientId],
    enabled: !!clientId,
  });

  const { data: engagements = [], isLoading: engagementsLoading } = useQuery<Engagement[]>({
    queryKey: ['/api/clients', clientId, 'engagements'],
    enabled: !!clientId,
  });

  const { data: documents = [], isLoading: documentsLoading } = useQuery<ClientDocument[]>({
    queryKey: ['/api/clients', clientId, 'documents'],
    enabled: !!clientId,
  });

  const createDocumentMutation = useMutation({
    mutationFn: async (data: typeof newDoc) => {
      return apiRequest('POST', `/api/clients/${clientId}/documents`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/clients', clientId, 'documents'] });
      setAddDocDialogOpen(false);
      setNewDoc({ title: "", type: "reference", url: "", description: "" });
      toast({ title: "Document Added", description: "Document has been added to this client." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add document.", variant: "destructive" });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (docId: string) => {
      return apiRequest('DELETE', `/api/documents/${docId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/clients', clientId, 'documents'] });
      toast({ title: "Document Deleted", description: "Document has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete document.", variant: "destructive" });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (clientLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-96" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-96 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Client not found</p>
        <Button asChild className="mt-4">
          <Link href="/clients">Back to Clients</Link>
        </Button>
      </div>
    );
  }

  const activeEngagements = engagements.filter(
    (e) => !['completed', 'cancelled'].includes(e.status)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/clients">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold" data-testid="text-client-name">{client.name}</h1>
            <Badge variant={client.status === "active" ? "default" : "secondary"}>
              {client.status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">Client ID: {clientId}</p>
        </div>
        <Button asChild data-testid="button-add-engagement">
          <Link href="/requests/new">
            <Plus className="h-4 w-4 mr-2" />
            New Engagement
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Client Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback>
                  {client.name.split(" ").map((n) => n[0]).join("").substring(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{client.contactName || 'No contact'}</p>
                <p className="text-sm text-muted-foreground">Primary Contact</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {client.contactEmail && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${client.contactEmail}`} className="hover:underline">
                    {client.contactEmail}
                  </a>
                </div>
              )}
              {client.contactPhone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{client.contactPhone}</span>
                </div>
              )}
            </div>

            {client.notes && (
              <div className="pt-2">
                <p className="text-sm text-muted-foreground">Notes</p>
                <p className="text-sm mt-1">{client.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Engagements</p>
                    <p className="text-2xl font-bold">{engagements.length}</p>
                  </div>
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active</p>
                    <p className="text-2xl font-bold">{activeEngagements}</p>
                  </div>
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Documents</p>
                    <p className="text-2xl font-bold">{documents.length}</p>
                  </div>
                  <FolderOpen className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="engagements">
            <TabsList>
              <TabsTrigger value="engagements" data-testid="tab-engagements">
                <FileText className="h-4 w-4 mr-2" />
                Engagements
              </TabsTrigger>
              <TabsTrigger value="documents" data-testid="tab-documents">
                <FolderOpen className="h-4 w-4 mr-2" />
                Documents
                {documents.length > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">{documents.length}</Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="engagements" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  {engagementsLoading ? (
                    <Skeleton className="h-48" />
                  ) : engagements.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No engagements yet
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Request #</TableHead>
                          <TableHead>Title</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Mode</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {engagements.map((engagement) => (
                          <TableRow key={engagement.id}>
                            <TableCell>
                              <Link href={`/requests/${engagement.id}`}>
                                <span className="font-mono text-sm hover:underline cursor-pointer">
                                  {engagement.requestNumber}
                                </span>
                              </Link>
                            </TableCell>
                            <TableCell className="font-medium">
                              {engagement.title}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={engagement.status as any} />
                            </TableCell>
                            <TableCell className="text-muted-foreground capitalize">
                              {engagement.deliveryMode}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {formatDate(engagement.preferredStartDate)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="mt-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                  <CardTitle className="text-base">Client Documents & Links</CardTitle>
                  <Dialog open={addDocDialogOpen} onOpenChange={setAddDocDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" data-testid="button-add-document">
                        <Plus className="h-4 w-4 mr-1" />
                        Add Document
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Document or Link</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input
                            placeholder="Document title"
                            value={newDoc.title}
                            onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                            data-testid="input-doc-title"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Type</Label>
                          <Select
                            value={newDoc.type}
                            onValueChange={(value) => setNewDoc({ ...newDoc, type: value })}
                          >
                            <SelectTrigger data-testid="select-doc-type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              {documentTypes.map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>URL / Link</Label>
                          <Input
                            placeholder="https://..."
                            value={newDoc.url}
                            onChange={(e) => setNewDoc({ ...newDoc, url: e.target.value })}
                            data-testid="input-doc-url"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Description (Optional)</Label>
                          <Textarea
                            placeholder="Brief description..."
                            value={newDoc.description}
                            onChange={(e) => setNewDoc({ ...newDoc, description: e.target.value })}
                            data-testid="input-doc-description"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setAddDocDialogOpen(false)}>Cancel</Button>
                        <Button 
                          onClick={() => createDocumentMutation.mutate(newDoc)}
                          disabled={createDocumentMutation.isPending || !newDoc.title}
                        >
                          Add Document
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {documentsLoading ? (
                    <Skeleton className="h-32" />
                  ) : documents.length === 0 ? (
                    <div className="text-center py-8">
                      <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        No documents yet. Add contracts, NDAs, or reference materials.
                      </p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Title</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Added</TableHead>
                          <TableHead className="w-[100px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {documents.map((doc) => {
                          const typeLabel = documentTypes.find(t => t.value === doc.type)?.label || doc.type;
                          return (
                            <TableRow key={doc.id}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {doc.url ? (
                                    <Link2 className="h-4 w-4 text-muted-foreground" />
                                  ) : (
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                  )}
                                  <div>
                                    <span className="font-medium">{doc.title}</span>
                                    {doc.description && (
                                      <p className="text-xs text-muted-foreground">{doc.description}</p>
                                    )}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="secondary">{typeLabel}</Badge>
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {formatDate(doc.createdAt)}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  {doc.url && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => window.open(doc.url!, '_blank')}
                                    >
                                      <ExternalLink className="h-4 w-4" />
                                    </Button>
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => deleteDocumentMutation.mutate(doc.id)}
                                    disabled={deleteDocumentMutation.isPending}
                                  >
                                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
