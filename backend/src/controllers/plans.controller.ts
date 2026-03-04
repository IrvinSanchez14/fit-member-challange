import type { Request, Response, NextFunction } from "express";
import db from "../config/database.js";

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const plans = await db("plans").where("is_active", true).orderBy("price", "asc");
    res.json(plans);
  } catch (err) {
    next(err);
  }
}
