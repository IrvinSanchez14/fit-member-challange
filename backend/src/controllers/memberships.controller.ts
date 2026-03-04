import type { Request, Response, NextFunction } from "express";
import * as membershipsService from "../services/memberships.service.js";

export async function assign(req: Request, res: Response, next: NextFunction) {
  try {
    const membership = await membershipsService.assignMembership(req.params.id as string, req.body);
    res.status(201).json(membership);
  } catch (err) {
    next(err);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction) {
  try {
    const membership = await membershipsService.cancelMembership(
      req.params.id as string,
      req.params.mid as string,
    );
    res.json(membership);
  } catch (err) {
    next(err);
  }
}
