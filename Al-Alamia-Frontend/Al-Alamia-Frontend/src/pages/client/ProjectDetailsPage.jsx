import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  FolderKanban,
  RefreshCw,
  LoaderCircle,
  History,
  Settings2,
  Hash,
  Pencil,
  Plus,
  Trash2,
  X,
  Save,
} from "lucide-react";

import { toast } from "react-toastify";
import ClientLayout from "../../layouts/ClientLayout";
import ProjectMarketingSection from "./component/ProjectMarketingSection";

import {
  getProjectById,
  getAvailableServices,
  updateProject,
  addProjectService,
  updateProjectService,
  deleteProjectService,
} from "../../services/projectServices";

const PROJECT_STATUSES = {
  0: {
    label: "Pending",
    description: "Your project is waiting for review.",
    className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  },
  1: {
    label: "Under Review",
    description: "Your project is currently being reviewed.",
    className: "border-blue-500/20 bg-blue-500/10 text-blue-300",
  },
  2: {
    label: "Price Set",
    description: "A price has been assigned to your project.",
    className: "border-purple-500/20 bg-purple-500/10 text-purple-300",
  },
  3: {
    label: "In Progress",
    description: "Your project is currently being worked on.",
    className: "border-cyan-500/20 bg-cyan-500/10 text-cyan-300",
  },
  4: {
    label: "Completed",
    description: "Your project has been completed.",
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  },
  5: {
    label: "Cancelled",
    description: "This project has been cancelled.",
    className: "border-red-500/20 bg-red-500/10 text-red-300",
  },
};

function getProjectStatus(status) {
  return (
    PROJECT_STATUSES[status] || {
      label: "Unknown",
      description: "Project status is unavailable.",
      className: "border-white/10 bg-white/5 text-[#B7B8B8]",
    }
  );
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatPrice(price, currency) {
  if (price == null) return "Not priced yet";

  return `${Number(price).toLocaleString("en-US")} ${currency || ""}`.trim();
}

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    error.response?.data?.title ||
    error.response?.data?.detail ||
    fallback
  );
}

function ProjectDetailsPage() {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);

  const [availableServices, setAvailableServices] = useState([]);

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showAddServiceForm, setShowAddServiceForm] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);

  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    hasCustomization: false,
  });

  const [newService, setNewService] = useState({
    serviceId: "",
    customizationDetails: "",
  });

  const [serviceForm, setServiceForm] = useState({
    customizationDetails: "",
  });

  const canEdit = project?.status === 0 || project?.status === 1;

  const fetchProject = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProjectById(id);

      if (!data || typeof data !== "object") {
        throw new Error("Invalid project response.");
      }

      setProject(data);
    } catch (error) {
      if (error.response?.status === 404) {
        setError(
          "This project was not found or you do not have access to it."
        );
      } else {
        setError(
          getErrorMessage(
            error,
            "Unable to load project details. Please try again."
          )
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchAvailableServices = useCallback(async () => {
    try {
      const data = await getAvailableServices();

      setAvailableServices(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Unable to load available services.");
    }
  }, []);

  useEffect(() => {
    fetchProject();
    fetchAvailableServices();
  }, [fetchProject, fetchAvailableServices]);

  useEffect(() => {
    if (project) {
      setProjectForm({
        title: project.title || "",
        description: project.description || "",
        hasCustomization: Boolean(project.hasCustomization),
      });
    }
  }, [project]);

  const handleProjectFormChange = (event) => {
    const { name, value, type, checked } = event.target;

    setProjectForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleUpdateProject = async (event) => {
    event.preventDefault();

    if (!projectForm.title.trim() || !projectForm.description.trim()) {
      toast.error("Title and description are required.");
      return;
    }

    try {
      setSaving(true);

      await updateProject(id, {
        title: projectForm.title.trim(),
        description: projectForm.description.trim(),
        hasCustomization: projectForm.hasCustomization,
      });

      toast.success("Project updated successfully.");
      setShowProjectForm(false);
      await fetchProject();
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to update project.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddService = async (event) => {
    event.preventDefault();

    if (!newService.serviceId) {
      toast.error("Please select a service.");
      return;
    }

    try {
      setSaving(true);

      await addProjectService(id, {
        serviceId: Number(newService.serviceId),
        customizationDetails: newService.customizationDetails.trim(),
      });

      toast.success("Service added successfully.");

      setNewService({
        serviceId: "",
        customizationDetails: "",
      });

      setShowAddServiceForm(false);
      await fetchProject();
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to add service.")
      );
    } finally {
      setSaving(false);
    }
  };

  const startEditingService = (service) => {
    setEditingServiceId(service.id);

    setServiceForm({
      customizationDetails: service.customizationDetails || "",
    });
  };

  const handleUpdateService = async (event, serviceId) => {
    event.preventDefault();

    try {
      setSaving(true);

      await updateProjectService(id, serviceId, {
        customizationDetails: serviceForm.customizationDetails.trim(),
      });

      toast.success("Service updated successfully.");

      setEditingServiceId(null);
      await fetchProject();
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to update service.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (serviceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this service from the project?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      await deleteProjectService(id, serviceId);

      toast.success("Service removed successfully.");
      await fetchProject();
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to remove service.")
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ClientLayout>
        <div className="flex min-h-[400px] flex-col items-center justify-center">
          <LoaderCircle
            size={35}
            className="animate-spin text-[#D95B53]"
          />

          <p className="mt-4 text-sm text-[#B7B8B8]">
            Loading project details...
          </p>
        </div>
      </ClientLayout>
    );
  }

  if (error) {
    return (
      <ClientLayout>
        <div className="mx-auto max-w-3xl">
          <Link
            to="/client/projects"
            className="mb-6 inline-flex items-center gap-2 text-sm text-[#B7B8B8] transition hover:text-[#F08077]"
          >
            <ArrowLeft size={17} />
            Back to My Projects
          </Link>

          <div className="rounded-2xl border border-red-500/20 bg-[#3A3D40] p-10 text-center">
            <h2 className="text-xl font-bold text-[#F3F1ED]">
              Unable to Load Project
            </h2>

            <p className="mt-3 text-sm leading-6 text-red-300">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchProject}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94D46]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        </div>
      </ClientLayout>
    );
  }

  const status = getProjectStatus(project.status);

  const services = Array.isArray(project.services)
    ? project.services
    : [];

  const selectedServiceIds = services.map((service) =>
    Number(service.serviceId)
  );

  const servicesToAdd = availableServices.filter(
    (service) => !selectedServiceIds.includes(Number(service.id))
  );

  const statusHistory = Array.isArray(project.statusHistory)
    ? [...project.statusHistory].sort(
        (a, b) =>
          new Date(b.changedAt).getTime() -
          new Date(a.changedAt).getTime()
      )
    : [];

  return (
    <ClientLayout>
      <div className="mx-auto max-w-5xl space-y-7">
        <div>
          <Link
            to="/client/projects"
            className="mb-5 inline-flex items-center gap-2 text-sm text-[#B7B8B8] transition hover:text-[#F08077]"
          >
            <ArrowLeft size={17} />
            Back to My Projects
          </Link>

          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-[#D95B53]">
            CLIENT WORKSPACE
          </p>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold text-[#929596]">
                PROJECT #{project.id}
              </p>

              <h1 className="break-words text-3xl font-bold text-[#F3F1ED]">
                {project.title}
              </h1>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                Project details and progress overview.
              </p>
            </div>

            <span
              className={`inline-flex w-fit items-center rounded-full border px-4 py-2 text-sm font-semibold ${status.className}`}
            >
              {status.label}
            </span>
          </div>
        </div>

        {!canEdit && (
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4 text-sm text-blue-200">
            This project can no longer be edited because its current status
            does not allow changes.
          </div>
        )}

        <section className="rounded-2xl border border-white/10 bg-[#3A3D40] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#F08077]">
                <FolderKanban size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#F3F1ED]">
                  Project Overview
                </h2>

                <p className="text-xs text-[#929596]">
                  Basic project information
                </p>
              </div>
            </div>

            {canEdit && (
              <button
                type="button"
                onClick={() => setShowProjectForm((previous) => !previous)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-semibold text-[#F3F1ED] transition hover:bg-white/5"
              >
                {showProjectForm ? <X size={16} /> : <Pencil size={16} />}
                {showProjectForm ? "Close" : "Edit Project"}
              </button>
            )}
          </div>

          {showProjectForm ? (
            <form
              onSubmit={handleUpdateProject}
              className="mt-7 space-y-5 border-t border-white/10 pt-6"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-[#B7B8B8]">
                  Project Title
                </label>

                <input
                  type="text"
                  name="title"
                  maxLength={200}
                  value={projectForm.title}
                  onChange={handleProjectFormChange}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#B7B8B8]">
                  Description
                </label>

                <textarea
                  name="description"
                  maxLength={4000}
                  rows={5}
                  value={projectForm.description}
                  onChange={handleProjectFormChange}
                  required
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-[#B7B8B8]">
                <input
                  type="checkbox"
                  name="hasCustomization"
                  checked={projectForm.hasCustomization}
                  onChange={handleProjectFormChange}
                  className="h-4 w-4 accent-[#D95B53]"
                />
                This project requires customization.
              </label>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94D46] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                Save Changes
              </button>
            </form>
          ) : (
            <>
              <div className="mt-7">
                <h3 className="mb-2 text-sm font-semibold text-[#B7B8B8]">
                  Description
                </h3>

                <p className="whitespace-pre-wrap text-sm leading-7 text-[#F3F1ED]">
                  {project.description || "No description provided."}
                </p>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 border-t border-white/10 pt-6 sm:grid-cols-2 lg:grid-cols-3">
                <InfoItem
                  icon={<Hash size={18} />}
                  label="Project ID"
                  value={project.id}
                />

                <InfoItem
                  icon={<CircleDollarSign size={18} />}
                  label="Final Price"
                  value={formatPrice(project.finalPrice, project.currency)}
                />

                <InfoItem
                  icon={<CalendarDays size={18} />}
                  label="Created At"
                  value={formatDate(project.createdAt)}
                />

                <InfoItem
                  icon={<Clock3 size={18} />}
                  label="Last Updated"
                  value={formatDate(project.updatedAt)}
                />

                <InfoItem
                  icon={<Settings2 size={18} />}
                  label="Customization"
                  value={project.hasCustomization ? "Required" : "Not required"}
                />

                <InfoItem
                  icon={<CircleDollarSign size={18} />}
                  label="Currency"
                  value={project.currency || "Not available"}
                />
              </div>
            </>
          )}
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#3A3D40] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#F3F1ED]">
                Selected Services
              </h2>

              <p className="mt-1 text-sm text-[#B7B8B8]">
                Services included in this project.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-[#45494C] px-3 py-1.5 text-xs font-semibold text-[#F3F1ED]">
                {services.length} services
              </span>

              {canEdit && (
                <button
                  type="button"
                  onClick={() => setShowAddServiceForm((previous) => !previous)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D95B53] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#C94D46]"
                >
                  {showAddServiceForm ? <X size={15} /> : <Plus size={15} />}
                  {showAddServiceForm ? "Close" : "Add Service"}
                </button>
              )}
            </div>
          </div>

          {showAddServiceForm && canEdit && (
            <form
              onSubmit={handleAddService}
              className="mt-6 space-y-4 rounded-xl border border-white/10 bg-[#303234] p-5"
            >
              <h3 className="font-semibold text-[#F3F1ED]">
                Add a New Service
              </h3>

              <div>
                <label className="mb-2 block text-sm text-[#B7B8B8]">
                  Select Service
                </label>

                <select
                  value={newService.serviceId}
                  onChange={(event) =>
                    setNewService((previous) => ({
                      ...previous,
                      serviceId: event.target.value,
                    }))
                  }
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#3A3D40] px-4 py-3 text-sm text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                >
                  <option value="">Choose a service</option>

                  {servicesToAdd.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name || service.serviceName || `Service #${service.id}`}
                    </option>
                  ))}
                </select>

                {servicesToAdd.length === 0 && (
                  <p className="mt-2 text-xs text-amber-300">
                    There are no additional services available to add.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#B7B8B8]">
                  Customization Details
                </label>

                <textarea
                  rows={3}
                  maxLength={2000}
                  value={newService.customizationDetails}
                  onChange={(event) =>
                    setNewService((previous) => ({
                      ...previous,
                      customizationDetails: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#3A3D40] px-4 py-3 text-sm text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                  placeholder="Describe any special requirements..."
                />
              </div>

              <button
                type="submit"
                disabled={saving || servicesToAdd.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94D46] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Plus size={17} />
                )}
                Add Service
              </button>
            </form>
          )}

          {services.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#303234] p-8 text-center">
              <p className="text-sm text-[#B7B8B8]">
                No services are associated with this project.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {services.map((service) => (
                <article
                  key={service.id}
                  className="rounded-xl border border-white/10 bg-[#303234] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-[#F3F1ED]">
                      {service.serviceName || "Unnamed Service"}
                    </h3>

                    <span className="rounded-lg bg-[#45494C] px-2 py-1 text-xs text-[#B7B8B8]">
                      #{service.serviceId}
                    </span>
                  </div>

                  {editingServiceId === service.id ? (
                    <form
                      onSubmit={(event) =>
                        handleUpdateService(event, service.serviceId)
                      }
                      className="mt-4 space-y-3"
                    >
                      <label className="block text-xs font-medium text-[#929596]">
                        Customization Details
                      </label>

                      <textarea
                        rows={4}
                        maxLength={2000}
                        value={serviceForm.customizationDetails}
                        onChange={(event) =>
                          setServiceForm({
                            customizationDetails: event.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#3A3D40] px-3 py-3 text-sm text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                      />

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#D95B53] px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
                        >
                          <Save size={14} />
                          Save
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingServiceId(null)}
                          className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[#B7B8B8]"
                        >
                          <X size={14} />
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="mt-4">
                        <p className="text-xs font-medium text-[#929596]">
                          Customization Details
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#B7B8B8]">
                          {service.customizationDetails ||
                            "No custom requirements provided."}
                        </p>
                      </div>

                      <p className="mt-4 border-t border-white/10 pt-3 text-xs text-[#85898B]">
                        Added: {formatDate(service.createdAt)}
                      </p>

                      {canEdit && (
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                          <button
                            type="button"
                            onClick={() => startEditingService(service)}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[#B7B8B8] transition hover:bg-white/5 hover:text-white"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteService(service.serviceId)}
                            disabled={saving}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-60"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <ProjectMarketingSection projectId={project.id} />

        <section className="rounded-2xl border border-white/10 bg-[#3A3D40] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#F08077]">
              <History size={21} />
            </div>

            <div>
              <h2 className="font-bold text-[#F3F1ED]">
                Status History
              </h2>

              <p className="text-xs text-[#929596]">
                Track changes to your project status.
              </p>
            </div>
          </div>

          {statusHistory.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#303234] p-8 text-center">
              <p className="text-sm text-[#B7B8B8]">
                No status history available yet.
              </p>
            </div>
          ) : (
            <div className="mt-7 space-y-6">
              {statusHistory.map((history) => {
                const newStatus = getProjectStatus(history.newStatus);

                const oldStatus =
                  history.oldStatus == null
                    ? null
                    : getProjectStatus(history.oldStatus);

                return (
                  <div
                    key={history.id}
                    className="relative border-s border-white/10 pb-2 ps-6 last:border-s-transparent"
                  >
                    <span className="absolute -start-[7px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#D95B53] ring-4 ring-[#3A3D40]">
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    </span>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        {oldStatus && (
                          <>
                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-medium ${oldStatus.className}`}
                            >
                              {oldStatus.label}
                            </span>

                            <span className="text-[#929596]">→</span>
                          </>
                        )}

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${newStatus.className}`}
                        >
                          {newStatus.label}
                        </span>
                      </div>

                      <span className="text-xs text-[#929596]">
                        {formatDate(history.changedAt)}
                      </span>
                    </div>

                    {history.notes && (
                      <p className="mt-3 text-sm leading-6 text-[#B7B8B8]">
                        {history.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="flex justify-start">
          <Link
            to="/client/projects"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-[#B7B8B8] transition hover:bg-white/5 hover:text-[#F3F1ED]"
          >
            <ArrowLeft size={17} />
            Back to My Projects
          </Link>
        </div>
      </div>
    </ClientLayout>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-[#F08077]">{icon}</div>

      <div className="min-w-0">
        <p className="text-xs text-[#929596]">{label}</p>

        <p className="mt-1 break-words text-sm font-semibold text-[#F3F1ED]">
          {value}
        </p>
      </div>
    </div>
  );
}

export default ProjectDetailsPage;