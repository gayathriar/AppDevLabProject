import { NextFunction, Request, Response } from "express";
import multer from "multer";
import { QueryFailedError } from "typeorm";
import { ErrorHandler } from "../errors/ErrorHandler";

/** Runs when no route matched. Must be registered after all routes. */
export function notFound(req: Request, res: Response): void {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

/**
 * Central error handler. Express recognises it because it has 4 parameters.
 * Converts known errors to clean JSON and hides internal details for everything else.
 */
export function errorResponse(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  // Errors we threw on purpose
  if (err instanceof ErrorHandler) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // File upload problems (e.g. file too large)
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "Image must be 2 MB or smaller" : err.message;
    res.status(400).json({ error: message });
    return;
  }

  // Malformed JSON body (thrown by express.json())
  if ((err as { type?: string })?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }

  // Database constraint violations (backup for the checks in our services)
  if (err instanceof QueryFailedError) {
    const code = (err as any).driverError?.code as string | undefined;
    if (code === "23505") {
      res.status(409).json({ error: "A record with this value already exists" });
      return;
    }
    if (code === "23514") {
      res.status(400).json({ error: "The data breaks a database rule (check constraint)" });
      return;
    }
    if (code === "23503") {
      res.status(400).json({ error: "A referenced record does not exist" });
      return;
    }
  }

  console.error("Unexpected error:", err);
  res.status(500).json({ error: "Internal server error" });
}
