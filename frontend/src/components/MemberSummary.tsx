import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import type { MemberSummary as MemberSummaryType } from "../types";

dayjs.extend(relativeTime);

interface Props {
  summary: MemberSummaryType;
}

export default function MemberSummary({ summary }: Props) {
  const m = summary.active_membership;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Membership Status */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <h3 className="text-xs font-medium text-gray-500 uppercase mb-1">Membership</h3>
        {m ? (
          <>
            <p className="text-lg font-semibold text-green-700">{m.plan_name}</p>
            <p className="text-xs text-gray-500 mt-1">
              Started: {dayjs(m.start_date).format("MMM D, YYYY")}
            </p>
            <p className="text-xs text-gray-500">
              Ends: {dayjs(m.end_date).format("MMM D, YYYY")} ({dayjs(m.end_date).fromNow()})
            </p>
          </>
        ) : (
          <p className="text-lg font-semibold text-gray-400">No active membership</p>
        )}
      </div>

      {/* Last Check-in */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <h3 className="text-xs font-medium text-gray-500 uppercase mb-1">Last Check-in</h3>
        {summary.last_check_in ? (
          <>
            <p className="text-lg font-semibold text-gray-900">
              {dayjs(summary.last_check_in).fromNow()}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {dayjs(summary.last_check_in).format("MMM D, YYYY h:mm A")}
            </p>
          </>
        ) : (
          <p className="text-lg font-semibold text-gray-900">Never</p>
        )}
      </div>

      {/* 30-day Count */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <h3 className="text-xs font-medium text-gray-500 uppercase mb-1">Check-ins (30 days)</h3>
        <p className="text-3xl font-bold text-gray-900">{summary.check_in_count_30d}</p>
      </div>
    </div>
  );
}
