import db from "../config/database.js";
import type { Member, MemberSummary } from "../types/index.js";
import { AppError } from "../types/index.js";

export async function createMember(data: {
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
}): Promise<Member> {
  const existing = await db("members").where("email", data.email).first();
  if (existing) {
    throw new AppError(409, "A member with this email already exists");
  }

  const [member] = await db("members").insert(data).returning("*");
  return member;
}

export async function listMembers(search?: string): Promise<Member[]> {
  const query = db("members").orderBy("created_at", "desc");

  if (search) {
    const term = `%${search}%`;
    query.where(function () {
      this.whereILike("first_name", term)
        .orWhereILike("last_name", term)
        .orWhereILike("email", term);
    });
  }

  return query;
}

export async function getMemberById(id: string): Promise<Member> {
  const member = await db("members").where("id", id).first();
  if (!member) {
    throw new AppError(404, "Member not found");
  }
  return member;
}

export async function getMemberSummary(id: string): Promise<MemberSummary> {
  const member = await getMemberById(id);

  // Active membership with plan name
  const activeMembership = await db("memberships")
    .join("plans", "plans.id", "memberships.plan_id")
    .where("memberships.member_id", id)
    .where("memberships.status", "active")
    .select("memberships.*", "plans.name as plan_name")
    .first();

  // Last check-in
  const lastCheckIn = await db("check_ins")
    .where("member_id", id)
    .orderBy("checked_in_at", "desc")
    .first();

  // Check-in count in last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [{ count }] = await db("check_ins")
    .where("member_id", id)
    .where("checked_in_at", ">=", thirtyDaysAgo)
    .count("id as count");

  return {
    ...member,
    active_membership: activeMembership || null,
    last_check_in: lastCheckIn?.checked_in_at || null,
    check_in_count_30d: Number(count),
  };
}
