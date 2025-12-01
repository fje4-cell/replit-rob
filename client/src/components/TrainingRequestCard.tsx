import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Calendar, User, Building2, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TrainingRequest {
  id: string;
  title: string;
  client: string;
  status: "tentative" | "confirmed" | "completed" | "pending" | "in_progress" | "cancelled" | "archived";
  deliveryMode: "Virtual" | "On-site" | "Hybrid";
  startDate: string;
  endDate?: string;
  manager: {
    name: string;
    initials: string;
  };
  stage: string;
}

interface TrainingRequestCardProps {
  request: TrainingRequest;
  onView?: (id: string) => void;
  onEdit?: (id: string) => void;
}

export function TrainingRequestCard({
  request,
  onView,
  onEdit,
}: TrainingRequestCardProps) {
  return (
    <Card
      className="hover-elevate cursor-pointer"
      data-testid={`request-card-${request.id}`}
      onClick={() => onView?.(request.id)}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-muted-foreground">
              {request.id}
            </span>
            <StatusBadge status={request.status} />
          </div>
          <h3 className="font-medium text-base leading-tight truncate">
            {request.title}
          </h3>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" data-testid={`request-menu-${request.id}`}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView?.(request.id)}>
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit?.(request.id)}>
              Edit Request
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Building2 className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="truncate">{request.client}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="truncate">{request.startDate}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {request.deliveryMode}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {request.stage}
          </Badge>
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Avatar className="h-6 w-6">
            <AvatarFallback className="text-xs">
              {request.manager.initials}
            </AvatarFallback>
          </Avatar>
          <span>{request.manager.name}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
