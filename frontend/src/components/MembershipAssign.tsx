import { useState, useEffect } from "react";
import { api } from "../api/client";
import type { Plan } from "../types";

interface Props {
  memberId: string;
  hasActiveMembership: boolean;
  onAssigned: () => void;
}

export default function MembershipAssign({ memberId, hasActiveMembership, onAssigned }: Props) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getPlans().then(setPlans).catch(console.error);
  }, []);

  const handleAssign = async () => {
    if (!selectedPlan) return;
    setError("");
    setLoading(true);
    try {
      await api.assignMembership(memberId, { plan_id: selectedPlan, start_date: startDate });
      onAssigned();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign membership");
    } finally {
      setLoading(false);
    }
  };

  if (hasActiveMembership) return null;

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border space-y-3">
      <h3 className="font-semibold">Assign Membership</h3>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-3 items-end">
        <div className="flex-1">
          <label className="block text-xs text-gray-500 mb-1">Plan</label>
          <select
            value={selectedPlan}
            onChange={(e) => setSelectedPlan(e.target.value)}
            className="border rounded px-3 py-2 text-sm w-full"
          >
            <option value="">Select a plan...</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — ${p.price}/{p.duration_days === 365 ? "yr" : "mo"}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Start date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          />
        </div>
        <button
          onClick={handleAssign}
          disabled={!selectedPlan || loading}
          className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Assigning..." : "Assign"}
        </button>
      </div>
    </div>
  );
}
