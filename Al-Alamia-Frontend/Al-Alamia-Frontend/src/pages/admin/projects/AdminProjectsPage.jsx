import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getAdminProjects } from "../../../services/adminProjectServices";

const projectStatuses = [
  { value: "", label: "All Projects" },
  { value: "0", label: "Pending" },
  { value: "1", label: "Under Review" },
  { value: "2", label: "Price Set" },
  { value: "3", label: "In Progress" },
  { value: "4", label: "Completed" },
  { value: "5", label: "Cancelled" },
];

const statusStyles = {
  0: "bg-yellow-500/15 text-yellow-400",
  1: "bg-blue-500/15 text-blue-400",
  2: "bg-purple-500/15 text-purple-400",
  3: "bg-cyan-500/15 text-cyan-400",
  4: "bg-green-500/15 text-green-400",
  5: "bg-red-500/15 text-red-400",
};

const getStatusLabel = (status) => {
  const statusItem = projectStatuses.find(
    (item) => item.value === String(status)
  );

  return statusItem?.label || "Unknown";
};

function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProjects = async (status = selectedStatus) => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminProjects(
        status === "" ? undefined : Number(status)
      );

      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load projects.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects(selectedStatus);
  }, [selectedStatus]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price, currency) => {
    if (price === null || price === undefined) return "Not Set";

    return `${Number(price).toLocaleString()} ${currency || ""}`;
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
              Projects Management
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Review and manage client project requests.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchProjects()}
            disabled={loading}
            className="rounded-lg border border-[#4A4D50] px-5 py-3 text-sm font-medium transition hover:bg-[#414447] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <p className="text-sm text-[#B7B8B8]">
              Total Projects
            </p>

            <p className="mt-2 text-3xl font-bold">
              {projects.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <p className="text-sm text-[#B7B8B8]">
              Current Filter
            </p>

            <p className="mt-2 text-xl font-bold">
              {selectedStatus === ""
                ? "All Projects"
                : getStatusLabel(selectedStatus)}
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <label
            htmlFor="projectStatus"
            className="text-sm font-medium text-[#B7B8B8]"
          >
            Filter by Status
          </label>

          <select
            id="projectStatus"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="min-w-48 rounded-lg border border-[#4A4D50] bg-[#3A3D40] px-4 py-3 text-sm text-[#F3F1ED] outline-none focus:border-[#D95B53]"
          >
            {projectStatuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#4A4D50] bg-[#3A3D40]">
          <div className="border-b border-[#4A4D50] px-6 py-5">
            <h2 className="text-lg font-semibold">
              Project Requests
            </h2>
          </div>

          {loading ? (
            <div className="p-12 text-center text-[#B7B8B8]">
              Loading projects...
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="mb-4 text-red-400">{error}</p>

              <button
                type="button"
                onClick={() => fetchProjects()}
                className="rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c94e47]"
              >
                Try Again
              </button>
            </div>
          ) : projects.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="text-lg font-semibold">
                No Projects Found
              </h3>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                There are no projects matching this status.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-start">
                <thead className="bg-[#303336] text-sm text-[#B7B8B8]">
                  <tr>
                    <th className="px-6 py-4 font-medium">Project</th>
                    <th className="px-6 py-4 font-medium">Client ID</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Final Price</th>
                    <th className="px-6 py-4 font-medium">Created At</th>
                    <th className="px-6 py-4 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {projects.map((project) => (
                    <tr
                      key={project.id}
                      className="border-t border-[#4A4D50] transition hover:bg-[#414447]"
                    >
                      <td className="px-6 py-5">
                        <p className="font-medium">
                          {project.title}
                        </p>

                        <p className="mt-1 max-w-xs truncate text-sm text-[#B7B8B8]">
                          {project.description}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm">
                        {project.clientProfileId}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[project.status] ||
                            "bg-gray-500/15 text-gray-400"
                          }`}
                        >
                          {getStatusLabel(project.status)}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm">
                        {formatPrice(
                          project.finalPrice,
                          project.currency
                        )}
                      </td>

                      <td className="px-6 py-5 text-sm text-[#B7B8B8]">
                        {formatDate(project.createdAt)}
                      </td>

                      <td className="px-6 py-5">
                        <Link
                          to={`/admin/projects/${project.id}`}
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
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminProjectsPage;