import { useState } from "react";
import { useTimezone } from "@/contexts/TimezoneContext";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  MoreHorizontal,
  FileText,
  Download,
  Edit,
  Trash2,
  ExternalLink,
  Copy,
  Star,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type TemplateType = "run_of_show" | "course" | "proposal" | "sow" | "offering_dates" | "outline" | "other";

// todo: remove mock functionality
const mockTemplates = [
  {
    id: "TPL-001",
    type: "run_of_show" as TemplateType,
    name: "Standard Run of Show Template",
    description: "Default template for creating run of show documents",
    url: "https://docs.google.com/document/d/abc123",
    isDefault: true,
    createdBy: "Sarah Chen",
    updatedAt: "Nov 28, 2024",
  },
  {
    id: "TPL-002",
    type: "proposal" as TemplateType,
    name: "Corporate Training Proposal",
    description: "Proposal template for enterprise clients",
    url: "https://docs.google.com/document/d/def456",
    isDefault: true,
    createdBy: "Sarah Chen",
    updatedAt: "Nov 25, 2024",
  },
  {
    id: "TPL-003",
    type: "sow" as TemplateType,
    name: "Standard SOW Template",
    description: "Statement of Work template with standard terms",
    url: "https://docs.google.com/document/d/ghi789",
    isDefault: true,
    createdBy: "John Smith",
    updatedAt: "Nov 20, 2024",
  },
  {
    id: "TPL-004",
    type: "course" as TemplateType,
    name: "Course Materials Template",
    description: "Template for creating courseware and slides",
    url: "https://docs.google.com/presentation/d/jkl012",
    isDefault: false,
    createdBy: "Maria Garcia",
    updatedAt: "Nov 15, 2024",
  },
  {
    id: "TPL-005",
    type: "offering_dates" as TemplateType,
    name: "Offering Dates Email Template",
    description: "Email template for sending available training dates to clients",
    url: "https://docs.google.com/document/d/mno345",
    isDefault: true,
    createdBy: "Sarah Chen",
    updatedAt: "Nov 10, 2024",
  },
  {
    id: "TPL-006",
    type: "outline" as TemplateType,
    name: "Training Outline Template",
    description: "Standard outline format for training programs",
    url: "https://docs.google.com/document/d/pqr678",
    isDefault: true,
    createdBy: "John Smith",
    updatedAt: "Nov 5, 2024",
  },
];

const templateTypeLabels: Record<TemplateType, string> = {
  run_of_show: "Run of Show",
  course: "Courseware",
  proposal: "Proposal",
  sow: "SOW / Contract",
  offering_dates: "Offering Dates",
  outline: "Outline",
  other: "Other",
};

type Template = {
  id: string;
  type: TemplateType;
  name: string;
  description: string;
  url: string;
  isDefault: boolean;
  createdBy: string;
  updatedAt: string;
};

export default function Templates() {
  const { toast } = useToast();
  const { formatDate } = useTimezone();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templates, setTemplates] = useState<Template[]>(mockTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [newTemplate, setNewTemplate] = useState({
    type: "run_of_show" as TemplateType,
    name: "",
    description: "",
    url: "",
  });
  const [editTemplate, setEditTemplate] = useState({
    type: "run_of_show" as TemplateType,
    name: "",
    description: "",
    url: "",
  });

  const filteredTemplates = templates.filter((template) => {
    if (typeFilter !== "all" && template.type !== typeFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        template.name.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const handleAddTemplate = () => {
    console.log("Add template:", newTemplate);
    toast({
      title: "Template Added",
      description: `${newTemplate.name} has been added successfully.`,
    });
    setAddDialogOpen(false);
    setNewTemplate({ type: "run_of_show", name: "", description: "", url: "" });
  };

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({
      title: "Link Copied",
      description: "Template link has been copied to clipboard.",
    });
  };

  const handleSetDefault = (id: string) => {
    const template = templates.find(t => t.id === id);
    if (template) {
      setTemplates(templates.map(t => ({
        ...t,
        isDefault: t.type === template.type ? t.id === id : t.isDefault
      })));
    }
    toast({
      title: "Default Updated",
      description: "Template has been set as the default for its type.",
    });
  };

  const handleEditClick = (template: Template) => {
    setSelectedTemplate(template);
    setEditTemplate({
      type: template.type,
      name: template.name,
      description: template.description,
      url: template.url,
    });
    setEditDialogOpen(true);
  };

  const handleEditTemplate = () => {
    if (selectedTemplate) {
      setTemplates(templates.map(t => 
        t.id === selectedTemplate.id 
          ? { 
              ...t, 
              ...editTemplate,
              updatedAt: formatDate(new Date())
            } 
          : t
      ));
      toast({
        title: "Template Updated",
        description: `${editTemplate.name} has been updated successfully.`,
      });
      setEditDialogOpen(false);
      setSelectedTemplate(null);
    }
  };

  const handleDeleteClick = (template: Template) => {
    setSelectedTemplate(template);
    setDeleteDialogOpen(true);
  };

  const handleDeleteTemplate = () => {
    if (selectedTemplate) {
      setTemplates(templates.filter(t => t.id !== selectedTemplate.id));
      toast({
        title: "Template Deleted",
        description: `${selectedTemplate.name} has been deleted.`,
      });
      setDeleteDialogOpen(false);
      setSelectedTemplate(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Templates</h1>
          <p className="text-sm text-muted-foreground">
            Manage document templates for proposals, SOWs, run of show, and more
          </p>
        </div>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-template">
              <Plus className="h-4 w-4 mr-2" />
              Add Template
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="template-type">Template Type</Label>
                <Select
                  value={newTemplate.type}
                  onValueChange={(value: TemplateType) =>
                    setNewTemplate({ ...newTemplate, type: value })
                  }
                >
                  <SelectTrigger data-testid="select-template-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(templateTypeLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="template-name">Template Name</Label>
                <Input
                  id="template-name"
                  placeholder="e.g., Standard Proposal Template"
                  value={newTemplate.name}
                  onChange={(e) =>
                    setNewTemplate({ ...newTemplate, name: e.target.value })
                  }
                  data-testid="input-template-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="template-description">Description</Label>
                <Textarea
                  id="template-description"
                  placeholder="Brief description of this template..."
                  value={newTemplate.description}
                  onChange={(e) =>
                    setNewTemplate({ ...newTemplate, description: e.target.value })
                  }
                  data-testid="input-template-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="template-url">Template URL</Label>
                <Input
                  id="template-url"
                  placeholder="https://docs.google.com/..."
                  value={newTemplate.url}
                  onChange={(e) =>
                    setNewTemplate({ ...newTemplate, url: e.target.value })
                  }
                  data-testid="input-template-url"
                />
                <p className="text-xs text-muted-foreground">
                  Link to Google Docs, Notion, or other document
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddTemplate} data-testid="button-save-template">
                Add Template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Template Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-template-type">Template Type</Label>
                <Select
                  value={editTemplate.type}
                  onValueChange={(value: TemplateType) =>
                    setEditTemplate({ ...editTemplate, type: value })
                  }
                >
                  <SelectTrigger data-testid="select-edit-template-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(templateTypeLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-template-name">Template Name</Label>
                <Input
                  id="edit-template-name"
                  placeholder="e.g., Standard Proposal Template"
                  value={editTemplate.name}
                  onChange={(e) =>
                    setEditTemplate({ ...editTemplate, name: e.target.value })
                  }
                  data-testid="input-edit-template-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-template-description">Description</Label>
                <Textarea
                  id="edit-template-description"
                  placeholder="Brief description of this template..."
                  value={editTemplate.description}
                  onChange={(e) =>
                    setEditTemplate({ ...editTemplate, description: e.target.value })
                  }
                  data-testid="input-edit-template-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-template-url">Template URL</Label>
                <Input
                  id="edit-template-url"
                  placeholder="https://docs.google.com/..."
                  value={editTemplate.url}
                  onChange={(e) =>
                    setEditTemplate({ ...editTemplate, url: e.target.value })
                  }
                  data-testid="input-edit-template-url"
                />
                <p className="text-xs text-muted-foreground">
                  Link to Google Docs, Notion, or other document
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditTemplate} data-testid="button-update-template">
                Update Template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Template Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Template</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete "{selectedTemplate?.name}"? This action cannot be undone.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteTemplate} data-testid="button-confirm-delete-template">
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Object.entries(templateTypeLabels).map(([key, label]) => {
          const count = templates.filter((t) => t.type === key).length;
          return (
            <Card
              key={key}
              className={`cursor-pointer hover-elevate ${
                typeFilter === key ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setTypeFilter(typeFilter === key ? "all" : key)}
            >
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-2xl font-bold">{count}</p>
                  </div>
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold">All Templates</CardTitle>
            <div className="relative w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-templates"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTemplates.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No templates found
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Template</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Created By</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTemplates.map((template) => (
                  <TableRow key={template.id} data-testid={`template-row-${template.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{template.name}</span>
                        {template.isDefault && (
                          <Badge variant="secondary" className="text-xs">
                            <Star className="h-3 w-3 mr-1" />
                            Default
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {template.description}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {templateTypeLabels[template.type]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {template.createdBy}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {template.updatedAt}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => window.open(template.url, "_blank")}
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Open Template
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleCopyLink(template.url)}
                          >
                            <Copy className="h-4 w-4 mr-2" />
                            Copy Link
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleEditClick(template)}
                            data-testid={`button-edit-template-${template.id}`}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          {!template.isDefault && (
                            <DropdownMenuItem
                              onClick={() => handleSetDefault(template.id)}
                            >
                              <Star className="h-4 w-4 mr-2" />
                              Set as Default
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => handleDeleteClick(template)}
                            data-testid={`button-delete-template-${template.id}`}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
