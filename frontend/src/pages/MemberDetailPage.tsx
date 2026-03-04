import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client";
import type { MemberSummary as MemberSummaryType } from "../types";
import MemberSummary from "../components/MemberSummary";
import MembershipAssign from "../components/MembershipAssign";
import CheckInButton from "../components/CheckInButton";

export default function MemberDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [summary, setSummary] = useState<MemberSummaryType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [checkInError, setCheckInError] = useState("");
  const [checkInSuccess, setCheckInSuccess] = useState(false);

  const fetchSummary = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.getMemberSummary(id);
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load member");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handleCancel = async () => {
    if (!summary?.active_membership || !id) return;
    if (!window.confirm("Are you sure you want to cancel this membership?")) return;
    setCancelLoading(true);
    try {
      await api.cancelMembership(id, summary.active_membership.id);
      fetchSummary();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to cancel");
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!summary) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/" className="text-blue-600 hover:text-blue-800 text-sm">
          &larr; Back
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">
          {summary.first_name} {summary.last_name}
        </h1>
      </div>

      <div className="text-sm text-gray-500">
        {summary.email} {summary.phone ? `| ${summary.phone}` : ""}
      </div>

      <MemberSummary summary={summary} />

      <div className="space-y-2">
        <div className="flex items-center gap-4">
          <CheckInButton
            memberId={summary.id}
            hasActiveMembership={!!summary.active_membership}
            onCheckIn={fetchSummary}
            onError={(err) => {
              setCheckInError(err);
              setCheckInSuccess(false);
            }}
            onSuccess={() => {
              setCheckInSuccess(true);
              setCheckInError("");
              setTimeout(() => setCheckInSuccess(false), 2000);
            }}
          />

          {summary.active_membership && (
            <button
              onClick={handleCancel}
              disabled={cancelLoading}
              className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 disabled:opacity-50"
            >
              {cancelLoading ? "Cancelling..." : "Cancel Membership"}
            </button>
          )}
        </div>
        {checkInError && <p className="text-red-600 text-sm">{checkInError}</p>}
        {checkInSuccess && <p className="text-green-600 text-sm">Checked in!</p>}
      </div>

      <MembershipAssign
        memberId={summary.id}
        hasActiveMembership={!!summary.active_membership}
        onAssigned={fetchSummary}
      />
    </div>
  );
}
