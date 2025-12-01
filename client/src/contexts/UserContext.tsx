import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

type UserRole = "admin" | "training_manager" | "trainer" | "finance";

interface CurrentUser {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
}

interface UserContextType {
  currentUser: CurrentUser | null;
  setCurrentUserId: (userId: string) => void;
  logout: () => void;
  isLoading: boolean;
  canProcessFinance: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const DEFAULT_USER_KEY = "training_app_current_user_id";

export function UserProvider({ children }: { children: ReactNode }) {
  const [currentUserId, setCurrentUserIdState] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem(DEFAULT_USER_KEY);
    }
    return null;
  });

  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const currentUser = currentUserId 
    ? users.find(u => u.id === currentUserId) 
    : null;

  const setCurrentUserId = (userId: string) => {
    setCurrentUserIdState(userId);
    localStorage.setItem(DEFAULT_USER_KEY, userId);
  };

  const logout = () => {
    setCurrentUserIdState(null);
    localStorage.removeItem(DEFAULT_USER_KEY);
  };

  const [hasInitialized, setHasInitialized] = useState(false);

  useEffect(() => {
    if (!hasInitialized && !currentUserId && users.length > 0) {
      const storedUserId = localStorage.getItem(DEFAULT_USER_KEY);
      if (storedUserId) {
        setCurrentUserIdState(storedUserId);
      }
      setHasInitialized(true);
    }
  }, [users, currentUserId, hasInitialized]);

  const userContext: CurrentUser | null = currentUser 
    ? {
        id: currentUser.id,
        name: currentUser.name || "Unknown User",
        role: (currentUser.role as UserRole) || "trainer",
        email: currentUser.email || undefined,
      }
    : null;

  const canProcessFinance = userContext?.role === "admin" || userContext?.role === "finance";

  return (
    <UserContext.Provider 
      value={{ 
        currentUser: userContext, 
        setCurrentUserId, 
        logout,
        isLoading: usersLoading,
        canProcessFinance,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
