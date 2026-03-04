import type { Request, Response, NextFunction } from "express";
import { AppError } from "../types/index.js";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateUUID(...paramNames: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    for (const name of paramNames) {
      const value = req.params[name] as string;
      if (!value || !UUID_REGEX.test(value)) {
        next(new AppError(400, `Invalid ${name}: must be a valid UUID`));
        return;
      }
    }
    next();
  };
}
