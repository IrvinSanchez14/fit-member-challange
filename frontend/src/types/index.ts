export interface Member {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: string;
  name: string;
  description: string | null;
  price: string;
  duration_days: number;
  is_active: boolean;
}

export interface Membership {
  id: string;
  member_id: string;
  plan_id: string;
  start_date: string;
  end_date: string;
  cancelled_at: string | null;
  status: "active" | "cancelled" | "expired";
  created_at: string;
  updated_at: string;
  plan_name?: string;
}

export interface CheckIn {
  id: string;
  member_id: string;
  membership_id: string;
  checked_in_at: string;
}

export interface MemberSummary extends Member {
  active_membership: (Membership & { plan_name: string }) | null;
  last_check_in: string | null;
  check_in_count_30d: number;
}
