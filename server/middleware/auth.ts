import type { Request, Response, NextFunction } from "express";
import { storage } from "../storage";
import type { User } from "@shared/schema";

export type UserRole = "admin" | "training_manager" | "trainer" | "finance";

declare global {
  namespace Express {
    interface Request {
      user?: User;
      sessionData?: {
        userId?: string;
        csrfToken?: string;
        lastReauthAt?: number;
        idempotencyKeys?: Record<string, { status: number; body: any; createdAt: number }>;
      };
    }
  }
}

export interface AuthenticatedRequest extends Request {
  user: User;
}

const PUBLIC_ROUTES = [
  "/api/health",
  "/api/auth/login",
  "/api/auth/logout",
];

const isPublicRoute = (path: string): boolean => {
  return PUBLIC_ROUTES.some(route => path === route || path.startsWith(route));
};

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (isPublicRoute(req.path)) {
    return next();
  }

  if (!req.path.startsWith("/api/")) {
    return next();
  }

  const session = (req as any).session;
  
  if (!session?.userId) {
    res.status(401).json({ 
      error: "Authentication required",
      code: "UNAUTHENTICATED" 
    });
    return;
  }

  try {
    const user = await storage.getUser(session.userId);
    
    if (!user) {
      session?.destroy?.(() => {});
      res.status(401).json({ 
        error: "Session invalid",
        code: "SESSION_INVALID" 
      });
      return;
    }

    if (user.status !== "active") {
      res.status(403).json({ 
        error: "Account is not active",
        code: "ACCOUNT_INACTIVE" 
      });
      return;
    }

    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
      res.status(403).json({ 
        error: "Account is temporarily locked",
        code: "ACCOUNT_LOCKED" 
      });
      return;
    }

    req.user = user;
    req.sessionData = session;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(500).json({ 
      error: "Authentication error",
      code: "AUTH_ERROR" 
    });
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ 
        error: "Authentication required",
        code: "UNAUTHENTICATED" 
      });
      return;
    }

    const userRole = req.user.role as UserRole;
    
    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({ 
        error: "Insufficient permissions",
        code: "FORBIDDEN" 
      });
      return;
    }

    next();
  };
}

export function requireReauth(action: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const session = (req as any).session;
    const now = Date.now();
    const reauthWindow = 5 * 60 * 1000;
    
    if (!session?.lastReauthAt || (now - session.lastReauthAt) > reauthWindow) {
      res.status(403).json({
        error: "Re-authentication required for this action",
        code: "REAUTH_REQUIRED",
        action
      });
      return;
    }

    next();
  };
}

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  admin: 4,
  training_manager: 3,
  finance: 2,
  trainer: 1,
};

export function requireMinRole(minRole: UserRole) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ 
        error: "Authentication required",
        code: "UNAUTHENTICATED" 
      });
      return;
    }

    const userRoleLevel = ROLE_HIERARCHY[req.user.role as UserRole] || 0;
    const requiredLevel = ROLE_HIERARCHY[minRole];

    if (userRoleLevel < requiredLevel) {
      res.status(403).json({ 
        error: "Insufficient permissions",
        code: "FORBIDDEN" 
      });
      return;
    }

    next();
  };
}

export function extractUserFromHeader(req: Request, res: Response, next: NextFunction): void {
  const userId = req.headers["x-user-id"] as string;
  
  if (userId) {
    storage.getUser(userId).then(user => {
      if (user) {
        req.user = user;
      }
      next();
    }).catch(() => next());
  } else {
    next();
  }
}
