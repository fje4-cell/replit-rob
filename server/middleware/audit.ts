import type { Request, Response, NextFunction } from "express";
import { storage } from "../storage";
import type { InsertAuditLog } from "@shared/schema";

export type AuditAction = 
  | "login" | "logout" | "login_failed"
  | "create" | "read" | "update" | "delete"
  | "export" | "import"
  | "finance_process" | "invoice_create" | "invoice_update"
  | "user_create" | "user_update" | "user_delete" | "password_change"
  | "permission_change" | "role_change"
  | "config_change" | "system_setting";

export type AuditOutcome = "success" | "failure" | "denied" | "error";

export interface AuditContext {
  action: AuditAction;
  objectType: string;
  objectId?: string;
  objectName?: string;
  outcome?: AuditOutcome;
  details?: string;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

export async function createAuditLog(
  req: Request,
  context: AuditContext
): Promise<void> {
  try {
    const user = (req as any).user;
    
    const logEntry: InsertAuditLog = {
      userId: user?.id || null,
      userName: user?.name || "Anonymous",
      userRole: user?.role || "unknown",
      action: context.action,
      objectType: context.objectType,
      objectId: context.objectId || null,
      objectName: context.objectName || null,
      outcome: context.outcome || "success",
      ipAddress: getClientIp(req),
      details: context.details || null,
    };

    await storage.createAuditLog(logEntry);
  } catch (error) {
    console.error("Failed to create audit log:", error);
  }
}

export function auditMiddleware(context: Omit<AuditContext, "outcome">) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const originalJson = res.json.bind(res);
    
    res.json = function(body: any) {
      const outcome: AuditOutcome = res.statusCode >= 400 
        ? (res.statusCode === 403 ? "denied" : "failure")
        : "success";
      
      createAuditLog(req, { ...context, outcome });
      
      return originalJson(body);
    };

    next();
  };
}

export async function auditSecurityEvent(
  req: Request,
  action: AuditAction,
  objectType: string,
  outcome: AuditOutcome,
  details?: string
): Promise<void> {
  await createAuditLog(req, {
    action,
    objectType,
    outcome,
    details,
  });
}

const SENSITIVE_ACTIONS: AuditAction[] = [
  "finance_process",
  "user_delete",
  "permission_change",
  "role_change",
  "config_change",
  "password_change",
];

export function isSensitiveAction(action: AuditAction): boolean {
  return SENSITIVE_ACTIONS.includes(action);
}
