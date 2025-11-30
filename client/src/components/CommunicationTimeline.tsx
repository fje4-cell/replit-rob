import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Mail,
  Phone,
  FileText,
  ChevronDown,
  ChevronUp,
  Paperclip,
  Plus,
  Search,
  Filter,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type CommunicationType = "email" | "call" | "note";

interface Communication {
  id: string;
  type: CommunicationType;
  sender: {
    name: string;
    email?: string;
    initials: string;
  };
  recipients?: string[];
  subject?: string;
  body: string;
  timestamp: string;
  attachments?: { name: string; size: string }[];
  tags?: string[];
}

interface CommunicationTimelineProps {
  communications: Communication[];
  onAddCommunication?: () => void;
  onSearch?: (query: string) => void;
}

function CommunicationItem({ comm }: { comm: Communication }) {
  const [expanded, setExpanded] = useState(false);

  const getIcon = (type: CommunicationType) => {
    switch (type) {
      case "email":
        return <Mail className="h-4 w-4" />;
      case "call":
        return <Phone className="h-4 w-4" />;
      case "note":
        return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: CommunicationType) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div
      className="relative pl-6 pb-6 last:pb-0"
      data-testid={`comm-${comm.id}`}
    >
      <div className="absolute left-0 top-0 bottom-0 w-px bg-border" />
      <div className="absolute left-0 top-1.5 -translate-x-1/2 w-3 h-3 rounded-full bg-card border-2 border-primary" />

      <div className="border rounded-md p-4 hover-elevate">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {comm.sender.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-sm">{comm.sender.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {getIcon(comm.type)}
                  <span className="ml-1">{getTypeLabel(comm.type)}</span>
                </Badge>
                {comm.tags?.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
              {comm.subject && (
                <p className="text-sm font-medium mt-1">{comm.subject}</p>
              )}
              {comm.recipients && (
                <p className="text-xs text-muted-foreground">
                  To: {comm.recipients.join(", ")}
                </p>
              )}
            </div>
          </div>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {comm.timestamp}
          </span>
        </div>

        <div className="mt-3">
          <p
            className={`text-sm text-muted-foreground ${
              !expanded ? "line-clamp-2" : ""
            }`}
          >
            {comm.body}
          </p>
          {comm.body.length > 150 && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 h-auto p-0 text-xs"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3 w-3 mr-1" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3 mr-1" />
                  Show more
                </>
              )}
            </Button>
          )}
        </div>

        {comm.attachments && comm.attachments.length > 0 && (
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />
            {comm.attachments.map((att, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                className="h-7 text-xs"
              >
                {att.name} ({att.size})
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function CommunicationTimeline({
  communications,
  onAddCommunication,
  onSearch,
}: CommunicationTimelineProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");

  const filteredComms = communications.filter((comm) => {
    if (filterType !== "all" && comm.type !== filterType) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        comm.sender.name.toLowerCase().includes(query) ||
        comm.subject?.toLowerCase().includes(query) ||
        comm.body.toLowerCase().includes(query)
      );
    }
    return true;
  });

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg font-semibold">
            Communications History
          </CardTitle>
          <Button size="sm" onClick={onAddCommunication} data-testid="button-add-communication">
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search communications..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-communications"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[130px]" data-testid="select-filter-type">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="email">Emails</SelectItem>
              <SelectItem value="call">Calls</SelectItem>
              <SelectItem value="note">Notes</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {filteredComms.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No communications found
          </p>
        ) : (
          <div className="relative">
            {filteredComms.map((comm) => (
              <CommunicationItem key={comm.id} comm={comm} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
