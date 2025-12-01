import type { Request, Response, NextFunction } from "express";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

const RATE_LIMIT_CONFIGS = {
  default: { requests: 100, windowMs: 60 * 1000 },
  auth: { requests: 5, windowMs: 15 * 60 * 1000 },
  sensitive: { requests: 10, windowMs: 60 * 1000 },
} as const;

type RateLimitType = keyof typeof RATE_LIMIT_CONFIGS;

function getClientIdentifier(req: Request): string {
  const userId = (req as any).user?.id;
  if (userId) return `user:${userId}`;
  
  const forwarded = req.headers["x-forwarded-for"];
  const ip = typeof forwarded === "string" 
    ? forwarded.split(",")[0].trim() 
    : req.ip || req.socket.remoteAddress || "unknown";
  
  return `ip:${ip}`;
}

function cleanupExpired(): void {
  const now = Date.now();
  const keys = Array.from(rateLimitStore.keys());
  for (const key of keys) {
    const entry = rateLimitStore.get(key);
    if (entry && entry.resetAt < now) {
      rateLimitStore.delete(key);
    }
  }
}

setInterval(cleanupExpired, 60 * 1000);

export function rateLimit(type: RateLimitType = "default") {
  const config = RATE_LIMIT_CONFIGS[type];

  return (req: Request, res: Response, next: NextFunction): void => {
    const clientId = getClientIdentifier(req);
    const key = `${type}:${clientId}:${req.path}`;
    const now = Date.now();

    let entry = rateLimitStore.get(key);

    if (!entry || entry.resetAt < now) {
      entry = { count: 0, resetAt: now + config.windowMs };
      rateLimitStore.set(key, entry);
    }

    entry.count++;

    res.setHeader("X-RateLimit-Limit", config.requests);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, config.requests - entry.count));
    res.setHeader("X-RateLimit-Reset", Math.ceil(entry.resetAt / 1000));

    if (entry.count > config.requests) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader("Retry-After", retryAfter);
      
      res.status(429).json({
        error: "Too many requests",
        code: "RATE_LIMITED",
        retryAfter,
      });
      return;
    }

    next();
  };
}

export function authRateLimit() {
  return rateLimit("auth");
}

export function sensitiveRateLimit() {
  return rateLimit("sensitive");
}

const failedAttempts = new Map<string, { count: number; lockUntil?: number }>();

export function progressiveBackoff(req: Request): { allowed: boolean; waitSeconds?: number } {
  const clientId = getClientIdentifier(req);
  const key = `backoff:${clientId}`;
  const now = Date.now();
  
  const entry = failedAttempts.get(key);
  
  if (entry?.lockUntil && entry.lockUntil > now) {
    return { allowed: false, waitSeconds: Math.ceil((entry.lockUntil - now) / 1000) };
  }
  
  return { allowed: true };
}

export function recordFailedAttempt(req: Request): void {
  const clientId = getClientIdentifier(req);
  const key = `backoff:${clientId}`;
  
  let entry = failedAttempts.get(key) || { count: 0 };
  entry.count++;
  
  if (entry.count >= 3) {
    const backoffSeconds = Math.min(Math.pow(2, entry.count - 3) * 30, 3600);
    entry.lockUntil = Date.now() + (backoffSeconds * 1000);
  }
  
  failedAttempts.set(key, entry);
}

export function clearFailedAttempts(req: Request): void {
  const clientId = getClientIdentifier(req);
  const key = `backoff:${clientId}`;
  failedAttempts.delete(key);
}
