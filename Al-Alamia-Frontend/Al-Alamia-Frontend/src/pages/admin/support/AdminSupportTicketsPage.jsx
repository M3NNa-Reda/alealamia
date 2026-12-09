import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Headset,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Send,
  MessageCircle,
  User,
  Ticket,
  Download,
  Paperclip,
} from "lucide-react";

import {
  getAllSupportTickets,
  getSupportTicketDetails,
  replyToSupportTicket,
  updateSupportTicketStatus,
  downloadSupportFile,
} from "../../../services/supportServices";

const statusOptions = [
  { value: "", label: "All Tickets" },
  { value: "0", label: "Open" },
  { value: "1", label: "In Progress" },
  { value: "2", label: "Closed" },
];

const priorityOptions = [
  { value: 0, label: "Low" },
  { value: 1, label: "Medium" },
  { value: 2, label: "High" },
  { value: 3, label: "Urgent" },
];

const statusConfig = {
  0: {
    label: "Open",
    className: "bg-orange-500/15 text-orange-400",
  },
  1: {
    label: "In Progress",
    className: "bg-blue-500/15 text-blue-400",
  },
  2: {
    label: "Closed",
    className: "bg-green-500/15 text-green-400",
  },
};

const priorityConfig = {
  0: {
    label: "Low",
    className: "bg-gray-500/15 text-gray-400",
  },
  1: {
    label: "Medium",
    className: "bg-blue-500/15 text-blue-400",
  },
  2: {
    label: "High",
    className: "bg-orange-500/15 text-orange-400",
  },
  3: {
    label: "Urgent",
    className: "bg-red-500/15 text-red-400",
  },
};

const normalizeEnum = (value) => {
  if (typeof value === "number") return value;

  const normalized = String(value || "").toLowerCase().replace(/[\s_-]/g, "");

  const values = {
    open: 0,
    inprogress: 1,
    closed: 2,
    low: 0,
    medium: 1,
    high: 2,
    urgent: 3,
  };

  return values[normalized] ?? -1;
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

function AdminSupportTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [downloadingFileId, setDownloadingFileId] = useState(null);

  const closeTicketDetails = () => {
    setSelectedTicket(null);
    setReplyText("");
  };

  useEffect(() => {
    if (!selectedTicket) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeTicketDetails();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedTicket]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllSupportTickets();

      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load support tickets.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const visibleTickets =
    selectedStatus === ""
      ? tickets
      : tickets.filter(
          (ticket) =>
            normalizeEnum(ticket.status) === Number(selectedStatus)
        );

  const openTicketDetails = async (ticketId) => {
    try {
      setDetailsLoading(true);
      setSelectedTicket(null);
      setReplyText("");

      const data = await getSupportTicketDetails(ticketId);

      setSelectedTicket(data);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to load ticket details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim()) {
      toast.error("Please write your reply first.");
      return;
    }

    if (replyText.trim().length > 4000) {
      toast.error("Reply cannot exceed 4000 characters.");
      return;
    }

    try {
      setSending(true);

      await replyToSupportTicket(selectedTicket.id, {
        messageText: replyText.trim(),
        fileIds: [],
      });

      toast.success("Your reply has been sent.");

      setReplyText("");

      const updatedDetails = await getSupportTicketDetails(
        selectedTicket.id
      );

      setSelectedTicket(updatedDetails);

      await fetchTickets();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to send reply."
      );
    } finally {
      setSending(false);
    }
  };

  const handleDownloadAttachment = async (fileId) => {
    try {
      setDownloadingFileId(fileId);

      const blob = await downloadSupportFile(selectedTicket.id, fileId);
      const fileUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = `support-attachment-${fileId}`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        window.URL.revokeObjectURL(fileUrl);
      }, 1000);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to download attachment."
      );
    } finally {
      setDownloadingFileId(null);
    }
  };

  const handleStatusUpdate = async (status) => {
    try {
      setUpdating(true);

      await updateSupportTicketStatus(selectedTicket.id, {
        status: Number(status),
      });

      toast.success("Ticket status updated successfully.");

      const updatedDetails = await getSupportTicketDetails(
        selectedTicket.id
      );

      setSelectedTicket(updatedDetails);

      await fetchTickets();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to update ticket status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handlePriorityUpdate = async (priority) => {
    try {
      setUpdating(true);

      await updateSupportTicketStatus(selectedTicket.id, {
        status: normalizeEnum(selectedTicket.status),
        priority: Number(priority),
      });

      toast.success("Ticket priority updated successfully.");

      const updatedDetails = await getSupportTicketDetails(
        selectedTicket.id
      );

      setSelectedTicket(updatedDetails);

      await fetchTickets();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to update ticket priority."
      );
    } finally {
      setUpdating(false);
    }
  };

  const openCount = tickets.filter(
    (ticket) => normalizeEnum(ticket.status) === 0
  ).length;

  const inProgressCount = tickets.filter(
    (ticket) => normalizeEnum(ticket.status) === 1
  ).length;

  const closedCount = tickets.filter(
    (ticket) => normalizeEnum(ticket.status) === 2
  ).length;

  const isSelectedTicketClosed =
    selectedTicket && normalizeEnum(selectedTicket.status) === 2;

  return (
    <div className="min-h-screen bg-[#303336] p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-[#D95B53]">
              Admin Management
            </p>

            <h1 className="text-3xl font-bold">
              Support Tickets
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Manage support requests and communicate with users.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchTickets}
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
                Open Tickets
              </p>
              <Clock className="text-orange-400" size={21} />
            </div>

            <p className="mt-2 text-3xl font-bold">
              {openCount}
            </p>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                In Progress
              </p>
              <AlertCircle className="text-blue-400" size={21} />
            </div>

            <p className="mt-2 text-3xl font-bold">
              {inProgressCount}
            </p>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                Closed Tickets
              </p>
              <CheckCircle2 className="text-green-400" size={21} />
            </div>

            <p className="mt-2 text-3xl font-bold">
              {closedCount}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
          <h2 className="mb-4 text-lg font-semibold">
            Filter Tickets
          </h2>

          <div className="max-w-sm">
            <label
              htmlFor="ticketStatus"
              className="mb-2 block text-sm text-[#B7B8B8]"
            >
              Ticket Status
            </label>

            <select
              id="ticketStatus"
              value={selectedStatus}
              onChange={(event) =>
                setSelectedStatus(event.target.value)
              }
              className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none focus:border-[#D95B53]"
            >
              {statusOptions.map((status) => (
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
              All Support Tickets
            </h2>

            <p className="mt-1 text-sm text-[#B7B8B8]">
              Showing {visibleTickets.length} tickets
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-[#B7B8B8]">
              Loading support tickets...
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="mb-4 text-red-400">{error}</p>

              <button
                type="button"
                onClick={fetchTickets}
                className="rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          ) : visibleTickets.length === 0 ? (
            <div className="p-12 text-center">
              <Ticket
                size={40}
                className="mx-auto mb-4 text-[#777B7E]"
              />

              <h3 className="text-lg font-semibold">
                No Support Tickets Found
              </h3>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                There are no tickets matching this status.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#303336] text-sm text-[#B7B8B8]">
                  <tr>
                    <th className="px-6 py-4 font-medium">Ticket</th>
                    <th className="px-6 py-4 font-medium">Created By</th>
                    <th className="px-6 py-4 font-medium">Priority</th>
                    <th className="px-6 py-4 font-medium">Created At</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleTickets.map((ticket) => {
                    const status = normalizeEnum(ticket.status);
                    const priority = normalizeEnum(ticket.priority);

                    return (
                      <tr
                        key={ticket.id}
                        className="border-t border-[#4A4D50] transition hover:bg-[#414447]"
                      >
                        <td className="px-6 py-5">
                          <p className="font-medium">
                            {ticket.subject}
                          </p>

                          <p className="mt-1 text-xs text-[#B7B8B8]">
                            Ticket #{ticket.id}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="max-w-[180px] truncate text-xs text-[#B7B8B8]">
                            {ticket.createdByUserId}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                              priorityConfig[priority]?.className ||
                              "bg-gray-500/15 text-gray-400"
                            }`}
                          >
                            {priorityConfig[priority]?.label || "Unknown"}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-[#B7B8B8]">
                          {formatDate(ticket.createdAt)}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                              statusConfig[status]?.className ||
                              "bg-gray-500/15 text-gray-400"
                            }`}
                          >
                            {statusConfig[status]?.label || "Unknown"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <button
                            type="button"
                            onClick={() =>
                              openTicketDetails(ticket.id)
                            }
                            className="rounded-lg bg-[#D95B53] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {detailsLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <p className="text-lg font-medium">Loading ticket details...</p>
        </div>
      )}

      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeTicketDetails();
            }
          }}
        >
          <div className="my-8 w-full max-w-3xl rounded-2xl border border-[#4A4D50] bg-[#383B3E] shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between rounded-t-2xl border-b border-[#4A4D50] bg-[#383B3E] p-6">
              <div>
                <p className="text-sm text-[#D95B53]">
                  Support Ticket Details
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  Ticket #{selectedTicket.id}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeTicketDetails}
                aria-label="Close ticket details"
                title="Close"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#303336] text-[#B7B8B8] transition hover:border-[#D95B53]/40 hover:bg-[#D95B53]/15 hover:text-[#F08077]"
              >
                <X size={23} strokeWidth={2.5} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <h3 className="text-xl font-semibold">
                  {selectedTicket.subject}
                </h3>

                <p className="mt-2 text-sm text-[#B7B8B8]">
                  Created: {formatDate(selectedTicket.createdAt)}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#303336] p-4">
                  <div className="flex items-center gap-2 text-[#B7B8B8]">
                    <User size={16} />
                    <p className="text-sm">Created By User ID</p>
                  </div>

                  <p className="mt-2 break-all text-sm font-medium">
                    {selectedTicket.createdByUserId}
                  </p>
                </div>

                <div className="rounded-xl bg-[#303336] p-4">
                  <div className="flex items-center gap-2 text-[#B7B8B8]">
                    <MessageCircle size={16} />
                    <p className="text-sm">Priority</p>
                  </div>

                  <select
                    value={normalizeEnum(selectedTicket.priority)}
                    disabled={updating || isSelectedTicketClosed}
                    onChange={(event) =>
                      handlePriorityUpdate(event.target.value)
                    }
                    className="mt-2 w-full rounded-lg border border-[#4A4D50] bg-[#383B3E] px-3 py-2 text-sm outline-none focus:border-[#D95B53] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {priorityOptions.map((priority) => (
                      <option key={priority.value} value={priority.value}>
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-[#303336] p-4">
                <label
                  htmlFor="adminTicketStatus"
                  className="mb-2 block text-sm text-[#B7B8B8]"
                >
                  Ticket Status
                </label>

                <select
                  id="adminTicketStatus"
                  value={normalizeEnum(selectedTicket.status)}
                  disabled={updating || isSelectedTicketClosed}
                  onChange={(event) =>
                    handleStatusUpdate(event.target.value)
                  }
                  className="w-full rounded-lg border border-[#4A4D50] bg-[#383B3E] px-3 py-2 text-sm outline-none focus:border-[#D95B53] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {statusOptions
                    .filter((status) => status.value !== "")
                    .map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                </select>
              </div>

              {isSelectedTicketClosed && (
                <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                  This ticket is closed. Its status and priority can no longer be changed.
                </div>
              )}

              <div>
                <div className="mb-4 flex items-center gap-2">
                  <MessageCircle size={19} className="text-[#D95B53]" />
                  <h3 className="text-lg font-semibold">
                    Conversation
                  </h3>
                </div>

                <div className="max-h-80 space-y-4 overflow-y-auto rounded-xl bg-[#303336] p-4">
                  {selectedTicket.messages?.length ? (
                    selectedTicket.messages.map((message) => {
                      const isAdmin =
                        message.senderUserId !==
                        selectedTicket.createdByUserId;

                      return (
                        <div
                          key={message.id}
                          className={`flex ${
                            isAdmin ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-xl p-4 ${
                              isAdmin
                                ? "bg-[#D95B53]/20"
                                : "bg-[#414447]"
                            }`}
                          >
                            <p className="mb-2 text-xs font-semibold text-[#D95B53]">
                              {isAdmin ? "Support Team" : "Client"}
                            </p>

                            <p className="whitespace-pre-wrap break-words text-sm leading-6">
                              {message.messageText}
                            </p>

                            {message.files?.length > 0 && (
                              <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                                <p className="flex items-center gap-2 text-xs font-semibold text-[#B7B8B8]">
                                  <Paperclip size={14} />
                                  Attachments ({message.files.length})
                                </p>

                                {message.files.map((file) => (
                                  <div
                                    key={`${message.id}-${file.fileId}`}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-black/10 px-3 py-2"
                                  >
                                    <span className="text-xs text-[#E1E1E1]">
                                      Attachment #{file.fileId}
                                    </span>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDownloadAttachment(file.fileId)
                                      }
                                      disabled={downloadingFileId === file.fileId}
                                      className="flex items-center gap-2 rounded-md bg-[#D95B53] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#c94e47] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                      <Download size={14} />
                                      {downloadingFileId === file.fileId
                                        ? "Downloading..."
                                        : "Download"}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            <p className="mt-2 text-right text-xs text-[#A7A9AB]">
                              {formatDate(message.sentAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="py-6 text-center text-sm text-[#B7B8B8]">
                      No messages found.
                    </p>
                  )}
                </div>
              </div>

              {!isSelectedTicketClosed && (
                <div className="border-t border-[#4A4D50] pt-5">
                  <label
                    htmlFor="adminReply"
                    className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                  >
                    Reply to User
                  </label>

                  <textarea
                    id="adminReply"
                    rows="4"
                    maxLength={4000}
                    value={replyText}
                    onChange={(event) =>
                      setReplyText(event.target.value)
                    }
                    placeholder="Write your response to the user..."
                    className="w-full resize-none rounded-xl border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none placeholder:text-[#777B7E] focus:border-[#D95B53]"
                  />

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#777B7E]">
                      {replyText.length}/4000
                    </p>

                    <button
                      type="button"
                      onClick={handleReply}
                      disabled={sending || !replyText.trim()}
                      className="flex items-center gap-2 rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c94e47] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Send size={16} />
                      {sending ? "Sending..." : "Send Reply"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminSupportTicketsPage;