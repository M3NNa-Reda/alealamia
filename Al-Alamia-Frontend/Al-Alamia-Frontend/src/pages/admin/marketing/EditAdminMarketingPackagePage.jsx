import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft, Save } from "lucide-react";

import {
  getAdminMarketingPackageDetails,
  updateAdminMarketingPackage,
} from "../../../services/adminMarketingServices";

function EditAdminMarketingPackagePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    durationMonths: 1,
    defaultPrice: 0,
    isActive: true,
  });

  useEffect(() => {
    const fetchPackage = async () => {
      try {
        setLoading(true);

        const data = await getAdminMarketingPackageDetails(id);

        setFormData({
          name: data.name || "",
          description: data.description || "",
          durationMonths: data.durationMonths ?? 1,
          defaultPrice: data.defaultPrice ?? 0,
          isActive: data.isActive ?? true,
        });
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Failed to load package details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "isActive"
          ? value === "true"
          : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter a package name.");
      return;
    }

    const duration = Number(formData.durationMonths);
    const price = Number(formData.defaultPrice);

    if (!Number.isInteger(duration) || duration < 1 || duration > 60) {
      toast.error("Duration must be between 1 and 60 months.");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      toast.error("Please enter a valid package price.");
      return;
    }

    try {
      setSaving(true);

      await updateAdminMarketingPackage(id, {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        durationMonths: duration,
        defaultPrice: price,
        isActive: formData.isActive,
      });

      toast.success("Marketing package updated successfully.");

      navigate(`/admin/marketing/packages/${id}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update marketing package."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[#B7B8B8]">
        Loading package...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-3xl">
        <Link
          to={`/admin/marketing/packages/${id}`}
          className="mb-6 inline-flex items-center gap-2 text-sm text-[#B7B8B8] transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Package Details
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-[#D95B53]">
            Admin Management
          </p>

          <h1 className="text-3xl font-bold">
            Edit Marketing Package
          </h1>

          <p className="mt-2 text-sm text-[#B7B8B8]">
            Update package information and settings.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6"
        >
          <div>
            <label className="mb-2 block text-sm text-[#B7B8B8]">
              Package Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              maxLength={150}
              required
              className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#B7B8B8]">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              maxLength={1000}
              rows={4}
              className="w-full resize-none rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-[#B7B8B8]">
                Duration (Months)
              </label>

              <input
                type="number"
                name="durationMonths"
                value={formData.durationMonths}
                onChange={handleChange}
                min="1"
                max="60"
                required
                className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#B7B8B8]">
                Default Price (EGP)
              </label>

              <input
                type="number"
                name="defaultPrice"
                value={formData.defaultPrice}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#B7B8B8]">
              Package Status
            </label>

            <select
              name="isActive"
              value={String(formData.isActive)}
              onChange={handleChange}
              className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-white outline-none focus:border-[#D95B53]"
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-[#4A4D50] pt-5">
            <Link
              to={`/admin/marketing/packages/${id}`}
              className="rounded-lg border border-[#4A4D50] px-5 py-3 text-sm transition hover:bg-[#414447]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c94d46] disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditAdminMarketingPackagePage;