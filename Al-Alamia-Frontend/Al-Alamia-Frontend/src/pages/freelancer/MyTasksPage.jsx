import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  CalendarDays,
  Wallet,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  CheckCircle2,
  Clock,
  CircleDot,
} from "lucide-react";
import { toast } from "react-toastify";

import FreelancerLayout from "../../layouts/FreelancerLayout";
import { getMyTasks } from "../../services/taskServices";

const taskStatuses = [
  { value: "", label: "All Tasks" },
  { value: "2", label: "Assigned" },
  { value: "3", label: "Submitted" },
  { value: "4", label: "Under Review" },
  { value: "5", label: "Completed" },
];

const getTaskStatus = (status) => {
  const statuses = {
    0: {
      label: "Draft",
      style: "bg-gray-500/10 text-gray-400 border-gray-500/20",
      icon: Clock,
    },
    1: {
      label: "Published",
      style: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      icon: CircleDot,
    },
    2: {
      label: "Assigned",
      style: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      icon: BriefcaseBusiness,
    },
    3: {
      label: "Submitted",
      style: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      icon: Clock,
    },
    4: {
      label: "Under Review",
      style: "bg-orange-500/10 text-orange-400 border-orange-500/20",
      icon: Clock,
    },
    5: {
      label: "Completed",
      style: "bg-green-500/10 text-green-400 border-green-500/20",
      icon: CheckCircle2,
    },
  };

  return statuses[status] || {
    label: `Status ${status}`,
    style: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    icon: CircleDot,
  };
};

function MyTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState({
    totalCount: 0,
    pageNumber: 1,
    totalPages: 0,
  });

  const fetchTasks = async (page = 1, status = selectedStatus) => {
    try {
      setLoading(true);

      const data = await getMyTasks(
        status === "" ? undefined : Number(status),
        page,
        10
      );

      setTasks(data.items || []);

      setPagination({
        totalCount: data.totalCount ?? 0,
        pageNumber: data.pageNumber ?? page,
        totalPages: data.totalPages ?? 0,
      });
    } catch (error) {
      console.error("Error fetching my tasks:", error);
      toast.error("Failed to load your tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(currentPage, selectedStatus);
  }, [currentPage, selectedStatus]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleStatusChange = (event) => {
    setSelectedStatus(event.target.value);
    setCurrentPage(1);
  };

  return (
    <FreelancerLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#D95B53]">
              <BriefcaseBusiness size={17} />
              <span>Freelancer Workspace</span>
            </div>

            <h1 className="text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
              My Tasks
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Manage and track the tasks assigned to you.
            </p>
          </div>

          <button
            onClick={() => fetchTasks(currentPage)}
            disabled={loading}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#55585B] bg-[#3A3D40] px-4 py-2.5 text-sm font-medium text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53] sm:self-auto"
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
                <p className="text-sm text-[#B7B8B8]">Total Tasks</p>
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
                  {pagination.pageNumber}
                  <span className="text-lg text-[#B7B8B8]">
                    {" "}/ {pagination.totalPages}
                  </span>
                </h2>
              </div>

              <div className="rounded-xl bg-[#D95B53]/15 p-3 text-[#D95B53]">
                <ListFilter size={24} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#F3F1ED]">
              Filter Tasks
            </h2>
            <p className="mt-1 text-xs text-[#929596]">
              Find tasks by their current status.
            </p>
          </div>

          <select
            value={selectedStatus}
            onChange={handleStatusChange}
            className="w-full rounded-xl border border-[#55585B] bg-[#303234] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition focus:border-[#D95B53] sm:w-64"
          >
            {taskStatuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#55585B] border-t-[#D95B53]" />
            <p className="text-sm text-[#B7B8B8]">
              Loading your tasks...
            </p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#55585B] bg-[#3A3D40]/60 px-6 py-12 text-center">
            <div className="mb-5 rounded-2xl bg-[#D95B53]/10 p-5 text-[#D95B53]">
              <BriefcaseBusiness size={38} />
            </div>

            <h2 className="text-xl font-semibold text-[#F3F1ED]">
              No Tasks Found
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-[#B7B8B8]">
              There are no tasks matching the selected status.
              Try changing the filter or check again later.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {tasks.map((task) => {
              const statusInfo = getTaskStatus(task.status);
              const StatusIcon = statusInfo.icon;

              return (
                <div
                  key={task.id}
                  className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5 transition hover:border-[#D95B53]/50 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-lg bg-[#303234] px-3 py-2 text-xs font-semibold text-[#B7B8B8]">
                      Task #{task.id}
                    </span>

                    <span
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${statusInfo.style}`}
                    >
                      <StatusIcon size={15} />
                      {statusInfo.label}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h2 className="text-lg font-bold text-[#F3F1ED] sm:text-xl">
                      {task.title}
                    </h2>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#B7B8B8]">
                      {task.description}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 border-y border-[#4A4D50] py-5 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                        <Wallet size={19} />
                      </div>

                      <div>
                        <p className="text-xs text-[#929596]">
                          Task Reward
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                          {Number(task.rewardAmount ?? 0).toLocaleString(
                            "en-US"
                          )}{" "}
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
                          Effective Deadline
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                          {formatDate(
                            task.effectiveDeadline ||
                            task.publishedDeadline
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                        <BriefcaseBusiness size={19} />
                      </div>

                      <div>
                        <p className="text-xs text-[#929596]">
                          Track ID
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                          {task.trackId}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end">
                    <Link
                      to={`/freelancer/tasks/${task.id}`}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#55585B] px-5 py-3 text-sm font-semibold text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53]"
                    >
                      <Eye size={17} />
                      View Details
                    </Link>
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

export default MyTasksPage;