import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Headset,
  Plus,
  RefreshCw,
  Ticket,
  Clock3,
  AlertCircle,
  X,
  Send,
  MessageCircle,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

import {
  getMySupportTickets,
  createSupportTicket,
  getSupportTicketDetails,
  replyToSupportTicket,
  closeSupportTicket,
} from "../../services/supportServices";

const priorities = [
  { label: "Low", value: 0 },
  { label: "Medium", value: 1 },
  { label: "High", value: 2 },
  { label: "Urgent", value: 3 },
];

const statusConfig = {
  0: {
    label: "Open",
    className: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  },
  1: {
    label: "In Progress",
    className: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },
  2: {
    label: "Closed",
    className: "bg-white/[0.06] text-[#B7B8B8] border-white/10",
  },
};

const priorityConfig = {
  0: { label: "Low", className: "text-[#B7B8B8]" },
  1: { label: "Medium", className: "text-blue-400" },
  2: { label: "High", className: "text-amber-400" },
  3: { label: "Urgent", className: "text-[#F08077]" },
};

function normalizeEnum(value) {
  if (typeof value === "number") return value;

  const values = {
    Open: 0,
    InProgress: 1,
    "In Progress": 1,
    Closed: 2,
    Low: 0,
    Medium: 1,
    High: 2,
    Urgent: 3,
  };

  return values[value] ?? Number(value);
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function SupportTicketsPageContent() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);

  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [ticketDetails, setTicketDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [closingTicket, setClosingTicket] = useState(false);

  const [formData, setFormData] = useState({
    subject: "",
    priority: 1,
    initialMessage: "",
  });

  const fetchTickets = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await getMySupportTickets();
      setTickets(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load support tickets:", error);
      toast.error("Failed to load support tickets.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTicketDetails = async (ticketId) => {
    setDetailsLoading(true);
    setTicketDetails(null);

    try {
      const data = await getSupportTicketDetails(ticketId);
      setTicketDetails(data);
    } catch (error) {
      console.error("Failed to load ticket details:", error);
      toast.error("Failed to load ticket details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleOpenTicket = (ticketId) => {
    setSelectedTicketId(ticketId);
    setReplyText("");
    fetchTicketDetails(ticketId);
  };

  const handleCloseDetails = () => {
    setSelectedTicketId(null);
    setTicketDetails(null);
    setReplyText("");
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "priority" ? Number(value) : value,
    }));
  };

  const handleCreateTicket = async (event) => {
    event.preventDefault();

    if (!formData.subject.trim() || !formData.initialMessage.trim()) {
      toast.error("Please complete all required fields.");
      return;
    }

    setCreating(true);

    try {
      await createSupportTicket({
        subject: formData.subject.trim(),
        priority: formData.priority,
        initialMessage: formData.initialMessage.trim(),
      });

      toast.success("Support ticket created successfully.");

      setFormData({
        subject: "",
        priority: 1,
        initialMessage: "",
      });

      setShowCreateModal(false);
      await fetchTickets();
    } catch (error) {
      console.error("Failed to create support ticket:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        "Failed to create support ticket.";

      toast.error(message);
    } finally {
      setCreating(false);
    }
  };

  const handleSendReply = async (event) => {
    event.preventDefault();

    if (!replyText.trim() || !selectedTicketId) {
      return;
    }

    setSendingReply(true);

    try {
      await replyToSupportTicket(selectedTicketId, {
        messageText: replyText.trim(),
        fileIds: [],
      });

      toast.success("Your reply has been sent.");
      setReplyText("");

      await fetchTicketDetails(selectedTicketId);
      await fetchTickets(true);
    } catch (error) {
      console.error("Failed to send reply:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        "Failed to send your reply.";

      toast.error(message);
    } finally {
      setSendingReply(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!selectedTicketId) return;

    const confirmed = window.confirm(
      "Are you sure you want to close this support ticket?"
    );

    if (!confirmed) return;

    setClosingTicket(true);

    try {
      await closeSupportTicket(selectedTicketId);

      toast.success("Support ticket closed successfully.");

      await fetchTicketDetails(selectedTicketId);
      await fetchTickets(true);
    } catch (error) {
      console.error("Failed to close support ticket:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        "Failed to close support ticket.";

      toast.error(message);
    } finally {
      setClosingTicket(false);
    }
  };

  const normalizedStatus = ticketDetails
    ? normalizeEnum(ticketDetails.status)
    : null;

  const isTicketClosed = normalizedStatus === 2;

  return (
    <div className="min-h-screen bg-[#303234] px-5 py-8 text-[#F3F1ED] md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D95B53]/20 bg-[#D95B53]/10 text-[#F08077]">
                <Headset size={22} />
              </div>

              <div>
                <h1 className="text-2xl font-bold">Support Center</h1>
                <p className="mt-1 text-sm text-[#AEB0B1]">
                  Get help from our support team.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchTickets(true)}
              disabled={refreshing}
              className="flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-[#D0D0CE] transition hover:bg-white/[0.08] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="flex h-11 items-center gap-2 rounded-xl bg-[#D95B53] px-4 text-sm font-semibold text-white transition hover:bg-[#C94D46]"
            >
              <Plus size={17} />
              New Ticket
            </button>
          </div>
        </div>

        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#383B3E] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">Total Tickets</p>
              <Ticket size={19} className="text-[#D95B53]" />
            </div>
            <p className="mt-3 text-3xl font-bold">{tickets.length}</p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#383B3E] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">Open Tickets</p>
              <Clock3 size={19} className="text-blue-400" />
            </div>
            <p className="mt-3 text-3xl font-bold">
              {
                tickets.filter(
                  (ticket) => normalizeEnum(ticket.status) === 0
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#383B3E] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">In Progress</p>
              <AlertCircle size={19} className="text-amber-400" />
            </div>
            <p className="mt-3 text-3xl font-bold">
              {
                tickets.filter(
                  (ticket) => normalizeEnum(ticket.status) === 1
                ).length
              }
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#383B3E]">
          <div className="border-b border-white/[0.08] px-6 py-5">
            <h2 className="font-bold">My Support Tickets</h2>
            <p className="mt-1 text-xs text-[#AEB0B1]">
              View and manage your support requests.
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RefreshCw
                size={25}
                className="animate-spin text-[#D95B53]"
              />
              <p className="mt-4 text-sm text-[#B7B8B8]">
                Loading your tickets...
              </p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.05] text-[#85898C]">
                <Headset size={30} />
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                No support tickets yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-[#AEB0B1]">
                If you need help, create a support ticket and our team will
                get back to you.
              </p>

              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94D46]"
              >
                <Plus size={17} />
                Create Your First Ticket
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {tickets.map((ticket) => {
                const status =
                  statusConfig[normalizeEnum(ticket.status)] ||
                  statusConfig[0];

                const priority =
                  priorityConfig[normalizeEnum(ticket.priority)] ||
                  priorityConfig[1];

                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => handleOpenTicket(ticket.id)}
                    className="flex w-full flex-col gap-4 px-6 py-5 text-left transition hover:bg-white/[0.04] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#F08077]">
                        <Ticket size={19} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#F3F1ED]">
                          {ticket.subject}
                        </h3>

                        <p className="mt-1 text-xs text-[#85898C]">
                          Ticket #{ticket.id} · Created{" "}
                          {formatDate(ticket.createdAt)}
                        </p>

                        <p
                          className={`mt-2 text-xs font-semibold ${priority.className}`}
                        >
                          {priority.label} Priority
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 sm:shrink-0">
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${status.className}`}
                      >
                        {status.label}
                      </span>

                      <ArrowLeft
                        size={17}
                        className="rotate-180 text-[#85898C]"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#383B3E] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold">Create Support Ticket</h2>
                <p className="mt-1 text-xs text-[#AEB0B1]">
                  Tell us how we can help you.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-2 text-[#B7B8B8] transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-medium text-[#E4E2DE]"
                >
                  Subject
                </label>

                <input
                  id="subject"
                  name="subject"
                  type="text"
                  maxLength={200}
                  required
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="What do you need help with?"
                  className="w-full rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#777B7E] focus:border-[#D95B53]/60"
                />

                <p className="mt-1 text-right text-[11px] text-[#85898C]">
                  {formData.subject.length}/200
                </p>
              </div>

              <div>
                <label
                  htmlFor="priority"
                  className="mb-2 block text-sm font-medium text-[#E4E2DE]"
                >
                  Priority
                </label>

                <select
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm text-white outline-none transition focus:border-[#D95B53]/60"
                >
                  {priorities.map((priority) => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="initialMessage"
                  className="mb-2 block text-sm font-medium text-[#E4E2DE]"
                >
                  Describe Your Issue
                </label>

                <textarea
                  id="initialMessage"
                  name="initialMessage"
                  rows={5}
                  maxLength={4000}
                  required
                  value={formData.initialMessage}
                  onChange={handleInputChange}
                  placeholder="Explain your issue in detail..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-[#777B7E] focus:border-[#D95B53]/60"
                />

                <p className="mt-1 text-right text-[11px] text-[#85898C]">
                  {formData.initialMessage.length}/4000
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={creating}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-[#D0D0CE] transition hover:bg-white/[0.05] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94D46] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creating ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                  {creating ? "Creating..." : "Create Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTicketId !== null && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-auto flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#383B3E] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#F08077]">
                  <MessageCircle size={20} />
                </div>

                <div>
                  <h2 className="font-bold">Ticket Details</h2>
                  <p className="mt-1 text-xs text-[#AEB0B1]">
                    Ticket #{selectedTicketId}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseDetails}
                className="rounded-lg p-2 text-[#B7B8B8] transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex flex-1 flex-col items-center justify-center py-20">
                <RefreshCw
                  size={26}
                  className="animate-spin text-[#D95B53]"
                />
                <p className="mt-4 text-sm text-[#B7B8B8]">
                  Loading ticket details...
                </p>
              </div>
            ) : ticketDetails ? (
              <>
                <div className="flex-1 space-y-5 overflow-y-auto p-6">
                  <div className="rounded-xl border border-white/[0.08] bg-[#303234] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold">
                          {ticketDetails.subject}
                        </h3>

                        <p className="mt-2 text-xs text-[#85898C]">
                          Created {formatDateTime(ticketDetails.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                          statusConfig[normalizedStatus]?.className ||
                          statusConfig[0].className
                        }`}
                      >
                        {statusConfig[normalizedStatus]?.label || "Open"}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-4 border-t border-white/[0.08] pt-4">
                      <p
                        className={`text-xs font-semibold ${
                          priorityConfig[
                            normalizeEnum(ticketDetails.priority)
                          ]?.className || "text-[#B7B8B8]"
                        }`}
                      >
                        Priority:{" "}
                        {priorityConfig[
                          normalizeEnum(ticketDetails.priority)
                        ]?.label || "Medium"}
                      </p>

                      {ticketDetails.closedAt && (
                        <p className="text-xs text-[#85898C]">
                          Closed: {formatDateTime(ticketDetails.closedAt)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-4 flex items-center gap-2">
                      <MessageCircle
                        size={18}
                        className="text-[#F08077]"
                      />
                      <h3 className="font-semibold">Conversation</h3>
                    </div>

                    <div className="space-y-4">
                      {ticketDetails.messages?.length > 0 ? (
                        ticketDetails.messages.map((message) => {
                          const isOwnerMessage =
                            message.senderUserId ===
                            ticketDetails.createdByUserId;

                          return (
                            <div
                              key={message.id}
                              className={`flex ${
                                isOwnerMessage
                                  ? "justify-end"
                                  : "justify-start"
                              }`}
                            >
                              <div
                                className={`max-w-[90%] rounded-2xl border p-4 sm:max-w-[80%] ${
                                  isOwnerMessage
                                    ? "border-[#D95B53]/20 bg-[#D95B53]/10"
                                    : "border-white/[0.08] bg-[#45494C]"
                                }`}
                              >
                                <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                                  <span
                                    className={`text-xs font-bold ${
                                      isOwnerMessage
                                        ? "text-[#F08077]"
                                        : "text-blue-300"
                                    }`}
                                  >
                                    {isOwnerMessage
                                      ? "You"
                                      : "Support Team"}
                                  </span>

                                  <span className="text-[10px] text-[#85898C]">
                                    {formatDateTime(message.sentAt)}
                                  </span>
                                </div>

                                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#E4E2DE]">
                                  {message.messageText}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                          <MessageCircle
                            size={25}
                            className="mx-auto text-[#85898C]"
                          />
                          <p className="mt-3 text-sm text-[#AEB0B1]">
                            No messages found.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {isTicketClosed && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
                      <CheckCircle2
                        size={20}
                        className="shrink-0 text-emerald-400"
                      />
                      <p className="text-sm text-emerald-300">
                        This ticket is closed. You can no longer send replies.
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 bg-[#343739] p-5">
                  {!isTicketClosed && (
                    <form onSubmit={handleSendReply}>
                      <label
                        htmlFor="replyText"
                        className="mb-2 block text-sm font-medium text-[#E4E2DE]"
                      >
                        Your Reply
                      </label>

                      <textarea
                        id="replyText"
                        rows={3}
                        maxLength={4000}
                        required
                        value={replyText}
                        onChange={(event) =>
                          setReplyText(event.target.value)
                        }
                        placeholder="Write your message to the support team..."
                        className="w-full resize-y rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-[#777B7E] focus:border-[#D95B53]/60"
                      />

                      <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="button"
                          onClick={handleCloseTicket}
                          disabled={closingTicket || sendingReply}
                          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-[#D0D0CE] transition hover:bg-white/[0.05] disabled:opacity-50"
                        >
                          {closingTicket ? (
                            <RefreshCw
                              size={15}
                              className="animate-spin"
                            />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                          Close Ticket
                        </button>

                        <button
                          type="submit"
                          disabled={sendingReply || !replyText.trim()}
                          className="flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C94D46] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {sendingReply ? (
                            <RefreshCw
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Send size={16} />
                          )}
                          {sendingReply ? "Sending..." : "Send Reply"}
                        </button>
                      </div>
                    </form>
                  )}

                  {isTicketClosed && (
                    <button
                      type="button"
                      onClick={handleCloseDetails}
                      className="w-full rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-[#D0D0CE] transition hover:bg-white/[0.05]"
                    >
                      Close Window
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="p-10 text-center">
                <p className="text-sm text-[#B7B8B8]">
                  Could not load ticket details.
                </p>
                <button
                  type="button"
                  onClick={() => fetchTicketDetails(selectedTicketId)}
                  className="mt-4 rounded-xl bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SupportTicketsPageContent;