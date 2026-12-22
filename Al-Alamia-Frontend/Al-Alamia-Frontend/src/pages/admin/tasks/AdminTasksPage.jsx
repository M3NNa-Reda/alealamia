import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import {
  getAdminTasks,
  getAdminTracks,
} from "../../../services/adminTaskServices";

import { getAdminProjects } from "../../../services/adminProjectServices";

const taskStatuses = [
  { value: "", label: "All Tasks" },
  { value: "0", label: "Draft" },
  { value: "1", label: "Published" },
  { value: "2", label: "Assigned" },
  { value: "3", label: "Submitted" },
  { value: "4", label: "Revision Requested" },
  { value: "5", label: "Completed" },
  { value: "6", label: "Cancelled" },
];

const statusStyles = {
  0: "bg-gray-500/15 text-gray-400",
  1: "bg-blue-500/15 text-blue-400",
  2: "bg-purple-500/15 text-purple-400",
  3: "bg-cyan-500/15 text-cyan-400",
  4: "bg-orange-500/15 text-orange-400",
  5: "bg-green-500/15 text-green-400",
  6: "bg-red-500/15 text-red-400",
};

const getStatusLabel = (status) => {
  const statusItem = taskStatuses.find(
    (item) => item.value === String(status)
  );

  return statusItem?.label || "Unknown";
};

function AdminTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [projects, setProjects] = useState([]);

  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedTrack, setSelectedTrack] = useState("");
  const [assignedFreelancerId, setAssignedFreelancerId] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const filters = {
        page,
        pageSize,
      };

      if (selectedStatus !== "") {
        filters.status = Number(selectedStatus);
      }

      if (selectedProject !== "") {
        filters.projectId = Number(selectedProject);
      }

      if (selectedTrack !== "") {
        filters.trackId = Number(selectedTrack);
      }

      if (assignedFreelancerId.trim() !== "") {
        filters.assignedFreelancerId = Number(assignedFreelancerId);
      }

      const data = await getAdminTasks(filters);

      setTasks(Array.isArray(data.items) ? data.items : []);
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load tasks.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const fetchFiltersData = async () => {
    try {
      const [tracksData, projectsData] = await Promise.all([
        getAdminTracks(),
        getAdminProjects(),
      ]);

      setTracks(Array.isArray(tracksData) ? tracksData : []);
      setProjects(Array.isArray(projectsData) ? projectsData : []);
    } catch (err) {
      toast.error("Failed to load filter data.");
    }
  };

  useEffect(() => {
    fetchFiltersData();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [
    page,
    selectedStatus,
    selectedProject,
    selectedTrack,
    assignedFreelancerId,
  ]);

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getTrackName = (trackId) => {
    const track = tracks.find((item) => item.id === trackId);
    return track?.name || `Track #${trackId}`;
  };

  const getProjectName = (projectId) => {
    const project = projects.find((item) => item.id === projectId);
    return project?.title || `Project #${projectId}`;
  };

  const formatReward = (amount) => {
    if (amount === null || amount === undefined) return "—";

    return `${Number(amount).toLocaleString()} EGP`;
  };

  return (
    <div className="min-h-screen bg-[#303336] p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-[#D95B53]">
              Admin Management
            </p>

            <h1 className="text-3xl font-bold">
              Tasks Management
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Review and manage project tasks and assignments.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchTasks}
              disabled={loading}
              className="rounded-lg border border-[#4A4D50] px-5 py-3 text-sm font-medium transition hover:bg-[#414447] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>

            <Link
              to="/admin/tasks/create"
              className="rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
            >
              Create New Task
            </Link>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <p className="text-sm text-[#B7B8B8]">
              Total Tasks
            </p>

            <p className="mt-2 text-3xl font-bold">
              {totalCount}
            </p>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <p className="text-sm text-[#B7B8B8]">
              Current Filter
            </p>

            <p className="mt-2 text-xl font-bold">
              {selectedStatus === ""
                ? "All Tasks"
                : getStatusLabel(selectedStatus)}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
          <h2 className="mb-4 text-lg font-semibold">
            Filter Tasks
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="taskStatus"
                className="mb-2 block text-sm text-[#B7B8B8]"
              >
                Status
              </label>

              <select
                id="taskStatus"
                value={selectedStatus}
                onChange={(event) =>
                  handleFilterChange(
                    setSelectedStatus,
                    event.target.value
                  )
                }
                className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none focus:border-[#D95B53]"
              >
                {taskStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="projectFilter"
                className="mb-2 block text-sm text-[#B7B8B8]"
              >
                Project
              </label>

              <select
                id="projectFilter"
                value={selectedProject}
                onChange={(event) =>
                  handleFilterChange(
                    setSelectedProject,
                    event.target.value
                  )
                }
                className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none focus:border-[#D95B53]"
              >
                <option value="">All Projects</option>

                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="trackFilter"
                className="mb-2 block text-sm text-[#B7B8B8]"
              >
                Track
              </label>

              <select
                id="trackFilter"
                value={selectedTrack}
                onChange={(event) =>
                  handleFilterChange(
                    setSelectedTrack,
                    event.target.value
                  )
                }
                className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none focus:border-[#D95B53]"
              >
                <option value="">All Tracks</option>

                {tracks.map((track) => (
                  <option key={track.id} value={track.id}>
                    {track.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="freelancerFilter"
                className="mb-2 block text-sm text-[#B7B8B8]"
              >
                Assigned Freelancer ID
              </label>

              <input
                id="freelancerFilter"
                type="number"
                min="1"
                value={assignedFreelancerId}
                onChange={(event) =>
                  handleFilterChange(
                    setAssignedFreelancerId,
                    event.target.value
                  )
                }
                placeholder="Enter freelancer ID"
                className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none placeholder:text-[#777B7E] focus:border-[#D95B53]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#4A4D50] bg-[#3A3D40]">
          <div className="border-b border-[#4A4D50] px-6 py-5">
            <h2 className="text-lg font-semibold">
              All Tasks
            </h2>

            <p className="mt-1 text-sm text-[#B7B8B8]">
              Showing {tasks.length} of {totalCount} tasks
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-[#B7B8B8]">
              Loading tasks...
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="mb-4 text-red-400">{error}</p>

              <button
                type="button"
                onClick={fetchTasks}
                className="rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
              >
                Try Again
              </button>
            </div>
          ) : tasks.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="text-lg font-semibold">
                No Tasks Found
              </h3>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                There are no tasks matching the selected filters.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-start">
                  <thead className="bg-[#303336] text-sm text-[#B7B8B8]">
                    <tr>
                      <th className="px-6 py-4 font-medium">Task</th>
                      <th className="px-6 py-4 font-medium">Project</th>
                      <th className="px-6 py-4 font-medium">Track</th>
                      <th className="px-6 py-4 font-medium">Reward</th>
                      <th className="px-6 py-4 font-medium">Status</th>
                      <th className="px-6 py-4 font-medium">Deadline</th>
                      <th className="px-6 py-4 font-medium">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {tasks.map((task) => (
                      <tr
                        key={task.id}
                        className="border-t border-[#4A4D50] transition hover:bg-[#414447]"
                      >
                        <td className="px-6 py-5">
                          <p className="font-medium">
                            {task.title}
                          </p>

                          <p className="mt-1 max-w-xs truncate text-sm text-[#B7B8B8]">
                            {task.description}
                          </p>
                        </td>

                        <td className="px-6 py-5 text-sm">
                          {getProjectName(task.projectId)}
                        </td>

                        <td className="px-6 py-5 text-sm">
                          {getTrackName(task.trackId)}
                        </td>

                        <td className="px-6 py-5 text-sm">
                          {formatReward(task.rewardAmount)}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyles[task.status] ||
                              "bg-gray-500/15 text-gray-400"
                            }`}
                          >
                            {getStatusLabel(task.status)}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-[#B7B8B8]">
                          {formatDate(task.effectiveDeadline)}
                        </td>

                        <td className="px-6 py-5">
                          <Link
                            to={`/admin/tasks/${task.id}`}
                            className="inline-block rounded-lg bg-[#D95B53] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
                          >
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#4A4D50] px-6 py-5">
                <p className="text-sm text-[#B7B8B8]">
                  Page {page} of {totalPages}
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => current - 1)}
                    disabled={page <= 1 || loading}
                    className="rounded-lg border border-[#4A4D50] px-4 py-2 text-sm transition hover:bg-[#414447] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => setPage((current) => current + 1)}
                    disabled={page >= totalPages || loading}
                    className="rounded-lg border border-[#4A4D50] px-4 py-2 text-sm transition hover:bg-[#414447] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminTasksPage;