import { useState } from "react";
import { api } from "../api/client";

interface Props {
  onCreated: () => void;
}

export default function MemberForm({ onCreated }: Props) {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const formatPhoneNumber = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setForm({ ...form, phone: formatted });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.createMember({
        ...form,
        phone: form.phone || undefined,
      });
      setForm({ first_name: "", last_name: "", email: "", phone: "" });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create member");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg shadow-sm border space-y-3">
      <h2 className="font-semibold text-lg">Add New Member</h2>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <input
          placeholder="First name *"
          value={form.first_name}
          onChange={(e) => setForm({ ...form, first_name: e.target.value })}
          required
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          placeholder="Last name *"
          value={form.last_name}
          onChange={(e) => setForm({ ...form, last_name: e.target.value })}
          required
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          type="email"
          placeholder="Email *"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          placeholder="Phone (optional)"
          value={form.phone}
          onChange={handlePhoneChange}
          className="border rounded px-3 py-2 text-sm"
          maxLength={14}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Creating..." : "Add Member"}
      </button>
    </form>
  );
}
