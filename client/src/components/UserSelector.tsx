import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/contexts/UserContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";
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
  const { currentUser, setCurrentUserId, isLoading } = useUser();
  
  const { data: users = [] } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  if (isLoading || users.length === 0) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <User className="h-4 w-4" />
        <span>Loading...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Select value={currentUser?.id || ""} onValueChange={setCurrentUserId}>
        <SelectTrigger className="w-[200px]" data-testid="select-current-user">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <SelectValue placeholder="Select user" />
          </div>
        </SelectTrigger>
        <SelectContent>
          {users.map((user) => (
            <SelectItem key={user.id} value={user.id}>
              <div className="flex items-center justify-between gap-2">
                <span>{user.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {currentUser && (
        <Badge 
          variant="secondary" 
          className={roleColors[currentUser.role] || ""}
          data-testid="badge-user-role"
        >
          {roleLabels[currentUser.role] || currentUser.role}
        </Badge>
      )}
    </div>
  );
}
