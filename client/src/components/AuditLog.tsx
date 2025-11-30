import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Filter, Shield, Download } from "lucide-react";

type AuditAction =
  | "login"
  | "logout"
  | "create"
  | "update"
  | "delete"
  | "view"
  | "export"
  | "upload";
type AuditOutcome = "success" | "failure" | "denied";

interface AuditEntry {
  id: string;
  timestamp: string;
  subject: {
    id: string;
    name: string;
    role: string;
  };
  action: AuditAction;
  object: {
    type: string;
    id?: string;
    name?: string;
  };
  outcome: AuditOutcome;
  ipAddress: string;
  details?: string;
}

interface AuditLogProps {
  entries: AuditEntry[];
  onExport?: () => void;
}

const actionConfig: Record<AuditAction, { label: string; color: string }> = {
  login: { label: "Login", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  logout: { label: "Logout", color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400" },
  create: { label: "Create", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  update: { label: "Update", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  delete: { label: "Delete", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  view: { label: "View", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  export: { label: "Export", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400" },
  upload: { label: "Upload", color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400" },
};

const outcomeConfig: Record<AuditOutcome, { label: string; variant: "default" | "destructive" | "secondary" }> = {
  success: { label: "Success", variant: "default" },
  failure: { label: "Failed", variant: "destructive" },
  denied: { label: "Denied", variant: "destructive" },
};

export function AuditLog({ entries, onExport }: AuditLogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterAction, setFilterAction] = useState<string>("all");
  const [filterOutcome, setFilterOutcome] = useState<string>("all");

  const filteredEntries = entries.filter((entry) => {
    if (filterAction !== "all" && entry.action !== filterAction) return false;
    if (filterOutcome !== "all" && entry.outcome !== filterOutcome) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        entry.subject.name.toLowerCase().includes(query) ||
        entry.object.type.toLowerCase().includes(query) ||
        entry.object.name?.toLowerCase().includes(query) ||
        entry.details?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg font-semibold">Audit Log</CardTitle>
          </div>
          <Button variant="outline" size="sm" onClick={onExport} data-testid="button-export-audit">
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search audit log..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-audit"
            />
          </div>
          <Select value={filterAction} onValueChange={setFilterAction}>
            <SelectTrigger className="w-[130px]" data-testid="select-filter-action">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              {Object.entries(actionConfig).map(([key, config]) => (
                <SelectItem key={key} value={key}>
                  {config.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterOutcome} onValueChange={setFilterOutcome}>
            <SelectTrigger className="w-[130px]" data-testid="select-filter-outcome">
              <SelectValue placeholder="Outcome" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Outcomes</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="failure">Failed</SelectItem>
              <SelectItem value="denied">Denied</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {filteredEntries.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No audit entries found
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Object</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.map((entry) => {
                const action = actionConfig[entry.action];
                const outcome = outcomeConfig[entry.outcome];

                return (
                  <TableRow key={entry.id} data-testid={`audit-row-${entry.id}`}>
                    <TableCell className="font-mono text-xs">
                      {entry.timestamp}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{entry.subject.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {entry.subject.role}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${action.color}`}
                      >
                        {action.label}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{entry.object.type}</p>
                        {entry.object.name && (
                          <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {entry.object.name}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={outcome.variant}>{outcome.label}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {entry.ipAddress}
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
