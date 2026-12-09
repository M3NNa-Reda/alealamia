import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Megaphone,
  CalendarDays,
  CircleDollarSign,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Package,
} from "lucide-react";

import {
  getMarketingPackages,
  getMarketingPackageById,
  getProjectMarketingSubscriptions,
  purchaseMarketingPackage,
  cancelMarketingSubscription,
} from "../../../services/projectServices";

const subscriptionStatuses = {
  0: "Active",
  1: "Expired",
  2: "Cancelled",
};

const ProjectMarketingSection = ({ projectId }) => {
  const [packages, setPackages] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchMarketingData = async () => {
    try {
      setLoading(true);

      const [packagesData, subscriptionsData] = await Promise.all([
        getMarketingPackages(),
        getProjectMarketingSubscriptions(projectId),
      ]);

      const packagesWithDetails = await Promise.all(
        (packagesData || []).map(async (marketingPackage) => {
          const packageDetails = await getMarketingPackageById(
            marketingPackage.id
          );

          return packageDetails;
        })
      );

      setPackages(packagesWithDetails);
      setSubscriptions(subscriptionsData || []);
    } catch (error) {
      console.error("Failed to load marketing data:", error);
      toast.error("Failed to load marketing data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchMarketingData();
    }
  }, [projectId]);

  const handlePurchase = async (packageId) => {
    try {
      setActionLoading(packageId);

      await purchaseMarketingPackage(projectId, packageId);

      toast.success("Marketing package subscribed successfully.");
      await fetchMarketingData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.title ||
          "Failed to subscribe to marketing package."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (subscriptionId) => {
    try {
      setActionLoading(subscriptionId);

      await cancelMarketingSubscription(projectId, subscriptionId);

      toast.success("Marketing subscription cancelled successfully.");
      await fetchMarketingData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.title ||
          "Failed to cancel marketing subscription."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusStyle = (status) => {
    if (status === 0) {
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";
    }

    if (status === 1) {
      return "border-amber-500/20 bg-amber-500/10 text-amber-300";
    }

    return "border-white/10 bg-white/5 text-[#B7B8B8]";
  };

  if (loading) {
    return (
      <section className="flex min-h-[180px] items-center justify-center rounded-2xl border border-white/10 bg-[#3A3D40] p-6 sm:p-8">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle
            size={28}
            className="animate-spin text-[#D95B53]"
          />
          <p className="text-sm text-[#B7B8B8]">
            Loading marketing packages...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-7 rounded-2xl border border-white/10 bg-[#3A3D40] p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#F08077]">
          <Megaphone size={21} />
        </div>

        <div>
          <h2 className="font-bold text-[#F3F1ED]">
            Marketing Packages
          </h2>

          <p className="text-xs text-[#929596]">
            Explore marketing packages and manage your project subscriptions.
          </p>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center gap-2">
          <Package size={18} className="text-[#F08077]" />
          <h3 className="text-base font-semibold text-[#F3F1ED]">
            Available Packages
          </h3>
        </div>

        {packages.length === 0 ? (
          <div className="rounded-xl bg-[#303234] p-8 text-center">
            <Package
              size={30}
              className="mx-auto mb-3 text-[#85898B]"
            />
            <p className="text-sm text-[#B7B8B8]">
              No marketing packages are currently available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {packages.map((marketingPackage) => {
              const hasActiveSubscription = subscriptions.some(
                (subscription) =>
                  subscription.marketingPackageId === marketingPackage.id &&
                  subscription.status === 0 &&
                  new Date(subscription.endDate) > new Date()
              );

              const activeItems =
                marketingPackage.items?.filter((item) => item.isActive) || [];

              return (
                <article
                  key={marketingPackage.id}
                  className="rounded-xl border border-white/10 bg-[#303234] p-5 transition hover:border-[#D95B53]/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-lg font-bold text-[#F3F1ED]">
                      {marketingPackage.name}
                    </h4>

                    <span className="rounded-lg bg-[#45494C] px-2.5 py-1 text-xs font-medium text-[#B7B8B8]">
                      {marketingPackage.durationMonths} months
                    </span>
                  </div>

                  <p className="mt-3 min-h-12 text-sm leading-6 text-[#B7B8B8]">
                    {marketingPackage.description ||
                      "No description available."}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4">
                    <CircleDollarSign
                      size={19}
                      className="text-[#F08077]"
                    />

                    <span className="text-xl font-bold text-[#F08077]">
                      {Number(marketingPackage.defaultPrice).toLocaleString(
                        "en-US"
                      )}{" "}
                      EGP
                    </span>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <h5 className="mb-3 text-sm font-semibold text-[#F3F1ED]">
                      Package Includes
                    </h5>

                    {activeItems.length > 0 ? (
                      <ul className="space-y-3">
                        {activeItems.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-start gap-2 text-sm"
                          >
                            <CheckCircle2
                              size={16}
                              className="mt-0.5 shrink-0 text-[#F08077]"
                            />

                            <span className="text-[#B7B8B8]">
                              <span className="font-semibold text-[#F3F1ED]">
                                {item.name}
                              </span>

                              {item.description && (
                                <span> — {item.description}</span>
                              )}

                              <span className="mt-1 block text-xs text-[#929596]">
                                Quantity: {item.defaultQuantity}
                              </span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-[#929596]">
                        No items listed.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePurchase(marketingPackage.id)}
                    disabled={
                      hasActiveSubscription ||
                      actionLoading === marketingPackage.id
                    }
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#C94D46] disabled:cursor-not-allowed disabled:bg-[#45494C] disabled:text-[#929596]"
                  >
                    {actionLoading === marketingPackage.id ? (
                      <>
                        <LoaderCircle size={16} className="animate-spin" />
                        Processing...
                      </>
                    ) : hasActiveSubscription ? (
                      <>
                        <CheckCircle2 size={16} />
                        Already Subscribed
                      </>
                    ) : (
                      "Subscribe Now"
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t border-white/10 pt-6">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={18} className="text-[#F08077]" />
          <h3 className="text-base font-semibold text-[#F3F1ED]">
            My Marketing Subscriptions
          </h3>
        </div>

        {subscriptions.length === 0 ? (
          <div className="rounded-xl bg-[#303234] p-8 text-center">
            <CalendarDays
              size={28}
              className="mx-auto mb-3 text-[#85898B]"
            />

            <p className="text-sm text-[#B7B8B8]">
              You have no marketing subscriptions for this project.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {subscriptions.map((subscription) => (
              <div
                key={subscription.id}
                className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#303234] p-5 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h4 className="font-semibold text-[#F3F1ED]">
                      {subscription.packageName}
                    </h4>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        subscription.status
                      )}`}
                    >
                      {subscriptionStatuses[subscription.status] || "Unknown"}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#B7B8B8]">
                    <span className="flex items-center gap-2">
                      <CircleDollarSign
                        size={15}
                        className="text-[#F08077]"
                      />

                      {Number(subscription.priceAtPurchase).toLocaleString(
                        "en-US"
                      )}{" "}
                      EGP
                    </span>

                    <span className="flex items-center gap-2">
                      <CalendarDays
                        size={15}
                        className="text-[#F08077]"
                      />

                      {new Date(subscription.startDate).toLocaleDateString()}{" "}
                      - {new Date(subscription.endDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {subscription.status === 0 && (
                  <button
                    type="button"
                    onClick={() => handleCancel(subscription.id)}
                    disabled={actionLoading === subscription.id}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {actionLoading === subscription.id ? (
                      <>
                        <LoaderCircle size={15} className="animate-spin" />
                        Cancelling...
                      </>
                    ) : (
                      <>
                        <XCircle size={15} />
                        Cancel Subscription
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProjectMarketingSection;