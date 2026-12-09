import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import {
  CalendarDays,
  Clock,
  ShieldBan,
  History,
  Plus,
  RefreshCw,
  Wallet,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

import {
  getFreelancerDetails,
  approveFreelancer,
  rejectFreelancer,
  updateFreelancerSkillLevel,
} from "../../../services/adminFreelancerServices";

import {
  createFreelancerBlock,
  getFreelancerActiveBlocks,
  getFreelancerBlockHistory,
} from "../../../services/freelancerBlockServices";

import {
  getAdminFreelancerFinanceSummary,
  getAdminFreelancerLedger,
} from "../../../services/adminFinanceServices";

const formatLocalDateTime = (date) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatMoney = (amount) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "0.00";

  return `${value.toLocaleString("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
};

const getTransactionType = (entryType) => {
  if (entryType === 0 || entryType === "Earning") {
    return "Earning";
  }

  if (entryType === 1 || entryType === "Deduction") {
    return "Deduction";
  }

  return "Unknown";
};

function FreelancerDetailsPage() {
  const { id } = useParams();
  const location = useLocation();

  const backPath = location.state?.from || "/admin/freelancers";
  const backLabel =
    location.state?.fromLabel || "Pending Freelancers";

  const [freelancer, setFreelancer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const [activeBlocks, setActiveBlocks] = useState([]);
  const [blockHistory, setBlockHistory] = useState([]);
  const [blocksLoading, setBlocksLoading] = useState(true);
  const [blockProcessing, setBlockProcessing] = useState(false);

  const [financeSummary, setFinanceSummary] = useState(null);
  const [financeLedger, setFinanceLedger] = useState([]);
  const [financeLoading, setFinanceLoading] = useState(true);
  const [financeError, setFinanceError] = useState("");

  const [blockForm, setBlockForm] = useState({
    reason: "",
    taskId: "",
    startedAt: formatLocalDateTime(new Date()),
    endsAt: formatLocalDateTime(
      new Date(Date.now() + 24 * 60 * 60 * 1000)
    ),
  });

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getFreelancerDetails(id);
      setFreelancer(data);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load freelancer details.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fetchBlocks = async () => {
    try {
      setBlocksLoading(true);

      const [active, history] = await Promise.all([
        getFreelancerActiveBlocks(id),
        getFreelancerBlockHistory(id),
      ]);

      setActiveBlocks(Array.isArray(active) ? active : []);
      setBlockHistory(Array.isArray(history) ? history : []);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to load freelancer block information."
      );
    } finally {
      setBlocksLoading(false);
    }
  };

  const fetchFinance = async () => {
    try {
      setFinanceLoading(true);
      setFinanceError("");

      const [summary, ledger] = await Promise.all([
        getAdminFreelancerFinanceSummary(Number(id)),
        getAdminFreelancerLedger(Number(id)),
      ]);

      setFinanceSummary(summary || null);
      setFinanceLedger(Array.isArray(ledger) ? ledger : []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load freelancer financial information.";

      setFinanceError(message);
      toast.error(message);
    } finally {
      setFinanceLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
    fetchBlocks();
    fetchFinance();
  }, [id]);

  const handleDecision = async (action) => {
    const confirmed = window.confirm(
      action === "approve"
        ? "Are you sure you want to approve this freelancer?"
        : "Are you sure you want to reject this freelancer?"
    );

    if (!confirmed) return;

    try {
      setProcessing(true);

      if (action === "approve") {
        await approveFreelancer(id);
        toast.success("Freelancer approved successfully.");
      } else {
        await rejectFreelancer(id);
        toast.success("Freelancer rejected successfully.");
      }

      await fetchDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed.");
    } finally {
      setProcessing(false);
    }
  };

  const handleSkillLevelChange = async (skillId, proficiencyLevel) => {
    try {
      await updateFreelancerSkillLevel(
        id,
        skillId,
        Number(proficiencyLevel)
      );

      toast.success("Skill level updated successfully.");
      await fetchDetails();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update skill level."
      );
    }
  };

  const handleBlockFormChange = (e) => {
    const { name, value } = e.target;

    setBlockForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateBlock = async (e) => {
    e.preventDefault();

    if (!blockForm.reason.trim()) {
      toast.error("Please enter a block reason.");
      return;
    }

    if (
      !blockForm.startedAt ||
      !blockForm.endsAt ||
      new Date(blockForm.endsAt) <= new Date(blockForm.startedAt)
    ) {
      toast.error("Block end date must be after start date.");
      return;
    }

    try {
      setBlockProcessing(true);

      await createFreelancerBlock({
        freelancerProfileId: Number(id),
        taskId: blockForm.taskId.trim()
          ? Number(blockForm.taskId)
          : null,
        reason: blockForm.reason.trim(),
        startedAt: new Date(blockForm.startedAt).toISOString(),
        endsAt: new Date(blockForm.endsAt).toISOString(),
      });

      toast.success("Freelancer blocked successfully.");

      setBlockForm({
        reason: "",
        taskId: "",
        startedAt: formatLocalDateTime(new Date()),
        endsAt: formatLocalDateTime(
          new Date(Date.now() + 24 * 60 * 60 * 1000)
        ),
      });

      await fetchBlocks();
    } catch (err) {
      const errors = err.response?.data?.errors;

      toast.error(
        (Array.isArray(errors) && errors.join(" ")) ||
          err.response?.data?.message ||
          "Failed to create freelancer block."
      );
    } finally {
      setBlockProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#303336] text-[#B7B8B8]">
        Loading freelancer details...
      </div>
    );
  }

  if (error || !freelancer) {
    return (
      <div className="min-h-screen bg-[#303336] p-8 text-center text-[#F3F1ED]">
        <Link
          to={backPath}
          className="mb-6 inline-flex text-sm text-[#D95B53] hover:underline"
        >
          ← Back to {backLabel}
        </Link>

        <p className="mb-5 text-red-400">
          {error || "Freelancer not found."}
        </p>

        <button
          onClick={fetchDetails}
          className="rounded-lg bg-[#D95B53] px-5 py-3 font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#303336] p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to={backPath}
          className="mb-6 inline-flex text-sm text-[#D95B53] hover:underline"
        >
          ← Back to {backLabel}
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm text-[#D95B53]">
            Admin Management
          </p>

          <h1 className="text-3xl font-bold">
            Freelancer Details
          </h1>

          <p className="mt-2 text-sm text-[#B7B8B8]">
            Review freelancer information, skills, and account restrictions.
          </p>
        </div>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <h2 className="mb-6 text-xl font-semibold">
            Personal Information
          </h2>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">Full Name</p>
              <p className="font-medium">
                {freelancer.fullName || "—"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">Email</p>
              <p className="font-medium">
                {freelancer.email || "—"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">Title</p>
              <p className="font-medium">
                {freelancer.title || "—"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">Track</p>
              <p className="font-medium">
                {freelancer.trackName || "—"}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-sm text-[#B7B8B8]">About</p>
            <p className="leading-7">
              {freelancer.about || "No description provided."}
            </p>
          </div>
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <h2 className="mb-6 text-xl font-semibold">
            Skills
          </h2>

          {freelancer.skills?.length ? (
            <div className="space-y-4">
              {freelancer.skills.map((skill) => (
                <div
                  key={skill.skillId}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#4A4D50] p-4"
                >
                  <p className="font-medium">{skill.skillName}</p>

                  <select
                    value={
                      skill.proficiencyLevel === "Beginner"
                        ? 1
                        : skill.proficiencyLevel === "Intermediate"
                          ? 2
                          : 3
                    }
                    onChange={(e) =>
                      handleSkillLevelChange(
                        skill.skillId,
                        e.target.value
                      )
                    }
                    className="rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-2 text-sm text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                  >
                    <option value={1}>Beginner</option>
                    <option value={2}>Intermediate</option>
                    <option value={3}>Advanced</option>
                  </select>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#B7B8B8]">
              No skills added.
            </p>
          )}
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Wallet className="text-[#D95B53]" size={23} />
              <div>
                <h2 className="text-xl font-semibold">
                  Financial Overview
                </h2>
                <p className="mt-1 text-sm text-[#B7B8B8]">
                  Freelancer earnings and financial transactions.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchFinance}
              disabled={financeLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-[#4A4D50] px-4 py-2 text-sm text-[#B7B8B8] transition hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={financeLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {financeLoading ? (
            <p className="py-6 text-center text-sm text-[#B7B8B8]">
              Loading financial information...
            </p>
          ) : financeError ? (
            <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-5 text-center">
              <p className="mb-3 text-sm text-red-400">
                {financeError}
              </p>

              <button
                type="button"
                onClick={fetchFinance}
                className="rounded-lg bg-[#D95B53] px-5 py-2 text-sm font-semibold text-white hover:bg-[#c64d46]"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div className="mb-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm text-[#B7B8B8]">
                      Total Earnings
                    </p>
                    <TrendingUp size={20} className="text-green-400" />
                  </div>

                  <p className="text-xl font-bold text-green-400">
                    {formatMoney(financeSummary?.totalEarnings)}
                  </p>
                </div>

                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm text-[#B7B8B8]">
                      Total Deductions
                    </p>
                    <TrendingDown size={20} className="text-red-400" />
                  </div>

                  <p className="text-xl font-bold text-red-400">
                    {formatMoney(financeSummary?.totalDeductions)}
                  </p>
                </div>

                <div className="rounded-xl border border-[#D95B53]/20 bg-[#D95B53]/5 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm text-[#B7B8B8]">
                      Net Balance
                    </p>
                    <Wallet size={20} className="text-[#D95B53]" />
                  </div>

                  <p className="text-xl font-bold text-[#D95B53]">
                    {formatMoney(financeSummary?.netBalance)}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#4A4D50] pt-6">
                <h3 className="mb-5 text-lg font-semibold">
                  Financial Transactions
                </h3>

                {financeLedger.length ? (
                  <div className="space-y-3">
                    {financeLedger.map((transaction) => {
                      const transactionType = getTransactionType(
                        transaction.entryType
                      );

                      const isEarning =
                        transactionType === "Earning";

                      return (
                        <div
                          key={transaction.id}
                          className="rounded-lg border border-[#4A4D50] p-4"
                        >
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                  isEarning
                                    ? "bg-green-500/10 text-green-400"
                                    : transactionType === "Deduction"
                                      ? "bg-red-500/10 text-red-400"
                                      : "bg-gray-500/10 text-gray-300"
                                }`}
                              >
                                {transactionType}
                              </span>

                              <span className="text-xs text-[#B7B8B8]">
                                Transaction #{transaction.id}
                              </span>
                            </div>

                            <p
                              className={`font-bold ${
                                isEarning
                                  ? "text-green-400"
                                  : transactionType === "Deduction"
                                    ? "text-red-400"
                                    : "text-[#F3F1ED]"
                              }`}
                            >
                              {formatMoney(transaction.amount)}
                            </p>
                          </div>

                          <p className="mb-3 text-sm leading-6">
                            {transaction.reason || "No reason provided."}
                          </p>

                          <div className="grid gap-2 text-xs text-[#B7B8B8] sm:grid-cols-2">
                            <p>
                              Task ID: {transaction.taskId ?? "—"}
                            </p>
                            <p>
                              Date: {formatDate(transaction.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-lg border border-[#4A4D50] p-5 text-center text-sm text-[#B7B8B8]">
                    No financial transactions found.
                  </p>
                )}
              </div>
            </>
          )}
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-6 flex items-center gap-3">
            <ShieldBan className="text-[#D95B53]" size={22} />
            <div>
              <h2 className="text-xl font-semibold">
                Freelancer Restrictions
              </h2>
              <p className="mt-1 text-sm text-[#B7B8B8]">
                Create and review temporary freelancer blocks.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateBlock} className="space-y-5">
            <h3 className="font-semibold">Create New Block</h3>

            <div>
              <label className="mb-2 block text-sm text-[#B7B8B8]">
                Block Reason
              </label>
              <textarea
                name="reason"
                value={blockForm.reason}
                onChange={handleBlockFormChange}
                maxLength={1000}
                required
                rows={3}
                placeholder="Explain why this freelancer is being blocked..."
                className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] p-3 text-sm outline-none focus:border-[#D95B53]"
              />
              <p className="mt-1 text-right text-xs text-[#B7B8B8]">
                {blockForm.reason.length}/1000
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#B7B8B8]">
                Task ID (Optional)
              </label>
              <input
                type="number"
                min="1"
                name="taskId"
                value={blockForm.taskId}
                onChange={handleBlockFormChange}
                placeholder="Leave empty for a general block"
                className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none focus:border-[#D95B53]"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm text-[#B7B8B8]">
                  <CalendarDays size={16} />
                  Start Date
                </label>
                <input
                  type="datetime-local"
                  name="startedAt"
                  value={blockForm.startedAt}
                  onChange={handleBlockFormChange}
                  required
                  className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-3 py-3 text-sm outline-none focus:border-[#D95B53]"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm text-[#B7B8B8]">
                  <Clock size={16} />
                  End Date
                </label>
                <input
                  type="datetime-local"
                  name="endsAt"
                  value={blockForm.endsAt}
                  onChange={handleBlockFormChange}
                  required
                  className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-3 py-3 text-sm outline-none focus:border-[#D95B53]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={blockProcessing}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D95B53] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#c64d46] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={17} />
              {blockProcessing ? "Creating Block..." : "Create Block"}
            </button>
          </form>

          <div className="my-8 border-t border-[#4A4D50]" />

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-semibold">
              <ShieldBan size={18} className="text-red-400" />
              Active Blocks
            </h3>

            <button
              type="button"
              onClick={fetchBlocks}
              disabled={blocksLoading}
              className="inline-flex items-center gap-2 text-sm text-[#B7B8B8] transition hover:text-white disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          {blocksLoading ? (
            <p className="text-sm text-[#B7B8B8]">
              Loading block information...
            </p>
          ) : activeBlocks.length ? (
            <div className="space-y-3">
              {activeBlocks.map((block) => (
                <div
                  key={block.id}
                  className="rounded-lg border border-red-500/30 bg-red-500/5 p-4"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-400">
                      Active Block
                    </span>
                    <span className="text-xs text-[#B7B8B8]">
                      Block #{block.id}
                    </span>
                  </div>

                  <p className="mb-3 text-sm leading-6">
                    {block.reason}
                  </p>

                  <div className="grid gap-2 text-xs text-[#B7B8B8] sm:grid-cols-2">
                    <p>Start: {formatDate(block.startedAt)}</p>
                    <p>End: {formatDate(block.endsAt)}</p>
                    <p>
                      Task: {block.taskId ?? "General block"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-[#4A4D50] p-4 text-sm text-[#B7B8B8]">
              This freelancer has no active blocks.
            </p>
          )}

          <div className="my-8 border-t border-[#4A4D50]" />

          <h3 className="mb-5 flex items-center gap-2 font-semibold">
            <History size={18} className="text-[#D95B53]" />
            Block History
          </h3>

          {blocksLoading ? (
            <p className="text-sm text-[#B7B8B8]">
              Loading block history...
            </p>
          ) : blockHistory.length ? (
            <div className="space-y-3">
              {blockHistory.map((block) => (
                <div
                  key={block.id}
                  className="rounded-lg border border-[#4A4D50] p-4"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium">
                      Block #{block.id}
                    </span>
                    <span className="text-xs text-[#B7B8B8]">
                      {new Date(block.endsAt) < new Date()
                        ? "Expired"
                        : "Scheduled / Active"}
                    </span>
                  </div>

                  <p className="mb-3 text-sm leading-6">
                    {block.reason}
                  </p>

                  <div className="grid gap-2 text-xs text-[#B7B8B8] sm:grid-cols-2">
                    <p>Start: {formatDate(block.startedAt)}</p>
                    <p>End: {formatDate(block.endsAt)}</p>
                    <p>
                      Task: {block.taskId ?? "General block"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-[#4A4D50] p-4 text-sm text-[#B7B8B8]">
              No previous blocks found.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <p className="mb-3 text-sm text-[#B7B8B8]">
            Freelancer Approval Status
          </p>

          {freelancer.approvalStatus === 1 ? (
            <p className="text-lg font-semibold text-green-400">
              Approved
            </p>
          ) : freelancer.approvalStatus === 2 ? (
            <p className="text-lg font-semibold text-red-400">
              Rejected
            </p>
          ) : freelancer.approvalStatus === 0 ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={processing}
                onClick={() => handleDecision("approve")}
                className="rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
              >
                {processing ? "Processing..." : "Approve Freelancer"}
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={() => handleDecision("reject")}
                className="rounded-lg border border-red-500 px-6 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
              >
                {processing ? "Processing..." : "Reject Freelancer"}
              </button>
            </div>
          ) : (
            <p className="text-sm text-[#B7B8B8]">
              Approval status unavailable.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default FreelancerDetailsPage;