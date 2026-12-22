import { useCallback, useEffect, useState } from "react";
import { History } from "lucide-react";

import { getAuditLogs } from "../../../services/auditServices";
import { apiMessage, cardClass, ghostBtn, inputClass } from "../../../components/admin/formStyles";

const METHODS = [
  { value: "", label: "All changes" },
  { value: "POST", label: "Created" },
  { value: "PUT", label: "Edited" },
  { value: "PATCH", label: "Status changes" },
  { value: "DELETE", label: "Deleted" },
];

function AdminActivityPage() {
  const [method, setMethod] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setData(await getAuditLogs({ method, page }));
    } catch (e) {
      setError(apiMessage(e, "Could not load the activity log."));
    } finally {
      setLoading(false);
    }
  }, [method, page]);

  useEffect(() => {
    load();
  }, [load]);

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 flex items-center gap-2 text-sm text-[#D95B53]">
          <History size={16} /> Admin Management
        </p>
        <h1 className="text-3xl font-bold">Activity</h1>
        <p className="mt-2 text-sm text-[#B7B8B8]">
          A read-only record of every change made on the platform. Entries are kept for 180 days.
        </p>
      </div>

      <select
        aria-label="Type of change"
        value={method}
        onChange={(e) => {
          setMethod(e.target.value);
          setPage(1);
        }}
        className={`${inputClass} max-w-xs`}
      >
        {METHODS.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>

      {error && (
        <p role="alert" className="text-red-400">
          {error}
        </p>
      )}

      <div className={`${cardClass} overflow-x-auto`}>
        {loading && !data ? (
          <p className="text-[#B7B8B8]">Loading activity...</p>
        ) : items.length === 0 ? (
          <p className="text-[#B7B8B8]">No activity yet.</p>
        ) : (
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead className="text-xs uppercase tracking-wide text-[#B7B8B8]">
              <tr>
                <th className="pb-3 pe-4">When</th>
                <th className="pb-3 pe-4">Who</th>
                <th className="pb-3 pe-4">Action</th>
                <th className="pb-3">Request</th>
              </tr>
            </thead>
            <tbody>
              {items.map((x) => (
                <tr key={x.id} className="border-t border-[#4A4D50] align-top">
                  <td className="py-3 pe-4 whitespace-nowrap">{new Date(x.createdAt).toLocaleString()}</td>
                  <td className="py-3 pe-4">
                    <div className="break-all font-medium">{x.userEmail ?? "—"}</div>
                    <div className="text-xs text-[#B7B8B8]">{x.role ?? ""}</div>
                  </td>
                  <td className="py-3 pe-4">
                    <span className="me-2 rounded bg-[#303336] px-2 py-0.5 text-xs">{x.method}</span>
                    {x.action}
                  </td>
                  <td className="break-all py-3 text-xs text-[#B7B8B8]">{x.path}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data?.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button type="button" className={ghostBtn} disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span className="text-sm text-[#B7B8B8]">
            Page {data.pageNumber} of {data.totalPages}
          </span>
          <button
            type="button"
            className={ghostBtn}
            disabled={page >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminActivityPage;
