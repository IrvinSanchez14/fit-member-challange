import type { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(Object.assign(new Error(err.errors.map((e) => e.message).join(", ")), { statusCode: 400 }));
        return;
      }
      next(err);
    }
  };
}
