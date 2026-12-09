import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Plus,
  RefreshCw,
  Package,
  Clock,
  Banknote,
  Eye,
  Power,
  Pencil,
} from "lucide-react";

import {
  getAdminMarketingPackages,
  deactivateAdminMarketingPackage,
} from "../../../services/adminMarketingServices";

function AdminMarketingPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deactivatingId, setDeactivatingId] = useState(null);

  const fetchPackages = async () => {
    try {
      setLoading(true);

      const data = await getAdminMarketingPackages();
      setPackages(Array.isArray(data) ? data : data?.items || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load marketing packages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleDeactivate = async (packageId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this package?"
    );

    if (!confirmed) return;

    try {
      setDeactivatingId(packageId);

      await deactivateAdminMarketingPackage(packageId);

      toast.success("Package deactivated successfully.");
      await fetchPackages();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to deactivate package."
      );
    } finally {
      setDeactivatingId(null);
    }
  };

  const formatPrice = (price) => {
    return `${Number(price || 0).toLocaleString("en-US")} EGP`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-[#B7B8B8]">
        Loading marketing packages...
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
              Marketing Packages
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Create, manage, and monitor marketing packages.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchPackages}
              className="flex items-center gap-2 rounded-lg border border-[#4A4D50] px-4 py-3 text-sm transition hover:bg-[#414447]"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <Link
              to="/admin/marketing/packages/create"
              className="flex items-center gap-2 rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c94d46]"
            >
              <Plus size={18} />
              Create Package
            </Link>
          </div>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                Total Packages
              </p>
              <Package className="text-[#D95B53]" size={22} />
            </div>
            <p className="mt-3 text-3xl font-bold">
              {packages.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#B7B8B8]">
                Active Packages
              </p>
              <Power className="text-green-400" size={22} />
            </div>
            <p className="mt-3 text-3xl font-bold">
              {packages.filter((item) => item.isActive).length}
            </p>
          </div>
        </div>

        {packages.length === 0 ? (
          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] px-6 py-16 text-center">
            <Package
              size={42}
              className="mx-auto mb-4 text-[#85898C]"
            />

            <h2 className="text-xl font-semibold">
              No Marketing Packages
            </h2>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Start by creating your first marketing package.
            </p>

            <Link
              to="/admin/marketing/packages/create"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white hover:bg-[#c94d46]"
            >
              <Plus size={18} />
              Create Package
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {packages.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6 transition hover:border-[#D95B53]/60"
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">
                      {item.name}
                    </h2>

                    <p className="mt-2 text-sm text-[#B7B8B8]">
                      {item.description || "No description provided."}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      item.isActive
                        ? "bg-green-500/15 text-green-400"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {item.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="mb-6 grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-[#303336] p-4">
                    <div className="flex items-center gap-2 text-[#B7B8B8]">
                      <Banknote size={17} />
                      <span className="text-xs">Default Price</span>
                    </div>

                    <p className="mt-2 font-semibold">
                      {formatPrice(item.defaultPrice)}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#303336] p-4">
                    <div className="flex items-center gap-2 text-[#B7B8B8]">
                      <Clock size={17} />
                      <span className="text-xs">Duration</span>
                    </div>

                    <p className="mt-2 font-semibold">
                      {item.durationMonths}{" "}
                      {item.durationMonths === 1 ? "Month" : "Months"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-[#4A4D50] pt-5">
                  <Link
                    to={`/admin/marketing/packages/${item.id}`}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#D95B53] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#c94d46]"
                  >
                    <Eye size={17} />
                    Manage Package
                  </Link>

                  <Link
                    to={`/admin/marketing/packages/${item.id}/edit`}
                    className="flex items-center justify-center gap-2 rounded-lg border border-[#4A4D50] px-4 py-3 text-sm font-medium text-[#F3F1ED] transition hover:bg-[#414447]"
                  >
                    <Pencil size={16} />
                    Edit Package
                  </Link>

                  {item.isActive && (
                    <button
                      type="button"
                      onClick={() => handleDeactivate(item.id)}
                      disabled={deactivatingId === item.id}
                      className="rounded-lg border border-red-500/40 px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {deactivatingId === item.id
                        ? "Deactivating..."
                        : "Deactivate"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminMarketingPackagesPage;