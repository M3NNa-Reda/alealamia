import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock,
  Wallet,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Send,
  XCircle,
  AlertCircle,
  LockKeyhole,
} from "lucide-react";
import { toast } from "react-toastify";

import FreelancerLayout from "../../layouts/FreelancerLayout";
import {
  getMyOffers,
  respondToOffer,
} from "../../services/offerServices";

function MyOffersPage() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [respondingOfferId, setRespondingOfferId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState({
    totalCount: 0,
    pageNumber: 1,
    pageSize: 20,
    totalPages: 0,
  });

  const fetchOffers = async (page = 1) => {
    try {
      setLoading(true);

      const data = await getMyOffers(page, 20);

      setOffers(Array.isArray(data?.items) ? data.items : []);

      setPagination({
        totalCount: data?.totalCount ?? 0,
        pageNumber: data?.pageNumber ?? page,
        pageSize: data?.pageSize ?? 20,
        totalPages: data?.totalPages ?? 0,
      });
    } catch (error) {
      console.error("Error fetching offers:", error);
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          "Failed to load your offers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers(currentPage);
  }, [currentPage]);

  const handleOfferResponse = async (offerId, accept) => {
    const action = accept ? "accept" : "decline";

    const confirmed = window.confirm(
      accept
        ? "Are you sure you want to accept this offer?"
        : "Are you sure you want to decline this offer?"
    );

    if (!confirmed) return;

    try {
      setRespondingOfferId(offerId);

      await respondToOffer(offerId, accept);

      toast.success(
        accept
          ? "Offer accepted successfully."
          : "Offer declined successfully."
      );

      await fetchOffers(currentPage);
    } catch (error) {
      console.error(`Error ${action}ing offer:`, error);

      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          `Failed to ${action} this offer. Please try again.`
      );
    } finally {
      setRespondingOfferId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getOfferStatus = (status) => {
    const statuses = {
      0: {
        label: "Pending",
        icon: Clock,
        style: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      },
      1: {
        label: "Accepted",
        icon: CheckCircle2,
        style: "bg-green-500/10 text-green-400 border-green-500/20",
      },
      2: {
        label: "Declined",
        icon: XCircle,
        style: "bg-red-500/10 text-red-400 border-red-500/20",
      },
      3: {
        label: "Expired",
        icon: AlertCircle,
        style: "bg-orange-500/10 text-orange-400 border-orange-500/20",
      },
      4: {
        label: "Closed",
        icon: LockKeyhole,
        style: "bg-gray-500/10 text-gray-400 border-gray-500/20",
      },
    };

    return (
      statuses[status] || {
        label: `Unknown Status (${status})`,
        icon: AlertCircle,
        style: "bg-gray-500/10 text-gray-400 border-gray-500/20",
      }
    );
  };

  const getTaskStatus = (status) => {
    const statuses = {
      0: "Draft",
      1: "Published",
      2: "Assigned",
      3: "Submitted",
      4: "Revision Requested",
      5: "Completed",
      6: "Cancelled",
    };

    return statuses[status] ?? `Unknown Status (${status})`;
  };

  return (
    <FreelancerLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#D95B53]">
              <Send size={17} />
              <span>Freelancer Workspace</span>
            </div>

            <h1 className="text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
              My Offers
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              View and manage task offers sent to you.
            </p>
          </div>

          <button
            onClick={() => fetchOffers(currentPage)}
            disabled={loading || respondingOfferId !== null}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#55585B] bg-[#3A3D40] px-4 py-2.5 text-sm font-medium text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">Total Offers</p>
                <h2 className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                  {pagination.totalCount}
                </h2>
              </div>

              <div className="rounded-xl bg-[#D95B53]/15 p-3 text-[#D95B53]">
                <Send size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">Current Page</p>
                <h2 className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                  {pagination.pageNumber}
                  <span className="text-lg text-[#B7B8B8]">
                    {" "}/ {pagination.totalPages}
                  </span>
                </h2>
              </div>

              <div className="rounded-xl bg-[#D95B53]/15 p-3 text-[#D95B53]">
                <BriefcaseBusiness size={24} />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#55585B] border-t-[#D95B53]" />

            <p className="text-sm text-[#B7B8B8]">
              Loading your offers...
            </p>
          </div>
        ) : offers.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#55585B] bg-[#3A3D40]/60 px-6 py-12 text-center">
            <div className="mb-5 rounded-2xl bg-[#D95B53]/10 p-5 text-[#D95B53]">
              <Send size={38} />
            </div>

            <h2 className="text-xl font-semibold text-[#F3F1ED]">
              No Offers Yet
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-[#B7B8B8]">
              You haven't received any task offers yet. Explore available
              tasks and find your next opportunity.
            </p>

            <Link
              to="/freelancer/tasks"
              className="mt-6 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94E47]"
            >
              Explore Available Tasks
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {offers.map((offer) => {
              const offerStatus = getOfferStatus(offer.status);
              const StatusIcon = offerStatus.icon;
              const isResponding = respondingOfferId === offer.id;
              const isPending = offer.status === 0;

              return (
                <div
                  key={offer.id}
                  className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5 transition hover:border-[#D95B53]/50 sm:p-6"
                >
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 rounded-lg bg-[#303234] px-3 py-2 text-xs font-semibold text-[#B7B8B8]">
                        <BriefcaseBusiness size={15} />
                        Offer #{offer.id}
                      </div>

                      <span
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${offerStatus.style}`}
                      >
                        <StatusIcon size={15} />
                        {offerStatus.label}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-[#F3F1ED] sm:text-xl">
                        {offer.taskTitle}
                      </h2>

                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#B7B8B8]">
                        {offer.taskDescription ||
                          "No task description available."}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border-y border-[#4A4D50] py-5 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                          <Wallet size={19} />
                        </div>

                        <div>
                          <p className="text-xs text-[#929596]">
                            Task Reward
                          </p>

                          <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                            {Number(
                              offer.taskRewardAmount ?? 0
                            ).toLocaleString("en-US")}{" "}
                            EGP
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                          <CalendarDays size={19} />
                        </div>

                        <div>
                          <p className="text-xs text-[#929596]">
                            Published Deadline
                          </p>

                          <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                            {formatDate(offer.taskPublishedDeadline)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                          <Clock size={19} />
                        </div>

                        <div>
                          <p className="text-xs text-[#929596]">
                            Offer Sent At
                          </p>

                          <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                            {formatDate(offer.sentAt)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs text-[#929596]">
                          Related Task Status
                        </p>

                        <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                          {getTaskStatus(offer.taskStatus)}
                        </p>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row">
                        <Link
                          to={`/freelancer/tasks/${offer.taskId}`}
                          className="flex items-center justify-center gap-2 rounded-xl border border-[#55585B] px-5 py-3 text-sm font-semibold text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53]"
                        >
                          <Eye size={17} />
                          View Task
                        </Link>

                        {isPending && (
                          <>
                            <button
                              onClick={() =>
                                handleOfferResponse(offer.id, false)
                              }
                              disabled={respondingOfferId !== null}
                              className="flex items-center justify-center gap-2 rounded-xl border border-red-500/40 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <XCircle size={17} />
                              Decline
                            </button>

                            <button
                              onClick={() =>
                                handleOfferResponse(offer.id, true)
                              }
                              disabled={respondingOfferId !== null}
                              className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <CheckCircle2 size={17} />
                              {isResponding ? "Processing..." : "Accept"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-[#4A4D50] pt-6 sm:flex-row">
            <p className="text-sm text-[#B7B8B8]">
              Page {pagination.pageNumber} of {pagination.totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage <= 1}
                className="flex items-center gap-2 rounded-lg border border-[#55585B] px-4 py-2 text-sm text-[#F3F1ED] transition hover:border-[#D95B53] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage >= pagination.totalPages}
                className="flex items-center gap-2 rounded-lg border border-[#55585B] px-4 py-2 text-sm text-[#F3F1ED] transition hover:border-[#D95B53] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </FreelancerLayout>
  );
}

export default MyOffersPage;