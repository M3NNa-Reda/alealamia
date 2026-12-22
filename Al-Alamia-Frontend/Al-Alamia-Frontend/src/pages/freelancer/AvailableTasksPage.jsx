import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BriefcaseBusiness,
  CalendarDays,
  Wallet,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ListTodo,
} from "lucide-react";
import { toast } from "react-toastify";

import FreelancerLayout from "../../layouts/FreelancerLayout";
import { getAvailableTasks } from "../../services/taskServices";

function AvailableTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState({
    totalCount: 0,
    pageNumber: 1,
    pageSize: 10,
    totalPages: 0,
  });

  const fetchTasks = async (page = 1) => {
    try {
      setLoading(true);

      const data = await getAvailableTasks(page, 10);

      setTasks(data.items || []);

      setPagination({
        totalCount: data.totalCount ?? 0,
        pageNumber: data.pageNumber ?? page,
        pageSize: data.pageSize ?? 10,
        totalPages: data.totalPages ?? 0,
      });
    } catch (error) {
      console.error("Error fetching available tasks:", error);
      toast.error("Failed to load available tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(currentPage);
  }, [currentPage]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (!normalizedSearch) return tasks;

    return tasks.filter((task) => {
      const title = task.title?.toLowerCase() || "";
      const description = task.description?.toLowerCase() || "";

      return (
        title.includes(normalizedSearch) ||
        description.includes(normalizedSearch)
      );
    });
  }, [tasks, searchTerm]);

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <FreelancerLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#D95B53]">
              <BriefcaseBusiness size={17} />
              <span>Freelancer Workspace</span>
            </div>

            <h1 className="text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
              Available Tasks
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Explore available tasks and find opportunities that match your
              track.
            </p>
          </div>

          <button
            onClick={() => fetchTasks(currentPage)}
            disabled={loading}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#55585B] bg-[#3A3D40] px-4 py-2.5 text-sm font-medium text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">
                  Available Opportunities
                </p>
                <h2 className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                  {pagination.totalCount}
                </h2>
              </div>

              <div className="rounded-xl bg-[#D95B53]/15 p-3 text-[#D95B53]">
                <BriefcaseBusiness size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">Current Page</p>
                <h2 className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                  {pagination.pageNumber}{" "}
                  <span className="text-lg text-[#B7B8B8]">
                    / {pagination.totalPages}
                  </span>
                </h2>
              </div>

              <div className="rounded-xl bg-[#D95B53]/15 p-3 text-[#D95B53]">
                <ListTodo size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={19}
            className="absolute start-4 top-1/2 -translate-y-1/2 text-[#B7B8B8]"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search tasks by title or description..."
            className="w-full rounded-xl border border-[#4A4D50] bg-[#3A3D40] py-3.5 ps-12 pe-4 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#929596] focus:border-[#D95B53]"
          />
        </div>

        {/* Tasks */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#55585B] border-t-[#D95B53]" />
            <p className="text-sm text-[#B7B8B8]">Loading available tasks...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#55585B] bg-[#3A3D40]/60 px-6 py-12 text-center">
            <div className="mb-5 rounded-2xl bg-[#D95B53]/10 p-5 text-[#D95B53]">
              <BriefcaseBusiness size={38} />
            </div>

            <h2 className="text-xl font-semibold text-[#F3F1ED]">
              {searchTerm
                ? "No matching tasks found"
                : "No tasks available right now"}
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-[#B7B8B8]">
              {searchTerm
                ? "Try searching with another keyword."
                : "There are currently no published tasks available for your track. Check back later for new opportunities."}
            </p>

            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="mt-5 rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C94E47]"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {filteredTasks.map((task) => {
              const deadline =
                task.effectiveDeadline ||
                task.extensionDeadline ||
                task.publishedDeadline;

              return (
                <div
                  key={task.id}
                  className="group rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#D95B53]/60 hover:shadow-xl hover:shadow-black/10 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2 rounded-lg bg-[#D95B53]/10 px-3 py-1.5 text-xs font-semibold text-[#E77A72]">
                      <BriefcaseBusiness size={14} />
                      Available Task
                    </div>

                    <span className="shrink-0 rounded-lg bg-[#D95B53]/10 px-3 py-1.5 text-xs font-medium text-[#E77A72]">
                      {task.status ?? "Published"}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#F3F1ED] transition group-hover:text-[#E77A72]">
                    {task.title}
                  </h3>

                  <p className="mt-3 line-clamp-3 min-h-[66px] text-sm leading-6 text-[#B7B8B8]">
                    {task.description || "No description provided."}
                  </p>

                  <div className="my-5 grid grid-cols-1 gap-3 border-y border-[#4A4D50] py-4 sm:grid-cols-2">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-[#D95B53]/10 p-2 text-[#D95B53]">
                        <Wallet size={18} />
                      </div>

                      <div>
                        <p className="text-xs text-[#929596]">Reward</p>
                        <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                          {Number(task.rewardAmount ?? 0).toLocaleString(
                            "en-US"
                          )}{" "}
                          EGP
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-[#D95B53]/10 p-2 text-[#D95B53]">
                        <CalendarDays size={18} />
                      </div>

                      <div>
                        <p className="text-xs text-[#929596]">Deadline</p>
                        <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                          {formatDate(deadline)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/freelancer/tasks/${task.id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#C94E47]"
                  >
                    View Task Details
                    <ChevronRight size={17} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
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

export default AvailableTasksPage;