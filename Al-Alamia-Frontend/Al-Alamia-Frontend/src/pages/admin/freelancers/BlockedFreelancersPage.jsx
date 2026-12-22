import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  RefreshCw,
  ShieldBan,
  UserRound,
  CalendarDays,
  BriefcaseBusiness,
  ExternalLink,
  Search,
  ChevronDown,
  ChevronUp,
  LoaderCircle,
  Users,
} from "lucide-react";

import { getAllActiveBlocks } from "../../../services/freelancerBlockServices";
import {
  getAdminTasks,
} from "../../../services/adminTaskServices";
import { getFreelancerDetails } from "../../../services/adminFreelancerServices";

function BlockedFreelancersPage() {
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showFreelancers, setShowFreelancers] = useState(false);
  const [freelancers, setFreelancers] = useState([]);
  const [loadingFreelancers, setLoadingFreelancers] = useState(false);
  const [freelancersLoaded, setFreelancersLoaded] = useState(false);
  const [freelancerSearch, setFreelancerSearch] = useState("");

  const fetchBlocks = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllActiveBlocks();
      setBlocks(Array.isArray(data) ? data : []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load blocked freelancers.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlocks();
  }, []);

  const fetchFreelancers = async () => {
    try {
      setLoadingFreelancers(true);

      const firstPage = await getAdminTasks({
        Page: 1,
        PageSize: 100,
      });

      const tasks = [...(firstPage.items || [])];

      const totalPages = firstPage.totalPages || 1;

      if (totalPages > 1) {
        const remainingPages = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, index) =>
            getAdminTasks({
              Page: index + 2,
              PageSize: 100,
            })
          )
        );

        remainingPages.forEach((page) => {
          tasks.push(...(page.items || []));
        });
      }

      const freelancerIds = [
        ...new Set(
          tasks
            .map((task) => task.assignedFreelancerId)
            .filter((id) => id != null)
        ),
      ];

      if (freelancerIds.length === 0) {
        setFreelancers([]);
        setFreelancersLoaded(true);
        return;
      }

      const freelancerResults = await Promise.allSettled(
        freelancerIds.map((id) => getFreelancerDetails(id))
      );

      const loadedFreelancers = freelancerResults
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);

      setFreelancers(loadedFreelancers);
      setFreelancersLoaded(true);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load freelancers.";

      toast.error(message);
    } finally {
      setLoadingFreelancers(false);
    }
  };

  const handleToggleFreelancers = async () => {
    const nextState = !showFreelancers;

    setShowFreelancers(nextState);

    if (nextState && !freelancersLoaded) {
      await fetchFreelancers();
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const filteredFreelancers = freelancers.filter((freelancer) => {
    const search = freelancerSearch.trim().toLowerCase();

    if (!search) return true;

    return (
      freelancer.fullName?.toLowerCase().includes(search) ||
      freelancer.email?.toLowerCase().includes(search) ||
      freelancer.title?.toLowerCase().includes(search) ||
      freelancer.trackName?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="min-h-screen bg-[#303336] p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-[#D95B53]">
              Admin Management
            </p>

            <h1 className="flex items-center gap-3 text-3xl font-bold">
              <ShieldBan size={30} className="text-[#D95B53]" />
              Blocked Freelancers
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              View and manage freelancer restrictions.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleToggleFreelancers}
              className="flex items-center gap-2 rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
            >
              <UserRound size={17} />
              Block Freelancer
              {showFreelancers ? (
                <ChevronUp size={17} />
              ) : (
                <ChevronDown size={17} />
              )}
            </button>

            <button
              type="button"
              onClick={fetchBlocks}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-[#4A4D50] px-5 py-3 text-sm font-medium transition hover:bg-[#414447] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={17} />
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {showFreelancers && (
          <div className="mb-8 overflow-hidden rounded-xl border border-[#4A4D50] bg-[#3A3D40]">
            <div className="border-b border-[#4A4D50] px-6 py-5">
              <div className="flex items-center gap-3">
                <Users size={22} className="text-[#D95B53]" />

                <div>
                  <h2 className="text-lg font-semibold">
                    Select a Freelancer
                  </h2>

                  <p className="mt-1 text-sm text-[#B7B8B8]">
                    Choose a freelancer to open their profile and manage restrictions.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              {loadingFreelancers ? (
                <div className="flex items-center justify-center gap-3 py-10 text-[#B7B8B8]">
                  <LoaderCircle size={22} className="animate-spin" />
                  Loading freelancers...
                </div>
              ) : freelancers.length === 0 ? (
                <div className="py-10 text-center">
                  <Users
                    size={38}
                    className="mx-auto mb-3 text-[#85898C]"
                  />

                  <p className="font-medium">
                    No assigned freelancers found
                  </p>

                  <p className="mt-2 text-sm text-[#B7B8B8]">
                    Freelancers assigned to tasks will appear here.
                  </p>

                  <button
                    type="button"
                    onClick={fetchFreelancers}
                    className="mt-4 rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative mb-5">
                    <Search
                      size={18}
                      className="absolute start-4 top-1/2 -translate-y-1/2 text-[#85898C]"
                    />

                    <input
                      type="text"
                      value={freelancerSearch}
                      onChange={(e) =>
                        setFreelancerSearch(e.target.value)
                      }
                      placeholder="Search by name, email, title or track..."
                      className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] py-3 ps-11 pe-4 text-sm text-white outline-none transition placeholder:text-[#85898C] focus:border-[#D95B53]"
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {filteredFreelancers.map((freelancer) => (
                      <div
                        key={freelancer.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#4A4D50] bg-[#303336] p-5 transition hover:border-[#D95B53]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D95B53]/15">
                            <UserRound
                              size={21}
                              className="text-[#D95B53]"
                            />
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate font-semibold">
                              {freelancer.fullName}
                            </h3>

                            <p className="truncate text-sm text-[#B7B8B8]">
                              {freelancer.email}
                            </p>

                            <p className="mt-1 text-xs text-[#85898C]">
                              {freelancer.title || "Freelancer"}
                              {freelancer.trackName
                                ? ` · ${freelancer.trackName}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/admin/freelancers/${freelancer.id}`}
                          state={{
                            from: "/admin/blocked-freelancers",
                            fromLabel: "Blocked Freelancers",
                          }}
                          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#D95B53] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
                        >
                          Select
                          <ExternalLink size={14} />
                        </Link>
                      </div>
                    ))}
                  </div>

                  {filteredFreelancers.length === 0 && (
                    <p className="py-8 text-center text-sm text-[#B7B8B8]">
                      No freelancers match your search.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">
                  Active Blocks
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {blocks.length}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D95B53]/15">
                <ShieldBan size={24} className="text-[#D95B53]" />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">
                  Blocked Freelancers
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {
                    new Set(
                      blocks.map((block) => block.freelancerProfileId)
                    ).size
                  }
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D95B53]/15">
                <UserRound size={24} className="text-[#D95B53]" />
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#4A4D50] bg-[#3A3D40]">
          <div className="border-b border-[#4A4D50] px-6 py-5">
            <h2 className="text-lg font-semibold">
              Active Block Records
            </h2>

            <p className="mt-1 text-sm text-[#B7B8B8]">
              All currently active freelancer blocks.
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-[#B7B8B8]">
              Loading blocked freelancers...
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="mb-4 text-red-400">{error}</p>

              <button
                type="button"
                onClick={fetchBlocks}
                className="rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c94e47]"
              >
                Try Again
              </button>
            </div>
          ) : blocks.length === 0 ? (
            <div className="p-12 text-center">
              <ShieldBan
                size={42}
                className="mx-auto mb-4 text-[#85898C]"
              />

              <h3 className="text-lg font-semibold">
                No Active Blocks
              </h3>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                There are currently no active freelancer blocks.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-start">
                <thead className="bg-[#303336] text-sm text-[#B7B8B8]">
                  <tr>
                    <th className="px-6 py-4 font-medium">
                      Block ID
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Freelancer
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Reason
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Task ID
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Started At
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Ends At
                    </th>

                    <th className="px-6 py-4 font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {blocks.map((block) => (
                    <tr
                      key={block.id}
                      className="border-t border-[#4A4D50] transition hover:bg-[#414447]"
                    >
                      <td className="px-6 py-5 font-medium">
                        #{block.id}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <UserRound
                            size={17}
                            className="text-[#D95B53]"
                          />

                          <span>
                            #{block.freelancerProfileId}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-xs px-6 py-5">
                        <p
                          className="truncate text-sm"
                          title={block.reason}
                        >
                          {block.reason || "—"}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <BriefcaseBusiness
                            size={16}
                            className="text-[#B7B8B8]"
                          />

                          {block.taskId ?? "—"}
                        </div>
                      </td>

                      <td className="px-6 py-5 text-sm text-[#B7B8B8]">
                        <div className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(block.startedAt)}
                        </div>
                      </td>

                      <td className="px-6 py-5 text-sm text-[#B7B8B8]">
                        {formatDate(block.endsAt)}
                      </td>

                      <td className="px-6 py-5">
                        <Link
                          to={`/admin/freelancers/${block.freelancerProfileId}`}
                          state={{
                            from: "/admin/blocked-freelancers",
                            fromLabel: "Blocked Freelancers",
                          }}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#D95B53] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
                        >
                          View Details
                          <ExternalLink size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BlockedFreelancersPage;