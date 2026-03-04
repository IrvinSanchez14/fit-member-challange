export interface Member {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Plan {
  id: string;
  name: string;
  description: string | null;
  price: number;
  duration_days: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export type MembershipStatus = "active" | "cancelled" | "expired";

export interface Membership {
  id: string;
  member_id: string;
  plan_id: string;
  start_date: string;
  end_date: string;
  cancelled_at: Date | null;
  status: MembershipStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CheckIn {
  id: string;
  member_id: string;
  membership_id: string;
  checked_in_at: Date;
}

export interface MemberSummary extends Member {
  active_membership: (Membership & { plan_name: string }) | null;
  last_check_in: Date | null;
  check_in_count_30d: number;
}

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}
