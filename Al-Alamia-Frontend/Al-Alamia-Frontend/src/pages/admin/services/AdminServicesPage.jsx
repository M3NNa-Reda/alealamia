import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Plus,
  RefreshCw,
  BriefcaseBusiness,
  Power,
  Pencil,
  X,
  Save,
  CalendarDays,
  CheckCircle2,
  PauseCircle,
} from "lucide-react";

import {
  getAdminServices,
  createAdminService,
  updateAdminService,
  deactivateAdminService,
} from "../../../services/adminServices";

const initialForm = {
  name: "",
  description: "",
  isActive: true,
};

function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getAdminServices();
      setServices(Array.isArray(data) ? data : data?.items || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load services."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const openCreateModal = () => {
    setEditingService(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);

    setFormData({
      name: service.name || "",
      description: service.description || "",
      isActive: service.isActive,
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingService(null);
    setFormData(initialForm);
  };

  const handleInputChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const description = formData.description.trim();

    if (!name || !description) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (name.length > 150) {
      toast.error("Service name cannot exceed 150 characters.");
      return;
    }

    if (description.length > 2000) {
      toast.error("Description cannot exceed 2000 characters.");
      return;
    }

    const payload = {
      name,
      description,
      ...(editingService && {
        isActive: formData.isActive,
      }),
    };

    try {
      setSaving(true);

      if (editingService) {
        await updateAdminService(editingService.id, payload);
        toast.success("Service updated successfully.");
      } else {
        await createAdminService(payload);
        toast.success("Service created successfully.");
      }

      setIsModalOpen(false);
      setEditingService(null);
      setFormData(initialForm);

      await fetchServices();
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        "Something went wrong. Please try again.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (service) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${service.name}"?`
    );

    if (!confirmed) return;

    try {
      setActionId(service.id);

      await deactivateAdminService(service.id);

      toast.success("Service deactivated successfully.");
      await fetchServices();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to deactivate service."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleActivate = async (service) => {
    const confirmed = window.confirm(
      `Are you sure you want to activate "${service.name}"?`
    );

    if (!confirmed) return;

    try {
      setActionId(service.id);

      await updateAdminService(service.id, {
        name: service.name,
        description: service.description,
        isActive: true,
      });

      toast.success("Service activated successfully.");
      await fetchServices();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to activate service."
      );
    } finally {
      setActionId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const activeCount = services.filter(
    (service) => service.isActive
  ).length;

  const inactiveCount = services.length - activeCount;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[#B7B8B8]">
        Loading services...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-[#D95B53]">
              Admin Management
            </p>

            <h1 className="text-3xl font-bold">
              Services Management
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Create, update, activate, and manage platform services.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchServices}
              className="flex items-center gap-2 rounded-lg border border-[#4A4D50] px-4 py-3 text-sm transition hover:bg-[#414447]"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c94d46]"
            >
              <Plus size={18} />
              Add Service
            </button>
          </div>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                Total Services
              </p>

              <BriefcaseBusiness
                size={22}
                className="text-[#D95B53]"
              />
            </div>

            <p className="mt-3 text-3xl font-bold">
              {services.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                Active Services
              </p>

              <CheckCircle2
                size={22}
                className="text-green-400"
              />
            </div>

            <p className="mt-3 text-3xl font-bold">
              {activeCount}
            </p>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                Inactive Services
              </p>

              <PauseCircle
                size={22}
                className="text-red-400"
              />
            </div>

            <p className="mt-3 text-3xl font-bold">
              {inactiveCount}
            </p>
          </div>
        </div>

        {services.length === 0 ? (
          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] px-6 py-16 text-center">
            <BriefcaseBusiness
              size={42}
              className="mx-auto mb-4 text-[#85898C]"
            />

            <h2 className="text-xl font-semibold">
              No Services Found
            </h2>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Start by adding your first platform service.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c94d46]"
            >
              <Plus size={18} />
              Add Service
            </button>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {services.map((service) => (
              <div
                key={service.id}
                className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6 transition hover:border-[#D95B53]/60"
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D95B53]/15">
                      <BriefcaseBusiness
                        size={21}
                        className="text-[#D95B53]"
                      />
                    </div>

                    <div>
                      <h2 className="text-xl font-semibold">
                        {service.name}
                      </h2>

                      <p className="mt-1 text-xs text-[#85898C]">
                        Service #{service.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      service.isActive
                        ? "bg-green-500/15 text-green-400"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {service.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="min-h-16 text-sm leading-6 text-[#B7B8B8]">
                  {service.description || "No description provided."}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-[#303336] p-4">
                    <div className="flex items-center gap-2 text-[#B7B8B8]">
                      <CalendarDays size={16} />
                      <span className="text-xs">Created At</span>
                    </div>

                    <p className="mt-2 text-sm font-medium">
                      {formatDate(service.createdAt)}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#303336] p-4">
                    <div className="flex items-center gap-2 text-[#B7B8B8]">
                      <CalendarDays size={16} />
                      <span className="text-xs">Last Updated</span>
                    </div>

                    <p className="mt-2 text-sm font-medium">
                      {formatDate(service.updatedAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3 border-t border-[#4A4D50] pt-5">
                  <button
                    type="button"
                    onClick={() => openEditModal(service)}
                    disabled={actionId === service.id}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#D95B53] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#c94d46] disabled:opacity-50"
                  >
                    <Pencil size={16} />
                    Edit Service
                  </button>

                  {service.isActive ? (
                    <button
                      type="button"
                      onClick={() => handleDeactivate(service)}
                      disabled={actionId === service.id}
                      className="flex items-center justify-center gap-2 rounded-lg border border-red-500/40 px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      <Power size={16} />
                      {actionId === service.id
                        ? "Processing..."
                        : "Deactivate"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleActivate(service)}
                      disabled={actionId === service.id}
                      className="flex items-center justify-center gap-2 rounded-lg border border-green-500/40 px-4 py-3 text-sm font-medium text-green-400 transition hover:bg-green-500/10 disabled:opacity-50"
                    >
                      <Power size={16} />
                      {actionId === service.id
                        ? "Processing..."
                        : "Activate"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-[#4A4D50] bg-[#303336] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#4A4D50] p-6">
              <div>
                <h2 className="text-xl font-bold">
                  {editingService ? "Edit Service" : "Add New Service"}
                </h2>

                <p className="mt-1 text-sm text-[#A7A9AB]">
                  {editingService
                    ? "Update service information."
                    : "Enter the information for the new service."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-[#B7B8B8] transition hover:bg-[#414447] hover:text-white disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="serviceName"
                  className="mb-2 block text-sm font-medium"
                >
                  Service Name
                </label>

                <input
                  id="serviceName"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  maxLength={150}
                  required
                  placeholder="Enter service name"
                  className="w-full rounded-lg border border-[#4A4D50] bg-[#272A2D] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#777B7E] focus:border-[#D95B53]"
                />

                <p className="mt-1 text-right text-xs text-[#85898C]">
                  {formData.name.length}/150
                </p>
              </div>

              <div>
                <label
                  htmlFor="serviceDescription"
                  className="mb-2 block text-sm font-medium"
                >
                  Description
                </label>

                <textarea
                  id="serviceDescription"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  maxLength={2000}
                  required
                  rows={5}
                  placeholder="Describe this service..."
                  className="w-full resize-y rounded-lg border border-[#4A4D50] bg-[#272A2D] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#777B7E] focus:border-[#D95B53]"
                />

                <p className="mt-1 text-right text-xs text-[#85898C]">
                  {formData.description.length}/2000
                </p>
              </div>

              {editingService && (
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#4A4D50] bg-[#272A2D] p-4">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                    className="h-4 w-4 accent-[#D95B53]"
                  />

                  <span className="text-sm font-medium">
                    Service is active
                  </span>
                </label>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#4A4D50] pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-[#4A4D50] px-5 py-3 text-sm font-medium transition hover:bg-[#414447] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c94d46] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingService
                      ? "Save Changes"
                      : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminServicesPage;