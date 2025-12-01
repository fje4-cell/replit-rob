import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/contexts/UserContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, LogOut, ChevronDown } from "lucide-react";
import type { User as UserType } from "@shared/schema";

const roleLabels: Record<string, string> = {
  admin: "Admin",
  training_manager: "Training Manager",
  trainer: "Trainer",
  finance: "Finance",
};

const roleColors: Record<string, string> = {
  admin: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  training_manager: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  trainer: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  finance: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
};

export function UserSelector() {
  const { currentUser, setCurrentUserId, logout, isLoading } = useUser();
  
  const { data: users = [] } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <User className="h-4 w-4" />
        <span>Loading...</span>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex items-center gap-2">
        <Select value="" onValueChange={setCurrentUserId}>
          <SelectTrigger className="w-[180px]" data-testid="select-login-user">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <SelectValue placeholder="Sign in as..." />
            </div>
          </SelectTrigger>
          <SelectContent>
            {users.map((user) => (
              <SelectItem key={user.id} value={user.id}>
                <div className="flex items-center gap-2">
                  <span>{user.name}</span>
                  <span className="text-xs text-muted-foreground">
                    ({roleLabels[user.role || ""] || user.role})
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2" data-testid="button-user-menu">
            <User className="h-4 w-4" />
            <span>{currentUser.name}</span>
            <ChevronDown className="h-3 w-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="flex flex-col gap-1">
            <span>{currentUser.name}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {currentUser.email || "No email"}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
            Switch Account
          </DropdownMenuLabel>
          {users.filter(u => u.id !== currentUser.id).map((user) => (
            <DropdownMenuItem 
              key={user.id} 
              onClick={() => setCurrentUserId(user.id)}
              data-testid={`menu-switch-user-${user.id}`}
            >
              <div className="flex items-center justify-between w-full">
                <span>{user.name}</span>
                <Badge 
                  variant="secondary" 
                  className={`text-xs ${roleColors[user.role || ""] || ""}`}
                >
                  {roleLabels[user.role || ""] || user.role}
                </Badge>
              </div>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={logout}
            className="text-red-600 dark:text-red-400"
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Log Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Badge 
        variant="secondary" 
        className={roleColors[currentUser.role] || ""}
        data-testid="badge-user-role"
      >
        {roleLabels[currentUser.role] || currentUser.role}
      </Badge>
    </div>
  );
}
