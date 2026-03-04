import type { Request, Response, NextFunction } from "express";
import * as membersService from "../services/members.service.js";

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const member = await membersService.createMember(req.body);
    res.status(201).json(member);
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const search = req.query.search as string | undefined;
    const members = await membersService.listMembers(search);
    res.json(members);
  } catch (err) {
    next(err);
  }
}

export async function getSummary(req: Request, res: Response, next: NextFunction) {
  try {
    const summary = await membersService.getMemberSummary(req.params.id as string);
    res.json(summary);
  } catch (err) {
    next(err);
  }
}
