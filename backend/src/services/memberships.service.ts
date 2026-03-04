import db from "../config/database.js";
import type { Membership } from "../types/index.js";
import { AppError } from "../types/index.js";

export async function assignMembership(
  memberId: string,
  data: { plan_id: string; start_date: string },
): Promise<Membership> {
  return db.transaction(async (trx) => {
    // Lock the member row to serialize concurrent requests
    const member = await trx("members")
      .where("id", memberId)
      .forUpdate()
      .first();

    if (!member) {
      throw new AppError(404, "Member not found");
    }

    // Check for existing active membership
    const activeMembership = await trx("memberships")
      .where("member_id", memberId)
      .where("status", "active")
      .first();

    if (activeMembership) {
      throw new AppError(409, "Member already has an active membership");
    }

    // Fetch the plan to compute end_date
    const plan = await trx("plans").where("id", data.plan_id).first();
    if (!plan) {
      throw new AppError(404, "Plan not found");
    }

    if (!plan.is_active) {
      throw new AppError(400, "This plan is no longer available");
    }

    // Compute end date
    const startDate = new Date(data.start_date);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + plan.duration_days);

    const [membership] = await trx("memberships")
      .insert({
        member_id: memberId,
        plan_id: data.plan_id,
        start_date: data.start_date,
        end_date: endDate.toISOString().split("T")[0],
        status: "active",
      })
      .returning("*");

    return membership;
  });
}

export async function cancelMembership(
  memberId: string,
  membershipId: string,
): Promise<Membership> {
  return db.transaction(async (trx) => {
    const membership = await trx("memberships")
      .where("id", membershipId)
      .where("member_id", memberId)
      .forUpdate()
      .first();

    if (!membership) {
      throw new AppError(404, "Membership not found");
    }

    if (membership.status !== "active") {
      throw new AppError(400, "Only active memberships can be cancelled");
    }

    const [updated] = await trx("memberships")
      .where("id", membershipId)
      .update({
        status: "cancelled",
        cancelled_at: new Date(),
        updated_at: new Date(),
      })
      .returning("*");

    return updated;
  });
}
