import type { Request, Response, NextFunction } from "express";
import crypto from "crypto";

export function securityHeaders(req: Request, res: Response, next: NextFunction): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  next();
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  const session = (req as any).session;
  
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    if (session && !session.csrfToken) {
      session.csrfToken = generateCsrfToken();
    }
    if (session?.csrfToken) {
      res.setHeader("X-CSRF-Token", session.csrfToken);
    }
    return next();
  }

  if (!req.path.startsWith("/api/") || req.path.startsWith("/api/auth/")) {
    return next();
  }

  const tokenFromHeader = req.headers["x-csrf-token"] as string;
  const tokenFromBody = req.body?._csrf;
  const providedToken = tokenFromHeader || tokenFromBody;

  if (session && (!session.csrfToken || providedToken !== session.csrfToken)) {
    res.status(403).json({
      error: "Invalid or missing CSRF token",
      code: "CSRF_INVALID",
    });
    return;
  }

  next();
}

export function idempotencyCheck(req: Request, res: Response, next: NextFunction): void {
  const idempotencyKey = req.headers["idempotency-key"] as string;
  
  if (!idempotencyKey) {
    return next();
  }

  const session = (req as any).session;
  if (!session) {
    return next();
  }
  
  if (!session.idempotencyKeys) {
    session.idempotencyKeys = {};
  }

  const existingResponse = session.idempotencyKeys[idempotencyKey];
  if (existingResponse) {
    res.status(existingResponse.status).json(existingResponse.body);
    return;
  }

  const originalJson = res.json.bind(res);
  res.json = function(body: any) {
    session.idempotencyKeys[idempotencyKey] = {
      status: res.statusCode,
      body,
      createdAt: Date.now(),
    };

    const oneHour = 60 * 60 * 1000;
    const now = Date.now();
    for (const key of Object.keys(session.idempotencyKeys)) {
      if (now - session.idempotencyKeys[key].createdAt > oneHour) {
        delete session.idempotencyKeys[key];
      }
    }

    return originalJson(body);
  };

  next();
}

export function sanitizeErrorResponse(err: any, req: Request, res: Response, next: NextFunction): void {
  const status = err.status || err.statusCode || 500;
  
  const isProduction = process.env.NODE_ENV === "production";
  
  const safeMessage = status >= 500 
    ? "An internal error occurred"
    : err.message || "An error occurred";

  const response: Record<string, any> = {
    error: safeMessage,
    code: err.code || "ERROR",
  };

  if (!isProduction && err.stack) {
    response.stack = err.stack;
  }

  res.status(status).json(response);
}

export function preventEnumeration(entityType: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const originalJson = res.json.bind(res);
    
    res.json = function(body: any) {
      if (res.statusCode === 404 || res.statusCode === 401) {
        return originalJson({
          error: "Access denied",
          code: "ACCESS_DENIED",
        });
      }
      return originalJson(body);
    };

    next();
  };
}
