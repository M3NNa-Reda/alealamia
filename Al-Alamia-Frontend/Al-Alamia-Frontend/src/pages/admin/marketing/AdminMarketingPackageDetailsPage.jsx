import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Package,
  Clock,
  Banknote,
  ListChecks,
  CalendarDays,
  Plus,
  X,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  getAdminMarketingPackageDetails,
  addAdminMarketingPackageItem,
  updateAdminMarketingPackageItem,
  deactivateAdminMarketingPackageItem,
} from "../../../services/adminMarketingServices";

function AdminMarketingPackageDetailsPage() {
  const { id } = useParams();

  const [marketingPackage, setMarketingPackage] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showAddForm, setShowAddForm] = useState(false);
  const [adding, setAdding] = useState(false);

  const [editingItemId, setEditingItemId] = useState(null);
  const [savingItem, setSavingItem] = useState(false);
  const [deactivatingItemId, setDeactivatingItemId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    defaultQuantity: 1,
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
    defaultQuantity: 1,
    isActive: true,
  });

  const fetchPackageDetails = async () => {
    try {
      setLoading(true);

      const data = await getAdminMarketingPackageDetails(id);
      setMarketingPackage(data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load package details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackageDetails();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditFormData((previous) => ({
      ...previous,
      [name]: name === "isActive" ? value === "true" : value,
    }));
  };

  const validateItem = (name, quantity) => {
    if (!name.trim()) {
      toast.error("Please enter an item name.");
      return false;
    }

    const parsedQuantity = Number(quantity);

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 100000
    ) {
      toast.error("Quantity must be between 1 and 100000.");
      return false;
    }

    return true;
  };

  const handleAddItem = async (event) => {
    event.preventDefault();

    if (!validateItem(formData.name, formData.defaultQuantity)) {
      return;
    }

    try {
      setAdding(true);

      await addAdminMarketingPackageItem(id, {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        defaultQuantity: Number(formData.defaultQuantity),
      });

      toast.success("Package item added successfully.");

      setFormData({
        name: "",
        description: "",
        defaultQuantity: 1,
      });

      setShowAddForm(false);

      await fetchPackageDetails();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to add package item."
      );
    } finally {
      setAdding(false);
    }
  };

  const handleStartEdit = (item) => {
    setEditingItemId(item.id);

    setEditFormData({
      name: item.name || "",
      description: item.description || "",
      defaultQuantity: item.defaultQuantity,
      isActive: item.isActive,
    });
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);

    setEditFormData({
      name: "",
      description: "",
      defaultQuantity: 1,
      isActive: true,
    });
  };

  const handleUpdateItem = async (event, itemId) => {
    event.preventDefault();

    if (
      !validateItem(
        editFormData.name,
        editFormData.defaultQuantity
      )
    ) {
      return;
    }

    try {
      setSavingItem(true);

      await updateAdminMarketingPackageItem(itemId, {
        name: editFormData.name.trim(),
        description: editFormData.description.trim() || null,
        defaultQuantity: Number(editFormData.defaultQuantity),
        isActive: editFormData.isActive,
      });

      toast.success("Package item updated successfully.");

      setEditingItemId(null);

      await fetchPackageDetails();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update package item."
      );
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeactivateItem = async (itemId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this package item?"
    );

    if (!confirmed) return;

    try {
      setDeactivatingItemId(itemId);

      await deactivateAdminMarketingPackageItem(itemId);

      toast.success("Package item deactivated successfully.");

      await fetchPackageDetails();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to deactivate package item."
      );
    } finally {
      setDeactivatingItemId(null);
    }
  };

  const formatPrice = (price) =>
    `${Number(price || 0).toLocaleString("en-US")} EGP`;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[#B7B8B8]">
        Loading package details...
      </div>
    );
  }

  if (!marketingPackage) {
    return (
      <div className="min-h-screen p-8 text-center text-[#F3F1ED]">
        <h2 className="text-xl font-semibold">
          Package Not Found
        </h2>

        <Link
          to="/admin/marketing/packages"
          className="mt-5 inline-flex items-center gap-2 text-[#D95B53]"
        >
          <ArrowLeft size={17} />
          Back to Marketing Packages
        </Link>
      </div>
    );
  }

  const items = marketingPackage.items || [];

  return (
    <div className="min-h-screen p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/admin/marketing/packages"
          className="mb-6 inline-flex items-center gap-2 text-sm text-[#B7B8B8] transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Marketing Packages
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-[#D95B53]">
            Admin Management
          </p>

          <h1 className="text-3xl font-bold">
            {marketingPackage.name}
          </h1>

          <p className="mt-2 text-sm text-[#B7B8B8]">
            Manage marketing package details and items.
          </p>
        </div>

        <div className="mb-8 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <Package size={24} className="text-[#D95B53]" />

                <h2 className="text-xl font-semibold">
                  Package Information
                </h2>
              </div>

              <p className="mt-3 text-sm text-[#B7B8B8]">
                {marketingPackage.description ||
                  "No description provided."}
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                marketingPackage.isActive
                  ? "bg-green-500/15 text-green-400"
                  : "bg-red-500/15 text-red-400"
              }`}
            >
              {marketingPackage.isActive ? "Active" : "Inactive"}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-lg bg-[#303336] p-4">
              <div className="flex items-center gap-2 text-[#B7B8B8]">
                <Banknote size={18} />
                <span className="text-sm">Default Price</span>
              </div>

              <p className="mt-3 text-xl font-bold">
                {formatPrice(marketingPackage.defaultPrice)}
              </p>
            </div>

            <div className="rounded-lg bg-[#303336] p-4">
              <div className="flex items-center gap-2 text-[#B7B8B8]">
                <Clock size={18} />
                <span className="text-sm">Duration</span>
              </div>

              <p className="mt-3 text-xl font-bold">
                {marketingPackage.durationMonths}{" "}
                {marketingPackage.durationMonths === 1
                  ? "Month"
                  : "Months"}
              </p>
            </div>

            <div className="rounded-lg bg-[#303336] p-4">
              <div className="flex items-center gap-2 text-[#B7B8B8]">
                <CalendarDays size={18} />
                <span className="text-sm">Created At</span>
              </div>

              <p className="mt-3 text-sm font-semibold">
                {marketingPackage.createdAt
                  ? new Date(
                      marketingPackage.createdAt
                    ).toLocaleDateString()
                  : "Not available"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <ListChecks
                  size={23}
                  className="text-[#D95B53]"
                />

                <h2 className="text-xl font-semibold">
                  Package Items
                </h2>
              </div>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                Services and quantities included in this package.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-[#303336] px-3 py-2 text-sm">
                {items.length} Items
              </span>

              <button
                type="button"
                onClick={() => setShowAddForm((previous) => !previous)}
                className="flex items-center gap-2 rounded-lg bg-[#D95B53] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c94d46]"
              >
                {showAddForm ? <X size={17} /> : <Plus size={17} />}
                {showAddForm ? "Close" : "Add Item"}
              </button>
            </div>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddItem}
              className="mb-6 rounded-lg border border-[#4A4D50] bg-[#303336] p-5"
            >
              <h3 className="mb-5 text-lg font-semibold">
                Add New Package Item
              </h3>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-[#B7B8B8]">
                    Item Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={150}
                    required
                    placeholder="e.g. Social Media Posts"
                    className="w-full rounded-lg border border-[#4A4D50] bg-[#3A3D40] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-[#B7B8B8]">
                    Default Quantity
                  </label>

                  <input
                    type="number"
                    name="defaultQuantity"
                    value={formData.defaultQuantity}
                    onChange={handleChange}
                    min="1"
                    max="100000"
                    required
                    className="w-full rounded-lg border border-[#4A4D50] bg-[#3A3D40] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm text-[#B7B8B8]">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    maxLength={500}
                    rows={3}
                    placeholder="Describe this service..."
                    className="w-full resize-none rounded-lg border border-[#4A4D50] bg-[#3A3D40] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-lg border border-[#4A4D50] px-5 py-2.5 text-sm transition hover:bg-[#414447]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={adding}
                  className="rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c94d46] disabled:opacity-50"
                >
                  {adding ? "Adding..." : "Save Item"}
                </button>
              </div>
            </form>
          )}

          {items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#4A4D50] px-5 py-12 text-center">
              <Package
                size={38}
                className="mx-auto mb-3 text-[#85898C]"
              />

              <h3 className="font-semibold">
                No Package Items
              </h3>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                This package does not have any items yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#4A4D50] bg-[#303336] p-5"
                >
                  {editingItemId === item.id ? (
                    <form
                      onSubmit={(event) =>
                        handleUpdateItem(event, item.id)
                      }
                    >
                      <h3 className="mb-5 text-lg font-semibold">
                        Edit Package Item
                      </h3>

                      <div className="space-y-4">
                        <div>
                          <label className="mb-2 block text-sm text-[#B7B8B8]">
                            Item Name
                          </label>

                          <input
                            type="text"
                            name="name"
                            value={editFormData.name}
                            onChange={handleEditChange}
                            maxLength={150}
                            required
                            className="w-full rounded-lg border border-[#4A4D50] bg-[#3A3D40] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm text-[#B7B8B8]">
                            Default Quantity
                          </label>

                          <input
                            type="number"
                            name="defaultQuantity"
                            value={editFormData.defaultQuantity}
                            onChange={handleEditChange}
                            min="1"
                            max="100000"
                            required
                            className="w-full rounded-lg border border-[#4A4D50] bg-[#3A3D40] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm text-[#B7B8B8]">
                            Description
                          </label>

                          <textarea
                            name="description"
                            value={editFormData.description}
                            onChange={handleEditChange}
                            maxLength={500}
                            rows={3}
                            className="w-full resize-none rounded-lg border border-[#4A4D50] bg-[#3A3D40] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm text-[#B7B8B8]">
                            Status
                          </label>

                          <select
                            name="isActive"
                            value={String(editFormData.isActive)}
                            onChange={handleEditChange}
                            className="w-full rounded-lg border border-[#4A4D50] bg-[#3A3D40] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
                          >
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                          </select>
                        </div>
                      </div>

                      <div className="mt-5 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={savingItem}
                          className="rounded-lg border border-[#4A4D50] px-4 py-2.5 text-sm transition hover:bg-[#414447]"
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={savingItem}
                          className="rounded-lg bg-[#D95B53] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c94d46] disabled:opacity-50"
                        >
                          {savingItem ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-semibold">
                          {item.name}
                        </h3>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            item.isActive
                              ? "bg-green-500/15 text-green-400"
                              : "bg-red-500/15 text-red-400"
                          }`}
                        >
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-[#B7B8B8]">
                        {item.description ||
                          "No description provided."}
                      </p>

                      <div className="mt-4 border-t border-[#4A4D50] pt-4">
                        <p className="text-sm text-[#B7B8B8]">
                          Default Quantity
                        </p>

                        <p className="mt-1 text-lg font-bold">
                          {item.defaultQuantity}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="flex items-center gap-2 rounded-lg border border-[#4A4D50] px-4 py-2 text-sm transition hover:bg-[#414447]"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        {item.isActive && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDeactivateItem(item.id)
                            }
                            disabled={deactivatingItemId === item.id}
                            className="flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                            {deactivatingItemId === item.id
                              ? "Deactivating..."
                              : "Deactivate"}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminMarketingPackageDetailsPage;