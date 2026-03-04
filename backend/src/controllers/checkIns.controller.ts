import type { Request, Response, NextFunction } from "express";
import * as checkInsService from "../services/checkIns.service.js";

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const checkIn = await checkInsService.recordCheckIn(req.params.id as string);
    res.status(201).json(checkIn);
  } catch (err) {
    next(err);
  }
}
