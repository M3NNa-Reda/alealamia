import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  Plus,
  RefreshCw,
  ArrowUpRight,
  CircleDollarSign,
  Clock3,
} from "lucide-react";

import ClientLayout from "../../layouts/ClientLayout";
import { getMyProjects } from "../../services/projectServices";

const PROJECT_STATUSES = {
  0: {
    label: "Pending",
    className: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  },
  1: {
    label: "Under Review",
    className: "bg-blue-500/10 text-blue-300 border-blue-500/20",
  },
  2: {
    label: "Price Set",
    className: "bg-purple-500/10 text-purple-300 border-purple-500/20",
  },
  3: {
    label: "In Progress",
    className: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
  },
  4: {
    label: "Completed",
    className: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  },
  5: {
    label: "Cancelled",
    className: "bg-red-500/10 text-red-300 border-red-500/20",
  },
};

function getProjectStatus(status) {
  return (
    PROJECT_STATUSES[status] || {
      label: "Unknown",
      className: "bg-white/5 text-[#B7B8B8] border-white/10",
    }
  );
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatPrice(price, currency) {
  if (price == null) return "Not priced yet";

  return `${Number(price).toLocaleString("en-US")} ${currency || ""}`.trim();
}

function ClientProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyProjects();
      setProjects(Array.isArray(data) ? data : []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load your projects. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const totalProjects = projects.length;

  const pricedProjects = projects.filter(
    (project) => project.status >= 2 && project.status <= 4
  ).length;

  const awaitingPriceProjects = projects.filter(
    (project) => project.status === 0 || project.status === 1
  ).length;

  return (
    <ClientLayout>
      <div className="mx-auto max-w-7xl space-y-8">

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-[#D95B53]">
              CLIENT WORKSPACE
            </p>

            <h1 className="text-3xl font-bold text-[#F3F1ED]">
              My Projects
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Manage your projects and keep track of their progress.
            </p>
          </div>

          <Link
            to="/client/projects/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 font-semibold text-white transition hover:bg-[#C94D46]"
          >
            <Plus size={19} />
            Create New Project
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <StatCard
            title="Total Projects"
            value={totalProjects}
            description="All your submitted projects"
            icon={<FolderKanban size={21} />}
            loading={loading}
          />

          <StatCard
            title="Priced Projects"
            value={pricedProjects}
            description="Projects with an assigned price"
            icon={<CircleDollarSign size={21} />}
            loading={loading}
          />

          <StatCard
            title="Awaiting Pricing"
            value={awaitingPriceProjects}
            description="Waiting for admin review"
            icon={<Clock3 size={21} />}
            loading={loading}
          />
        </div>

        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#F3F1ED]">
                All Projects
              </h2>

              <p className="mt-1 text-sm text-[#B7B8B8]">
                View and follow your project requests.
              </p>
            </div>

            <span className="text-sm text-[#B7B8B8]">
              {loading ? "Loading..." : `${totalProjects} projects`}
            </span>
          </div>

          {loading && (
            <div className="rounded-2xl border border-white/10 bg-[#3A3D40] p-12 text-center">
              <RefreshCw
                size={30}
                className="mx-auto mb-4 animate-spin text-[#D95B53]"
              />

              <p className="text-sm text-[#B7B8B8]">
                Loading your projects...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-500/20 bg-[#3A3D40] p-10 text-center">
              <h3 className="text-lg font-bold text-[#F3F1ED]">
                Something went wrong
              </h3>

              <p className="mt-2 text-sm text-red-300">{error}</p>

              <button
                type="button"
                onClick={fetchProjects}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#D95B53] px-5 py-2.5 font-semibold text-white transition hover:bg-[#C94D46]"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && projects.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#3A3D40] p-12 text-center">
              <FolderKanban
                size={38}
                className="mx-auto mb-5 text-[#D95B53]"
              />

              <h3 className="text-xl font-bold text-[#F3F1ED]">
                No Projects Yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#B7B8B8]">
                You haven't created any projects yet. Start by submitting
                your first project request.
              </p>

              <Link
                to="/client/projects/create"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#C94D46]"
              >
                <Plus size={18} />
                Create Your First Project
              </Link>
            </div>
          )}

          {!loading && !error && projects.length > 0 && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {projects.map((project) => {
                const status = getProjectStatus(project.status);

                return (
                  <article
                    key={project.id}
                    className="rounded-2xl border border-white/10 bg-[#3A3D40] p-6 transition hover:border-white/20 hover:bg-[#3E4144]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="mb-2 text-xs font-semibold tracking-wider text-[#D95B53]">
                          PROJECT #{project.id}
                        </p>

                        <h3 className="break-words text-lg font-bold text-[#F3F1ED]">
                          {project.title}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#B7B8B8]">
                      {project.description || "No description provided."}
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-[#929596]">
                          Final Price
                        </p>

                        <p className="mt-1 font-bold text-[#F3F1ED]">
                          {formatPrice(project.finalPrice, project.currency)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#929596]">
                          Created At
                        </p>

                        <p className="mt-1 font-semibold text-[#F3F1ED]">
                          {formatDate(project.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                      <span className="text-xs text-[#929596]">
                        Project ID: {project.id}
                      </span>

                      <Link
                        to={`/client/projects/${project.id}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#F08077] transition hover:text-[#FF9A91]"
                      >
                        View Details
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </ClientLayout>
  );
}

function StatCard({ title, value, description, icon, loading }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#3A3D40] p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#B7B8B8]">{title}</p>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#F08077]">
          {icon}
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-[#F3F1ED]">
        {loading ? "..." : value}
      </h2>

      <p className="mt-2 text-xs text-[#929596]">{description}</p>
    </div>
  );
}

export default ClientProjectsPage;
