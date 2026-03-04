import { Link } from "react-router-dom";
import type { Member } from "../types";

interface Props {
  members: Member[];
  loading: boolean;
}

export default function MemberList({ members, loading }: Props) {
  if (loading) {
    return <p className="text-gray-500 text-sm py-4">Loading members...</p>;
  }

  if (members.length === 0) {
    return <p className="text-gray-500 text-sm py-4">No members found.</p>;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Phone</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Joined</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {members.map((m) => (
            <tr key={m.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-medium">
                {m.first_name} {m.last_name}
              </td>
              <td className="px-4 py-3 text-gray-600">{m.email}</td>
              <td className="px-4 py-3 text-gray-600">{m.phone || "—"}</td>
              <td className="px-4 py-3 text-gray-600">
                {new Date(m.created_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  to={`/members/${m.id}`}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
