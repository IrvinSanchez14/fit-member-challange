import type { Request, Response, NextFunction } from "express";
import { AppError } from "../types/index.js";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // Postgres unique constraint violation
  if ((err as any).code === "23505") {
    res.status(409).json({ error: "Resource already exists or constraint violated" });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
}
