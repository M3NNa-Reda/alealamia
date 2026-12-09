import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft, Save } from "lucide-react";

import {
  createAdminMarketingPackage,
} from "../../../services/adminMarketingServices";

function CreateAdminMarketingPackagePage() {
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    durationMonths: 1,
    defaultPrice: 0,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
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

      await createAdminMarketingPackage({
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        durationMonths: duration,
        defaultPrice: price,
      });

      toast.success("Marketing package created successfully.");

      navigate("/admin/marketing/packages");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to create marketing package."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-3xl">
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
            Create Marketing Package
          </h1>

          <p className="mt-2 text-sm text-[#B7B8B8]">
            Add a new marketing package to the platform.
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
              placeholder="Enter package name"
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
              placeholder="Describe this marketing package..."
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
                step="1"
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

          <div className="flex flex-wrap justify-end gap-3 border-t border-[#4A4D50] pt-5">
            <Link
              to="/admin/marketing/packages"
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
              {saving ? "Creating..." : "Create Package"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateAdminMarketingPackagePage;