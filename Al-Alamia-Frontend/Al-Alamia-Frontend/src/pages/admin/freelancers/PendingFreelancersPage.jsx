import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getPendingFreelancers } from "../../../services/adminFreelancerServices";

function PendingFreelancersPage() {
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFreelancers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingFreelancers();
      setFreelancers(Array.isArray(data) ? data : []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load pending freelancers.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFreelancers();
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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
              Pending Freelancers
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Review freelancer registration requests.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchFreelancers}
            disabled={loading}
            className="rounded-lg border border-[#4A4D50] px-5 py-3 text-sm font-medium transition hover:bg-[#414447] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <p className="text-sm text-[#B7B8B8]">
            Pending Requests
          </p>

          <p className="mt-2 text-3xl font-bold">
            {freelancers.length}
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#4A4D50] bg-[#3A3D40]">
          <div className="border-b border-[#4A4D50] px-6 py-5">
            <h2 className="text-lg font-semibold">
              Freelancer Requests
            </h2>
          </div>

          {loading ? (
            <div className="p-12 text-center text-[#B7B8B8]">
              Loading freelancer requests...
            </div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="mb-4 text-red-400">{error}</p>

              <button
                type="button"
                onClick={fetchFreelancers}
                className="rounded-lg bg-[#D95B53] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c94e47]"
              >
                Try Again
              </button>
            </div>
          ) : freelancers.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="text-lg font-semibold">
                No Pending Requests
              </h3>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                There are no freelancer requests waiting for review.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-start">
                <thead className="bg-[#303336] text-sm text-[#B7B8B8]">
                  <tr>
                    <th className="px-6 py-4 font-medium">Name</th>
                    <th className="px-6 py-4 font-medium">Email</th>
                    <th className="px-6 py-4 font-medium">Title</th>
                    <th className="px-6 py-4 font-medium">Track</th>
                    <th className="px-6 py-4 font-medium">Request Date</th>
                    <th className="px-6 py-4 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {freelancers.map((freelancer) => (
                    <tr
                      key={freelancer.id}
                      className="border-t border-[#4A4D50] transition hover:bg-[#414447]"
                    >
                      <td className="px-6 py-5 font-medium">
                        {freelancer.fullName}
                      </td>

                      <td className="px-6 py-5 text-sm text-[#B7B8B8]">
                        {freelancer.email}
                      </td>

                      <td className="px-6 py-5">
                        {freelancer.title || "—"}
                      </td>

                      <td className="px-6 py-5">
                        {freelancer.trackName || "—"}
                      </td>

                      <td className="px-6 py-5 text-sm text-[#B7B8B8]">
                        {formatDate(freelancer.createdAt)}
                      </td>

                      <td className="px-6 py-5">
                        <Link
                          to={`/admin/freelancers/${freelancer.id}`}
                          state={{
                            from: "/admin/freelancers",
                            fromLabel: "Pending Freelancers",
                          }}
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

export default PendingFreelancersPage;