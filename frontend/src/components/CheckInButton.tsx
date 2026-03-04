import { useState } from "react";
import { api } from "../api/client";

interface Props {
  memberId: string;
  hasActiveMembership: boolean;
  onCheckIn: () => void;
  onError: (error: string) => void;
  onSuccess: () => void;
}

export default function CheckInButton({ memberId, hasActiveMembership, onCheckIn, onError, onSuccess }: Props) {
  const [loading, setLoading] = useState(false);

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      await api.recordCheckIn(memberId);
      onSuccess();
      onCheckIn();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Check-in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleCheckIn}
      disabled={!hasActiveMembership || loading}
      className="bg-indigo-600 text-white px-6 py-2 rounded text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      title={!hasActiveMembership ? "Requires an active membership" : ""}
    >
      {loading ? "Checking in..." : "Check In"}
    </button>
  );
}
