import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  FileText,
  FileSpreadsheet,
  File,
  Download,
  ExternalLink,
  MoreHorizontal,
  Plus,
  Eye,
  CheckCircle2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type DocumentType = "proposal" | "sow" | "run_of_show" | "courseware" | "other";
type DocumentStatus = "draft" | "pending" | "signed" | "final";

interface Document {
  id: string;
  type: DocumentType;
  title: string;
  lastUpdated: string;
  status: DocumentStatus;
  version: string;
  url?: string;
}

interface DocumentListProps {
  documents: Document[];
  onUpload?: (doc: Partial<Document>) => void;
  onDownload?: (id: string) => void;
  onView?: (id: string) => void;
}

const typeLabels: Record<DocumentType, string> = {
  proposal: "Proposal",
  sow: "SOW / Contract",
  run_of_show: "Run of Show",
  courseware: "Courseware",
  other: "Other",
};

const statusConfig: Record<
  DocumentStatus,
  { label: string; variant: "default" | "secondary" | "outline" }
> = {
  draft: { label: "Draft", variant: "secondary" },
  pending: { label: "Pending Signature", variant: "outline" },
  signed: { label: "Signed", variant: "default" },
  final: { label: "Final", variant: "default" },
};

const getFileIcon = (title: string) => {
  if (title.endsWith(".pdf")) return File;
  if (title.endsWith(".xlsx") || title.endsWith(".xls")) return FileSpreadsheet;
  return FileText;
};

export function DocumentList({
  documents,
  onUpload,
  onDownload,
  onView,
}: DocumentListProps) {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [newDoc, setNewDoc] = useState<Partial<Document>>({
    type: "proposal",
    status: "draft",
  });

  const handleUpload = () => {
    onUpload?.(newDoc);
    setUploadDialogOpen(false);
    setNewDoc({ type: "proposal", status: "draft" });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="text-lg font-semibold">Documents</CardTitle>
        <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" data-testid="button-upload-document">
              <Plus className="h-4 w-4 mr-1" />
              Add Document
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Document</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="doc-title">Document Title</Label>
                <Input
                  id="doc-title"
                  placeholder="Enter document title"
                  value={newDoc.title || ""}
                  onChange={(e) =>
                    setNewDoc({ ...newDoc, title: e.target.value })
                  }
                  data-testid="input-doc-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc-type">Document Type</Label>
                <Select
                  value={newDoc.type}
                  onValueChange={(value: DocumentType) =>
                    setNewDoc({ ...newDoc, type: value })
                  }
                >
                  <SelectTrigger data-testid="select-doc-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(typeLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc-url">Document URL or Upload</Label>
                <Input
                  id="doc-url"
                  placeholder="Paste URL or drag & drop file"
                  value={newDoc.url || ""}
                  onChange={(e) => setNewDoc({ ...newDoc, url: e.target.value })}
                  data-testid="input-doc-url"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc-status">Status</Label>
                <Select
                  value={newDoc.status}
                  onValueChange={(value: DocumentStatus) =>
                    setNewDoc({ ...newDoc, status: value })
                  }
                >
                  <SelectTrigger data-testid="select-doc-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(statusConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpload} data-testid="button-save-document">
                Save Document
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {documents.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No documents uploaded yet
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => {
                const FileIcon = getFileIcon(doc.title);
                const status = statusConfig[doc.status];
                return (
                  <TableRow key={doc.id} data-testid={`doc-row-${doc.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <FileIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{doc.title}</span>
                        {doc.version === "Current" && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {typeLabels[doc.type]}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {doc.version}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {doc.lastUpdated}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onView?.(doc.id)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onDownload?.(doc.id)}>
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </DropdownMenuItem>
                          {doc.url && (
                            <DropdownMenuItem>
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Open Link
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
  );
}
