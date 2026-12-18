import { useState } from "react";
import { toast } from "react-toastify";

import {
  updateAdminTask,
  cancelAdminTask,
  getAdminTaskStatusHistory,
} from "../../services/adminTaskServices";

const STATUS = {
  0: "Draft",
  1: "Published",
  2: "Assigned",
  3: "Submitted",
  4: "Revision Requested",
  5: "Completed",
  6: "Cancelled",
};

const toLocalInput = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const apiMessage = (error, fallback) =>
  error.response?.data?.detail ||
  error.response?.data?.title ||
  error.response?.data?.errors?.join?.(", ") ||
  error.response?.data?.message ||
  fallback;

const field =
  "w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm text-[#F3F1ED] outline-none focus:border-[#D95B53]";

/**
 * Edit / cancel a task and read its status history.
 * Uses PUT /admin/tasks/{id}, DELETE /admin/tasks/{id} (cancel) and GET /admin/tasks/{id}/history.
 */
function AdminTaskManagePanel({ task, onChanged }) {
  const closed = task.status === 5 || task.status === 6;

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: task.title || "",
    description: task.description || "",
    rewardAmount: task.rewardAmount ?? "",
    publishedDeadline: toLocalInput(task.publishedDeadline),
  });

  const [reason, setReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const [history, setHistory] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const change = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const startEdit = () => {
    setForm({
      title: task.title || "",
      description: task.description || "",
      rewardAmount: task.rewardAmount ?? "",
      publishedDeadline: toLocalInput(task.publishedDeadline),
    });
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) return toast.error("Title is required.");
    if (!form.description.trim()) return toast.error("Description is required.");
    if (!(Number(form.rewardAmount) > 0))
      return toast.error("Reward must be greater than zero.");
    if (!form.publishedDeadline) return toast.error("Deadline is required.");

    try {
      setSaving(true);
      await updateAdminTask(task.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        rewardAmount: Number(form.rewardAmount),
        publishedDeadline: new Date(form.publishedDeadline).toISOString(),
      });
      toast.success("Task updated.");
      setEditing(false);
      setHistory(null);
      onChanged?.();
    } catch (error) {
      toast.error(apiMessage(error, "Failed to update the task."));
    } finally {
      setSaving(false);
    }
  };

  const cancel = async () => {
    try {
      setCancelling(true);
      await cancelAdminTask(task.id, reason.trim());
      toast.success("Task cancelled.");
      setConfirmCancel(false);
      setReason("");
      setHistory(null);
      onChanged?.();
    } catch (error) {
      // 409: already submitted or completed.
      toast.error(apiMessage(error, "Failed to cancel the task."));
    } finally {
      setCancelling(false);
    }
  };

  const loadHistory = async () => {
    try {
      setLoadingHistory(true);
      const data = await getAdminTaskStatusHistory(task.id);
      setHistory(Array.isArray(data) ? data : data?.data || []);
    } catch (error) {
      toast.error(apiMessage(error, "Failed to load the status history."));
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Manage Task</h2>

        <div className="flex flex-wrap gap-3">
          {!editing && (
            <button
              type="button"
              onClick={startEdit}
              disabled={closed}
              className="rounded-lg border border-[#4A4D50] px-4 py-2 text-sm font-medium transition hover:bg-[#414447] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Edit details
            </button>
          )}
          <button
            type="button"
            onClick={loadHistory}
            disabled={loadingHistory}
            className="rounded-lg border border-[#4A4D50] px-4 py-2 text-sm font-medium transition hover:bg-[#414447] disabled:opacity-50"
          >
            {loadingHistory ? "Loading..." : "Status history"}
          </button>
          <button
            type="button"
            onClick={() => setConfirmCancel(true)}
            disabled={closed || task.status === 3}
            title={
              task.status === 3
                ? "A submitted task cannot be cancelled. Review the submission first."
                : undefined
            }
            className="rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel task
          </button>
        </div>
      </div>

      {closed && (
        <p className="text-sm text-[#B7B8B8]">
          This task is {STATUS[task.status].toLowerCase()} and can no longer be changed.
        </p>
      )}

      {editing && (
        <form onSubmit={save} className="mt-4 space-y-4">
          <div>
            <label className="mb-2 block text-sm text-[#B7B8B8]" htmlFor="tm-title">Title</label>
            <input id="tm-title" name="title" value={form.title} onChange={change} maxLength={200} className={field} />
          </div>
          <div>
            <label className="mb-2 block text-sm text-[#B7B8B8]" htmlFor="tm-desc">Description</label>
            <textarea id="tm-desc" name="description" rows={5} value={form.description} onChange={change} maxLength={4000} className={field} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-[#B7B8B8]" htmlFor="tm-reward">Reward (EGP)</label>
              <input id="tm-reward" name="rewardAmount" type="number" min="0.01" step="0.01" value={form.rewardAmount} onChange={change} className={field} />
            </div>
            <div>
              <label className="mb-2 block text-sm text-[#B7B8B8]" htmlFor="tm-deadline">Deadline</label>
              <input id="tm-deadline" name="publishedDeadline" type="datetime-local" value={form.publishedDeadline} onChange={change} className={field} />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60">
              {saving ? "Saving..." : "Save changes"}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="rounded-lg border border-[#4A4D50] px-5 py-3 text-sm transition hover:bg-[#414447]">
              Discard
            </button>
          </div>
        </form>
      )}

      {confirmCancel && (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/5 p-4">
          <p className="mb-3 text-sm">
            Cancelling keeps the history and money trail, and cannot be undone.
          </p>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            placeholder="Reason (optional)"
            className={`${field} mb-3`}
          />
          <div className="flex gap-3">
            <button type="button" onClick={cancel} disabled={cancelling} className="rounded-lg bg-red-500 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {cancelling ? "Cancelling..." : "Confirm cancel"}
            </button>
            <button type="button" onClick={() => setConfirmCancel(false)} className="rounded-lg border border-[#4A4D50] px-5 py-2.5 text-sm hover:bg-[#414447]">
              Keep task
            </button>
          </div>
        </div>
      )}

      {history && (
        <div className="mt-5">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#B7B8B8]">Status history</h3>
          {history.length === 0 ? (
            <p className="text-sm text-[#B7B8B8]">No status changes recorded.</p>
          ) : (
            <ol className="space-y-2">
              {history.map((h) => (
                <li key={h.id} className="rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">
                      {h.oldStatus == null ? "Created" : STATUS[h.oldStatus]} → {STATUS[h.newStatus]}
                    </span>
                    <span className="text-xs text-[#B7B8B8]">
                      {new Date(h.changedAt).toLocaleString()}
                    </span>
                  </div>
                  {h.notes && <p className="mt-1 text-[#B7B8B8]">{h.notes}</p>}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}

export default AdminTaskManagePanel;
