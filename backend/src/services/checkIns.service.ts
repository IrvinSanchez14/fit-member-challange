import db from "../config/database.js";
import type { CheckIn } from "../types/index.js";
import { AppError } from "../types/index.js";

export async function recordCheckIn(memberId: string): Promise<CheckIn> {
  // Verify member exists
  const member = await db("members").where("id", memberId).first();
  if (!member) {
    throw new AppError(404, "Member not found");
  }

  // Verify active membership
  const activeMembership = await db("memberships")
    .where("member_id", memberId)
    .where("status", "active")
    .first();

  if (!activeMembership) {
    throw new AppError(403, "Member does not have an active membership");
  }

  const [checkIn] = await db("check_ins")
    .insert({
      member_id: memberId,
      membership_id: activeMembership.id,
    })
    .returning("*");

  return checkIn;
}
