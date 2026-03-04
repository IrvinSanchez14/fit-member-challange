const API_BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Members
  getMembers: (search?: string) =>
    request<import("../types").Member[]>(`/members${search ? `?search=${encodeURIComponent(search)}` : ""}`),

  getMemberSummary: (id: string) =>
    request<import("../types").MemberSummary>(`/members/${id}`),

  createMember: (data: { email: string; first_name: string; last_name: string; phone?: string }) =>
    request<import("../types").Member>("/members", { method: "POST", body: JSON.stringify(data) }),

  // Plans
  getPlans: () =>
    request<import("../types").Plan[]>("/plans"),

  // Memberships
  assignMembership: (memberId: string, data: { plan_id: string; start_date: string }) =>
    request<import("../types").Membership>(`/members/${memberId}/memberships`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  cancelMembership: (memberId: string, membershipId: string) =>
    request<import("../types").Membership>(`/members/${memberId}/memberships/${membershipId}/cancel`, {
      method: "PATCH",
    }),

  // Check-ins
  recordCheckIn: (memberId: string) =>
    request<import("../types").CheckIn>(`/members/${memberId}/check-ins`, { method: "POST" }),
};
