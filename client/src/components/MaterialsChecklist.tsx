import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Textarea } from "@/components/ui/textarea";
import { Plus, Eye, EyeOff, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type ItemStatus = "not_started" | "ordered" | "shipped" | "completed";
type ItemCategory = "materials" | "logistics" | "shipping" | "print" | "other";

interface ChecklistItem {
  id: string;
  name: string;
  category: ItemCategory;
  status: ItemStatus;
  comments?: string;
  lastUpdated: string;
  updatedBy: string;
}

interface MaterialsChecklistProps {
  items: ChecklistItem[];
  onAddItem?: (item: Partial<ChecklistItem>) => void;
  onUpdateStatus?: (id: string, status: ItemStatus) => void;
  onDeleteItem?: (id: string) => void;
}

const statusConfig: Record<ItemStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
  not_started: { label: "Not Started", variant: "secondary" },
  ordered: { label: "Ordered", variant: "outline" },
  shipped: { label: "Shipped", variant: "default" },
  completed: { label: "Completed", variant: "default" },
};

const categoryLabels: Record<ItemCategory, string> = {
  materials: "Materials",
  logistics: "Logistics",
  shipping: "Shipping",
  print: "Print",
  other: "Other",
};

export function MaterialsChecklist({
  items,
  onAddItem,
  onUpdateStatus,
  onDeleteItem,
}: MaterialsChecklistProps) {
  const [showCompleted, setShowCompleted] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState<Partial<ChecklistItem>>({
    category: "materials",
    status: "not_started",
  });

  const completedCount = items.filter(
    (item) => item.status === "completed" || item.status === "shipped"
  ).length;
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;

  const filteredItems = showCompleted
    ? items
    : items.filter(
        (item) => item.status !== "completed" && item.status !== "shipped"
      );

  const handleAddItem = () => {
    onAddItem?.(newItem);
    setAddDialogOpen(false);
    setNewItem({ category: "materials", status: "not_started" });
  };

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg font-semibold">
            Materials & Logistics
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCompleted(!showCompleted)}
            >
              {showCompleted ? (
                <>
                  <EyeOff className="h-4 w-4 mr-1" />
                  Hide Completed
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-1" />
                  Show All
                </>
              )}
            </Button>
            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="button-add-checklist-item">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Item
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Checklist Item</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="item-name">Item Name</Label>
                    <Input
                      id="item-name"
                      placeholder="e.g., Participant Guides"
                      value={newItem.name || ""}
                      onChange={(e) =>
                        setNewItem({ ...newItem, name: e.target.value })
                      }
                      data-testid="input-item-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="item-category">Category</Label>
                    <Select
                      value={newItem.category}
                      onValueChange={(value: ItemCategory) =>
                        setNewItem({ ...newItem, category: value })
                      }
                    >
                      <SelectTrigger data-testid="select-item-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(categoryLabels).map(([key, label]) => (
                          <SelectItem key={key} value={key}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="item-comments">Comments (optional)</Label>
                    <Textarea
                      id="item-comments"
                      placeholder="Tracking #, vendor notes, etc."
                      value={newItem.comments || ""}
                      onChange={(e) =>
                        setNewItem({ ...newItem, comments: e.target.value })
                      }
                      data-testid="input-item-comments"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddItem} data-testid="button-save-item">
                    Add Item
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">
              {completedCount} of {items.length} completed
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>

      <CardContent>
        {filteredItems.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            {showCompleted ? "No checklist items yet" : "All items completed"}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40px]" />
                <TableHead>Item</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Comments</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="w-[60px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => {
                const isComplete =
                  item.status === "completed" || item.status === "shipped";
                const status = statusConfig[item.status];

                return (
                  <TableRow key={item.id} data-testid={`checklist-item-${item.id}`}>
                    <TableCell>
                      <Checkbox
                        checked={isComplete}
                        onCheckedChange={(checked) => {
                          onUpdateStatus?.(
                            item.id,
                            checked ? "completed" : "not_started"
                          );
                        }}
                      />
                    </TableCell>
                    <TableCell
                      className={isComplete ? "line-through text-muted-foreground" : "font-medium"}
                    >
                      {item.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {categoryLabels[item.category]}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={item.status}
                        onValueChange={(value: ItemStatus) =>
                          onUpdateStatus?.(item.id, value)
                        }
                      >
                        <SelectTrigger className="h-8 w-[130px]">
                          <Badge variant={status.variant} className="text-xs">
                            {status.label}
                          </Badge>
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(statusConfig).map(([key, config]) => (
                            <SelectItem key={key} value={key}>
                              {config.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      {item.comments ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-sm text-muted-foreground truncate max-w-[150px] block cursor-help">
                              {item.comments.substring(0, 30)}...
                            </span>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-[300px]">
                            {item.comments}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <div>{item.lastUpdated}</div>
                      <div>by {item.updatedBy}</div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => onDeleteItem?.(item.id)}
                          >
                            Delete
                          </DropdownMenuItem>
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
