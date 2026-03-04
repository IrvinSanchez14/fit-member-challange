import { useState, useEffect, useCallback } from "react";
import { api } from "../api/client";
import type { Member } from "../types";
import MemberForm from "../components/MemberForm";
import MemberList from "../components/MemberList";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getMembers(search || undefined);
      setMembers(data);
    } catch (err) {
      console.error("Failed to load members:", err);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchMembers, 300);
    return () => clearTimeout(timer);
  }, [fetchMembers]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Members</h1>
      </div>

      <MemberForm onCreated={fetchMembers} />

      <div>
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded px-3 py-2 text-sm w-full max-w-md"
        />
      </div>

      <MemberList members={members} loading={loading} />
    </div>
  );
}
