import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Clock,
  MessageSquare,
} from "lucide-react";

import {
  getAdminMeetings,
  reviewAdminMeeting,
} from "../../../services/adminMeetingServices";

const meetingStatuses = [
  { value: "", label: "All Meetings" },
  { value: "0", label: "Pending" },
  { value: "1", label: "Accepted" },
  { value: "2", label: "Rejected" },
];

const statusStyles = {
  0: "bg-orange-500/15 text-orange-400",
  1: "bg-green-500/15 text-green-400",
  2: "bg-red-500/15 text-red-400",
};

const getStatusLabel = (status) => {
  const item = meetingStatuses.find(
    (statusItem) => statusItem.value === String(status)
  );

  return item?.label || "Unknown";
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AdminMeetingsPage() {
  const [meetings, setMeetings] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("0");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewingId, setReviewingId] = useState(null);

  const [notes, setNotes] = useState({});
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  const fetchMeetings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [pending, accepted, rejected] = await Promise.all([
        getAdminMeetings(0),
        getAdminMeetings(1),
        getAdminMeetings(2),
      ]);

      const allMeetings = [
        ...(Array.isArray(pending) ? pending : []),
        ...(Array.isArray(accepted) ? accepted : []),
        ...(Array.isArray(rejected) ? rejected : []),
      ];

      setMeetings(allMeetings);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load meetings.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  const visibleMeetings =
    selectedStatus === ""
      ? meetings
      : meetings.filter(
          (meeting) => meeting.status === Number(selectedStatus)
        );

  const handleReview = async (meetingId, status) => {
    const action = status === 1 ? "accept" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this meeting?`
    );

    if (!confirmed) return;

    try {
      setReviewingId(meetingId);

      await reviewAdminMeeting(meetingId, {
        status,
        adminNotes: notes[meetingId]?.trim() || null,
      });

      toast.success(
        status === 1
          ? "Meeting accepted successfully."
          : "Meeting rejected successfully."
      );

      setSelectedMeeting(null);

      setNotes((current) => {
        const updated = { ...current };
        delete updated[meetingId];
        return updated;
      });

      await fetchMeetings();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to review meeting."
      );
    } finally {
      setReviewingId(null);
    }
  };

  const pendingCount = meetings.filter(
    (meeting) => meeting.status === 0
  ).length;

  const acceptedCount = meetings.filter(
    (meeting) => meeting.status === 1
  ).length;

  const rejectedCount = meetings.filter(
    (meeting) => meeting.status === 2
  ).length;

  return (
    <div className="min-h-screen bg-[#303336] p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-[#D95B53]">
              Admin Management
            </p>

            <h1 className="text-3xl font-bold">
              Meetings Management
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Review meeting requests proposed by clients.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchMeetings}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-[#4A4D50] px-5 py-3 text-sm font-medium transition hover:bg-[#414447] disabled:opacity-50"
          >
            <RefreshCw size={16} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                Pending
              </p>

              <Clock className="text-orange-400" size={21} />
            </div>

            <p className="mt-2 text-3xl font-bold">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                Accepted
              </p>

              <CheckCircle2 className="text-green-400" size={21} />
            </div>

            <p className="mt-2 text-3xl font-bold">
              {acceptedCount}
            </p>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                Rejected
              </p>

              <XCircle className="text-red-400" size={21} />
            </div>

            <p className="mt-2 text-3xl font-bold">
              {rejectedCount}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
          <h2 className="mb-4 text-lg font-semibold">
            Filter Meetings
          </h2>

          <div className="max-w-sm">
            <label
              htmlFor="meetingStatus"
              className="mb-2 block text-sm text-[#B7B8B8]"
            >
              Meeting Status
            </label>

            <select
              id="meetingStatus"
              value={selectedStatus}
              onChange={(event) =>
                setSelectedStatus(event.target.value)
              }
              className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none focus:border-[#D95B53]"
            >
              {meetingStatuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#4A4D50] bg-[#3A3D40]">
          <div className="border-b border-[#4A4D50] px-6 py-5">
            <h2 className="text-lg font-semibold">
              Meetings
            </h2>

            <p className="mt-1 text-sm text-[#B7B8B8]">
              Showing {visibleMeetings.length} meetings
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-[#B7B8B8]">
              Loading meetings...
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="mb-4 text-red-400">{error}</p>

              <button
                type="button"
                onClick={fetchMeetings}
                className="rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          ) : visibleMeetings.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarDays
                size={40}
                className="mx-auto mb-4 text-[#777B7E]"
              />

              <h3 className="text-lg font-semibold">
                No Meetings Found
              </h3>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                There are no meetings matching this status.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-[#303336] text-sm text-[#B7B8B8]">
                  <tr>
                    <th className="px-6 py-4 font-medium">
                      Meeting
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Project ID
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Client Profile ID
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Proposed At
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Status
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {visibleMeetings.map((meeting) => (
                    <tr
                      key={meeting.id}
                      className="border-t border-[#4A4D50] transition hover:bg-[#414447]"
                    >
                      <td className="px-6 py-5">
                        <p className="font-medium">
                          Meeting #{meeting.id}
                        </p>

                        <p className="mt-1 text-xs text-[#B7B8B8]">
                          Created: {formatDate(meeting.createdAt)}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm">
                        #{meeting.projectId}
                      </td>

                      <td className="px-6 py-5 text-sm">
                        #{meeting.clientProfileId}
                      </td>

                      <td className="px-6 py-5 text-sm text-[#B7B8B8]">
                        {formatDate(meeting.proposedAt)}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[meeting.status] ||
                            "bg-gray-500/15 text-gray-400"
                          }`}
                        >
                          {getStatusLabel(meeting.status)}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedMeeting(meeting)
                          }
                          className="rounded-lg bg-[#D95B53] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedMeeting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
            <div className="my-8 w-full max-w-2xl rounded-2xl border border-[#4A4D50] bg-[#383B3E] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#4A4D50] p-6">
                <div>
                  <p className="text-sm text-[#D95B53]">
                    Meeting Details
                  </p>

                  <h2 className="mt-1 text-2xl font-bold">
                    Meeting #{selectedMeeting.id}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedMeeting(null)}
                  className="rounded-lg px-3 py-2 text-[#B7B8B8] transition hover:bg-white/10 hover:text-white"
                >
                  Close
                </button>
              </div>

              <div className="space-y-5 p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#303336] p-4">
                    <p className="text-xs text-[#B7B8B8]">
                      Project ID
                    </p>

                    <p className="mt-2 font-semibold">
                      #{selectedMeeting.projectId}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#303336] p-4">
                    <p className="text-xs text-[#B7B8B8]">
                      Client Profile ID
                    </p>

                    <p className="mt-2 font-semibold">
                      #{selectedMeeting.clientProfileId}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#303336] p-4">
                    <p className="text-xs text-[#B7B8B8]">
                      Proposed At
                    </p>

                    <p className="mt-2 font-semibold">
                      {formatDate(selectedMeeting.proposedAt)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#303336] p-4">
                    <p className="text-xs text-[#B7B8B8]">
                      Current Status
                    </p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[selectedMeeting.status] ||
                        "bg-gray-500/15 text-gray-400"
                      }`}
                    >
                      {getStatusLabel(selectedMeeting.status)}
                    </span>
                  </div>

                  <div className="rounded-xl bg-[#303336] p-4">
                    <p className="text-xs text-[#B7B8B8]">
                      Created At
                    </p>

                    <p className="mt-2 font-semibold">
                      {formatDate(selectedMeeting.createdAt)}
                    </p>
                  </div>
                </div>

                {selectedMeeting.adminNotes && (
                  <div className="rounded-xl bg-[#303336] p-4">
                    <div className="mb-2 flex items-center gap-2 text-[#B7B8B8]">
                      <MessageSquare size={16} />
                      <p className="text-sm">Admin Notes</p>
                    </div>

                    <p className="text-sm leading-6">
                      {selectedMeeting.adminNotes}
                    </p>
                  </div>
                )}

                {selectedMeeting.status === 0 && (
                  <>
                    <div>
                      <label
                        htmlFor="adminNotes"
                        className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                      >
                        Review Notes
                      </label>

                      <textarea
                        id="adminNotes"
                        rows="4"
                        maxLength={1000}
                        value={notes[selectedMeeting.id] || ""}
                        onChange={(event) =>
                          setNotes((current) => ({
                            ...current,
                            [selectedMeeting.id]: event.target.value,
                          }))
                        }
                        placeholder="Write notes for the client..."
                        className="w-full resize-none rounded-xl border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none placeholder:text-[#777B7E] focus:border-[#D95B53]"
                      />

                      <p className="mt-1 text-right text-xs text-[#777B7E]">
                        {(notes[selectedMeeting.id] || "").length}/1000
                      </p>
                    </div>

                    <div className="flex flex-wrap justify-end gap-3 border-t border-[#4A4D50] pt-5">
                      <button
                        type="button"
                        onClick={() =>
                          handleReview(selectedMeeting.id, 2)
                        }
                        disabled={reviewingId !== null}
                        className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                      >
                        <XCircle size={17} />

                        {reviewingId === selectedMeeting.id
                          ? "Processing..."
                          : "Reject Meeting"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleReview(selectedMeeting.id, 1)
                        }
                        disabled={reviewingId !== null}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle2 size={17} />

                        {reviewingId === selectedMeeting.id
                          ? "Processing..."
                          : "Accept Meeting"}
                      </button>
                    </div>
                  </>
                )}

                {selectedMeeting.status !== 0 && (
                  <div className="rounded-xl border border-[#4A4D50] bg-[#303336] p-4">
                    <p className="text-sm text-[#B7B8B8]">
                      Reviewed At
                    </p>

                    <p className="mt-1 font-medium">
                      {formatDate(selectedMeeting.reviewedAt)}
                    </p>

                    {selectedMeeting.reviewedByUserId && (
                      <>
                        <p className="mt-4 text-sm text-[#B7B8B8]">
                          Reviewed By
                        </p>

                        <p className="mt-1 text-sm font-medium">
                          {selectedMeeting.reviewedByUserId}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminMeetingsPage;