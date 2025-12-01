import type { Request, Response, NextFunction } from "express";
import { z } from "zod";

export function validateBody<T extends z.ZodSchema>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    
    if (!result.success) {
      res.status(400).json({
        error: "Invalid request data",
        code: "VALIDATION_ERROR",
        details: result.error.errors.map(e => ({
          path: e.path.join("."),
          message: e.message,
        })),
      });
      return;
    }

    req.body = result.data;
    next();
  };
}

export function validateParams<T extends z.ZodSchema>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);
    
    if (!result.success) {
      res.status(400).json({
        error: "Invalid request parameters",
        code: "VALIDATION_ERROR",
        details: result.error.errors,
      });
      return;
    }

    next();
  };
}

export function validateQuery<T extends z.ZodSchema>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    
    if (!result.success) {
      res.status(400).json({
        error: "Invalid query parameters",
        code: "VALIDATION_ERROR",
        details: result.error.errors,
      });
      return;
    }

    next();
  };
}

export const uuidParamSchema = z.object({
  id: z.string().uuid("Invalid ID format"),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 10000);
}

export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

export const FILE_UPLOAD_LIMITS = {
  maxSize: 10 * 1024 * 1024,
  allowedTypes: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/csv",
    "image/png",
    "image/jpeg",
  ],
  allowedExtensions: [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv", ".png", ".jpg", ".jpeg"],
};

export function validateFileUpload(file: { size: number; mimetype: string; originalname: string }): { valid: boolean; error?: string } {
  if (file.size > FILE_UPLOAD_LIMITS.maxSize) {
    return { valid: false, error: `File size exceeds ${FILE_UPLOAD_LIMITS.maxSize / 1024 / 1024}MB limit` };
  }

  if (!FILE_UPLOAD_LIMITS.allowedTypes.includes(file.mimetype)) {
    return { valid: false, error: "File type not allowed" };
  }

  const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf("."));
  if (!FILE_UPLOAD_LIMITS.allowedExtensions.includes(ext)) {
    return { valid: false, error: "File extension not allowed" };
  }

  return { valid: true };
}
