import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  LoaderCircle,
  ReceiptText,
} from "lucide-react";
import { toast } from "react-toastify";

import FreelancerLayout from "../../layouts/FreelancerLayout";

import {
  getMyFinanceSummary,
  getMyFinanceLedger,
} from "../../services/financeServices";

const formatMoney = (amount) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "0.00 EGP";

  return `${value.toLocaleString("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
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

const getTransactionType = (entryType) => {
  if (entryType === 0 || entryType === "Earning") {
    return "Earning";
  }

  if (entryType === 1 || entryType === "Deduction") {
    return "Deduction";
  }

  return "Unknown";
};

function MyFinancePage() {
  const [summary, setSummary] = useState(null);
  const [ledger, setLedger] = useState([]);

  const [summaryLoading, setSummaryLoading] = useState(true);
  const [ledgerLoading, setLedgerLoading] = useState(true);

  const [summaryError, setSummaryError] = useState("");
  const [ledgerError, setLedgerError] = useState("");

  const fetchSummary = async () => {
    try {
      setSummaryLoading(true);
      setSummaryError("");

      const data = await getMyFinanceSummary();
      setSummary(data || null);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Unable to load your financial summary.";

      setSummaryError(message);
      toast.error(message);
    } finally {
      setSummaryLoading(false);
    }
  };

  const fetchLedger = async () => {
    try {
      setLedgerLoading(true);
      setLedgerError("");

      const data = await getMyFinanceLedger();
      setLedger(Array.isArray(data) ? data : []);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Unable to load your financial transactions.";

      setLedgerError(message);
      toast.error(message);
    } finally {
      setLedgerLoading(false);
    }
  };

  const fetchFinance = () => {
    fetchSummary();
    fetchLedger();
  };

  useEffect(() => {
    fetchFinance();
  }, []);

  return (
    <FreelancerLayout>
      <div className="space-y-8">
        <section>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#D95B53]">
            <Wallet size={18} />
            Financial Management
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-[#F3F1ED] sm:text-4xl">
                My Finance
              </h1>

              <p className="mt-3 text-[#B7B8B8]">
                Track your earnings, deductions, and financial transactions.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchFinance}
              disabled={summaryLoading || ledgerLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#45494C] bg-[#3A3D40] px-4 py-3 text-sm font-semibold text-[#F3F1ED] transition hover:border-[#D95B53]/40 hover:bg-[#45494C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  summaryLoading || ledgerLoading
                    ? "animate-spin"
                    : ""
                }
              />
              Refresh
            </button>
          </div>
        </section>

        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#F3F1ED]">
              Financial Summary
            </h2>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              An overview of your current financial balance.
            </p>
          </div>

          {summaryLoading ? (
            <div className="flex min-h-40 items-center justify-center rounded-2xl border border-[#45494C] bg-[#3A3D40]">
              <LoaderCircle
                size={32}
                className="animate-spin text-[#D95B53]"
              />
            </div>
          ) : summaryError ? (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center">
              <p className="mb-4 text-sm text-red-300">
                {summaryError}
              </p>

              <button
                type="button"
                onClick={fetchSummary}
                className="rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c64d46]"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-2xl border border-emerald-500/20 bg-[#3A3D40] p-6">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <TrendingUp size={23} />
                </div>

                <p className="text-sm text-[#B7B8B8]">
                  Total Earnings
                </p>

                <h3 className="mt-3 text-2xl font-bold text-emerald-400">
                  {formatMoney(summary?.totalEarnings)}
                </h3>
              </div>

              <div className="rounded-2xl border border-red-500/20 bg-[#3A3D40] p-6">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                  <TrendingDown size={23} />
                </div>

                <p className="text-sm text-[#B7B8B8]">
                  Total Deductions
                </p>

                <h3 className="mt-3 text-2xl font-bold text-red-400">
                  {formatMoney(summary?.totalDeductions)}
                </h3>
              </div>

              <div className="rounded-2xl border border-[#D95B53]/20 bg-[#3A3D40] p-6">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#D95B53]">
                  <Wallet size={23} />
                </div>

                <p className="text-sm text-[#B7B8B8]">
                  Net Balance
                </p>

                <h3 className="mt-3 text-2xl font-bold text-[#D95B53]">
                  {formatMoney(summary?.netBalance)}
                </h3>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#45494C] bg-[#3A3D40] p-6 sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#D95B53]">
              <ReceiptText size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#F3F1ED]">
                Financial Transactions
              </h2>

              <p className="mt-1 text-sm text-[#B7B8B8]">
                Your complete financial activity history.
              </p>
            </div>
          </div>

          {ledgerLoading ? (
            <div className="flex min-h-40 items-center justify-center">
              <LoaderCircle
                size={32}
                className="animate-spin text-[#D95B53]"
              />
            </div>
          ) : ledgerError ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
              <p className="mb-4 text-sm text-red-300">
                {ledgerError}
              </p>

              <button
                type="button"
                onClick={fetchLedger}
                className="rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c64d46]"
              >
                Try Again
              </button>
            </div>
          ) : ledger.length ? (
            <div className="space-y-4">
              {ledger.map((transaction) => {
                const type = getTransactionType(transaction.entryType);
                const isEarning = type === "Earning";
                const isDeduction = type === "Deduction";

                return (
                  <div
                    key={transaction.id}
                    className="rounded-xl border border-[#4A4D50] bg-[#303234]/50 p-5"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            isEarning
                              ? "bg-emerald-500/10 text-emerald-400"
                              : isDeduction
                                ? "bg-red-500/10 text-red-400"
                                : "bg-gray-500/10 text-gray-300"
                          }`}
                        >
                          {type}
                        </span>

                        <span className="text-xs text-[#B7B8B8]">
                          Transaction #{transaction.id}
                        </span>
                      </div>

                      <p
                        className={`text-lg font-bold ${
                          isEarning
                            ? "text-emerald-400"
                            : isDeduction
                              ? "text-red-400"
                              : "text-[#F3F1ED]"
                        }`}
                      >
                        {formatMoney(transaction.amount)}
                      </p>
                    </div>

                    <p className="mb-4 text-sm leading-6 text-[#F3F1ED]">
                      {transaction.reason || "No description provided."}
                    </p>

                    <div className="flex flex-wrap gap-x-8 gap-y-2 border-t border-[#4A4D50] pt-4 text-xs text-[#B7B8B8]">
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
            <div className="rounded-xl border border-[#4A4D50] py-12 text-center">
              <ReceiptText
                size={38}
                className="mx-auto mb-4 text-[#777B7E]"
              />

              <h3 className="font-semibold text-[#F3F1ED]">
                No Transactions Yet
              </h3>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                Your financial transactions will appear here.
              </p>
            </div>
          )}
        </section>
      </div>
    </FreelancerLayout>
  );
}

export default MyFinancePage;
