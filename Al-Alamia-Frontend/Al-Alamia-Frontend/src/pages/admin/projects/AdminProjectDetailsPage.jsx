import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  getAdminProjectDetails,
  updateAdminProjectStatus,
} from "../../../services/adminProjectServices";
import {
  getAdminProjectMarketingSubscriptions,
  cancelAdminMarketingSubscription,
} from "../../../services/adminMarketingServices";

const statusLabels = {
  0: "Pending",
  1: "Under Review",
  2: "Price Set",
  3: "In Progress",
  4: "Completed",
  5: "Cancelled",
};

const statusStyles = {
  0: "bg-yellow-500/15 text-yellow-400",
  1: "bg-blue-500/15 text-blue-400",
  2: "bg-purple-500/15 text-purple-400",
  3: "bg-cyan-500/15 text-cyan-400",
  4: "bg-green-500/15 text-green-400",
  5: "bg-red-500/15 text-red-400",
};

const allowedTransitions = {
  0: [1, 5],
  1: [2, 5],
  2: [3, 5],
  3: [4, 5],
  4: [],
  5: [],
};

const subscriptionStatusLabels = {
  0: "Active",
  1: "Expired",
  2: "Cancelled",
};

const subscriptionStatusStyles = {
  0: "bg-green-500/15 text-green-400",
  1: "bg-yellow-500/15 text-yellow-400",
  2: "bg-red-500/15 text-red-400",
};

function AdminProjectDetailsPage() {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(true);
  const [error, setError] = useState("");

  const [newStatus, setNewStatus] = useState("");
  const [finalPrice, setFinalPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [updating, setUpdating] = useState(false);
  const [cancellingSubscriptionId, setCancellingSubscriptionId] =
    useState(null);

  const fetchSubscriptions = async () => {
    try {
      setSubscriptionsLoading(true);

      const data = await getAdminProjectMarketingSubscriptions(id);

      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load marketing subscriptions.";

      toast.error(message);
    } finally {
      setSubscriptionsLoading(false);
    }
  };

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminProjectDetails(id);
      setProject(data);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load project details.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
    fetchSubscriptions();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price, currency) => {
    if (price === null || price === undefined) {
      return "Not Set";
    }

    return `${Number(price).toLocaleString()} ${currency || ""}`;
  };

  const getStatusLabel = (status) => {
    return statusLabels[status] || "Unknown";
  };

  const availableTransitions = project
    ? allowedTransitions[project.status] || []
    : [];

  const handleStatusChange = (value) => {
    setNewStatus(value);
    setFinalPrice("");
    setNotes("");
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();

    if (newStatus === "") {
      toast.error("Please select a new project status.");
      return;
    }

    const selectedStatus = Number(newStatus);

    if (!availableTransitions.includes(selectedStatus)) {
      toast.error("This status transition is not allowed.");
      return;
    }

    if (selectedStatus === 2) {
      const price = Number(finalPrice);

      if (!finalPrice || !Number.isFinite(price) || price <= 0) {
        toast.error("Please enter a valid final price.");
        return;
      }
    }

    const requestData = {
      newStatus: selectedStatus,
      notes: notes.trim() || null,
    };

    if (selectedStatus === 2) {
      requestData.finalPrice = Number(finalPrice);
    }

    try {
      setUpdating(true);

      await updateAdminProjectStatus(id, requestData);

      toast.success("Project status updated successfully.");

      setNewStatus("");
      setFinalPrice("");
      setNotes("");

      await fetchDetails();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to update project status.";

      toast.error(message);
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelSubscription = async (subscriptionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this marketing subscription?"
    );

    if (!confirmed) return;

    try {
      setCancellingSubscriptionId(subscriptionId);

      await cancelAdminMarketingSubscription(subscriptionId);

      toast.success("Marketing subscription cancelled successfully.");

      await fetchSubscriptions();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to cancel marketing subscription.";

      toast.error(message);
    } finally {
      setCancellingSubscriptionId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#303336] text-[#B7B8B8]">
        Loading project details...
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-[#303336] p-8 text-center text-[#F3F1ED]">
        <p className="mb-5 text-red-400">
          {error || "Project not found."}
        </p>

        <button
          type="button"
          onClick={fetchDetails}
          className="rounded-lg bg-[#D95B53] px-5 py-3 font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#303336] p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/admin/projects"
          className="mb-6 inline-flex text-sm text-[#D95B53] hover:underline"
        >
          ← Back to Projects
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-[#D95B53]">
              Admin Management
            </p>

            <h1 className="text-3xl font-bold">
              Project Details
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Review project information and track its progress.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              fetchDetails();
              fetchSubscriptions();
            }}
            className="rounded-lg border border-[#4A4D50] px-5 py-3 text-sm font-medium transition hover:bg-[#414447]"
          >
            Refresh
          </button>
        </div>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">
              Project Information
            </h2>

            <span
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                statusStyles[project.status] ||
                "bg-gray-500/15 text-gray-400"
              }`}
            >
              {getStatusLabel(project.status)}
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Project ID
              </p>
              <p className="font-medium">{project.id}</p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Client Profile ID
              </p>
              <p className="font-medium">
                {project.clientProfileId}
              </p>
            </div>

            <div className="sm:col-span-2">
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Project Title
              </p>
              <p className="text-lg font-semibold">
                {project.title || "—"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Final Price
              </p>
              <p className="text-lg font-semibold">
                {formatPrice(project.finalPrice, project.currency)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Customization
              </p>
              <p className="font-medium">
                {project.hasCustomization ? "Required" : "Not Required"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Created At
              </p>
              <p className="font-medium">
                {formatDate(project.createdAt)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Last Updated
              </p>
              <p className="font-medium">
                {formatDate(project.updatedAt)}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#4A4D50] pt-6">
            <p className="mb-3 text-sm text-[#B7B8B8]">
              Project Description
            </p>

            <p className="whitespace-pre-wrap leading-7">
              {project.description || "No description provided."}
            </p>
          </div>
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <h2 className="mb-6 text-xl font-semibold">
            Project Management
          </h2>

          {availableTransitions.length > 0 ? (
            <form onSubmit={handleUpdateStatus} className="space-y-5">
              <div>
                <label
                  htmlFor="newStatus"
                  className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                >
                  New Project Status
                </label>

                <select
                  id="newStatus"
                  value={newStatus}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                  required
                >
                  <option value="">Select a status</option>

                  {availableTransitions.map((status) => (
                    <option key={status} value={status}>
                      {getStatusLabel(status)}
                    </option>
                  ))}
                </select>
              </div>

              {Number(newStatus) === 2 && (
                <div>
                  <label
                    htmlFor="finalPrice"
                    className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                  >
                    Final Price ({project.currency || "EGP"})
                  </label>

                  <input
                    id="finalPrice"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={finalPrice}
                    onChange={(e) => setFinalPrice(e.target.value)}
                    placeholder="Enter final project price"
                    className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                    required
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="notes"
                  className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                >
                  Notes
                </label>

                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder="Add notes about this status change..."
                  className="w-full resize-y rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                />

                <p className="mt-1 text-right text-xs text-[#B7B8B8]">
                  {notes.length}/500
                </p>
              </div>

              <button
                type="submit"
                disabled={updating || newStatus === ""}
                className="rounded-lg bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#c94d46] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updating ? "Updating..." : "Confirm Status Change"}
              </button>
            </form>
          ) : (
            <p className="rounded-lg border border-[#4A4D50] bg-[#303336] p-4 text-sm text-[#B7B8B8]">
              This project has reached a final status. No further status
              changes are available.
            </p>
          )}
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                Marketing Subscriptions
              </h2>
              <p className="mt-1 text-sm text-[#B7B8B8]">
                View and manage marketing packages purchased for this project.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchSubscriptions}
              disabled={subscriptionsLoading}
              className="rounded-lg border border-[#4A4D50] px-4 py-2 text-sm transition hover:bg-[#414447] disabled:opacity-50"
            >
              {subscriptionsLoading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {subscriptionsLoading ? (
            <p className="text-sm text-[#B7B8B8]">
              Loading marketing subscriptions...
            </p>
          ) : subscriptions.length > 0 ? (
            <div className="space-y-5">
              {subscriptions.map((subscription) => (
                <div
                  key={subscription.id}
                  className="rounded-lg border border-[#4A4D50] bg-[#303336] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">
                        {subscription.packageName || "Marketing Package"}
                      </h3>

                      <p className="mt-1 text-sm text-[#B7B8B8]">
                        Subscription ID: {subscription.id}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        subscriptionStatusStyles[subscription.status] ||
                        "bg-gray-500/15 text-gray-400"
                      }`}
                    >
                      {subscriptionStatusLabels[subscription.status] ||
                        "Unknown"}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <p className="mb-1 text-sm text-[#B7B8B8]">
                        Price at Purchase
                      </p>
                      <p className="font-semibold">
                        {formatPrice(
                          subscription.priceAtPurchase,
                          project.currency
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-sm text-[#B7B8B8]">
                        Marketing Package ID
                      </p>
                      <p className="font-medium">
                        {subscription.marketingPackageId}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-sm text-[#B7B8B8]">
                        Start Date
                      </p>
                      <p className="font-medium">
                        {formatDate(subscription.startDate)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-sm text-[#B7B8B8]">
                        End Date
                      </p>
                      <p className="font-medium">
                        {formatDate(subscription.endDate)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-sm text-[#B7B8B8]">
                        Created At
                      </p>
                      <p className="font-medium">
                        {formatDate(subscription.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#4A4D50] pt-5">
                    <h4 className="mb-4 font-semibold">
                      Included Services
                    </h4>

                    {subscription.items?.length > 0 ? (
                      <div className="space-y-3">
                        {subscription.items.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-lg border border-[#4A4D50] p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <p className="font-medium">
                                {item.nameSnapshot}
                              </p>

                              <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs text-blue-400">
                                Quantity: {item.quantity}
                              </span>
                            </div>

                            {item.descriptionSnapshot && (
                              <p className="mt-2 text-sm leading-6 text-[#B7B8B8]">
                                {item.descriptionSnapshot}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#B7B8B8]">
                        No included services found.
                      </p>
                    )}
                  </div>

                  {subscription.status === 0 && (
                    <div className="mt-5 flex justify-end border-t border-[#4A4D50] pt-5">
                      <button
                        type="button"
                        onClick={() =>
                          handleCancelSubscription(subscription.id)
                        }
                        disabled={
                          cancellingSubscriptionId === subscription.id
                        }
                        className="rounded-lg bg-red-500/15 px-5 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {cancellingSubscriptionId === subscription.id
                          ? "Cancelling..."
                          : "Cancel Subscription"}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-[#4A4D50] bg-[#303336] p-5 text-sm text-[#B7B8B8]">
              No marketing subscriptions found for this project.
            </p>
          )}
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <h2 className="mb-6 text-xl font-semibold">
            Requested Services
          </h2>

          {project.services?.length ? (
            <div className="space-y-4">
              {project.services.map((service) => (
                <div
                  key={service.id}
                  className="rounded-lg border border-[#4A4D50] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold">
                      {service.serviceName || "Unnamed Service"}
                    </h3>

                    <span className="text-xs text-[#B7B8B8]">
                      Service ID: {service.serviceId}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="mb-2 text-sm text-[#B7B8B8]">
                      Customization Details
                    </p>

                    <p className="leading-7">
                      {service.customizationDetails ||
                        "No additional customization details."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#B7B8B8]">
              No services found for this project.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <h2 className="mb-6 text-xl font-semibold">
            Status History
          </h2>

          {project.statusHistory?.length ? (
            <div className="space-y-5">
              {project.statusHistory
                .slice()
                .sort(
                  (a, b) =>
                    new Date(b.changedAt) - new Date(a.changedAt)
                )
                .map((history) => (
                  <div
                    key={history.id}
                    className="rounded-lg border border-[#4A4D50] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[history.newStatus] ||
                          "bg-gray-500/15 text-gray-400"
                        }`}
                      >
                        {getStatusLabel(history.newStatus)}
                      </span>

                      <span className="text-xs text-[#B7B8B8]">
                        {formatDate(history.changedAt)}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="mb-1 text-xs text-[#B7B8B8]">
                          Previous Status
                        </p>
                        <p className="text-sm font-medium">
                          {history.oldStatus === null
                            ? "Initial Status"
                            : getStatusLabel(history.oldStatus)}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-[#B7B8B8]">
                          Changed By
                        </p>
                        <p className="break-all text-sm font-medium">
                          {history.changedByUserId || "—"}
                        </p>
                      </div>
                    </div>

                    {history.notes && (
                      <div className="mt-4 border-t border-[#4A4D50] pt-4">
                        <p className="mb-2 text-xs text-[#B7B8B8]">
                          Notes
                        </p>
                        <p className="text-sm leading-6">
                          {history.notes}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-sm text-[#B7B8B8]">
              No status history available.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminProjectDetailsPage;
