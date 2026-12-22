import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Search,
  Users,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  X,
} from "lucide-react";

import {
  getAdminUsers,
  getAdminUserById,
  updateAdminUserStatus,
} from "../../../services/adminUserServices";

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [isActive, setIsActive] = useState("");

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize] = useState(10);
  const [pagination, setPagination] = useState({
    totalCount: 0,
    totalPages: 0,
  });

  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const data = await getAdminUsers({
        search,
        role,
        isActive,
        pageNumber,
        pageSize,
      });

      setUsers(data.items || []);
      setPagination({
        totalCount: data.totalCount || 0,
        totalPages: data.totalPages || 0,
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, role, isActive, pageNumber]);

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPageNumber(1);
  };

  const handleViewDetails = async (userId) => {
    try {
      setDetailsLoading(true);
      setSelectedUser(null);

      const data = await getAdminUserById(userId);
      setSelectedUser(data);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to load user details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStatusChange = async (user) => {
    const newStatus = !user.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${user.fullName || user.email}?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(user.id);

      await updateAdminUserStatus(user.id, newStatus);

      toast.success(
        `User ${newStatus ? "activated" : "deactivated"} successfully.`
      );

      await fetchUsers();

      if (selectedUser?.id === user.id) {
        await handleViewDetails(user.id);
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update user status."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const getRoleBadge = (roles = []) => {
    const roleName = roles.length ? roles.join(", ") : "No Role";

    return (
      <span className="inline-flex rounded-full border border-[#D95B53]/30 bg-[#D95B53]/10 px-3 py-1 text-xs font-semibold text-[#E98A83]">
        {roleName}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#303336] p-5 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-[#D95B53]">
            Admin Management
          </p>

          <h1 className="text-3xl font-bold">
            User Management
          </h1>

          <p className="mt-2 text-sm text-[#B7B8B8]">
            Manage platform accounts, review user information, and control account access.
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">
                  Total Users
                </p>
                <p className="mt-2 text-2xl font-bold">
                  {pagination.totalCount}
                </p>
              </div>
              <Users className="text-[#D95B53]" size={28} />
            </div>
          </div>

          <div className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">
                  Current Page
                </p>
                <p className="mt-2 text-2xl font-bold">
                  {pageNumber} / {pagination.totalPages || 1}
                </p>
              </div>
              <UserCheck className="text-green-400" size={28} />
            </div>
          </div>
        </div>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              Search & Filters
            </h2>

            <button
              type="button"
              onClick={fetchUsers}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-[#4A4D50] px-4 py-2 text-sm text-[#B7B8B8] transition hover:bg-[#303336] hover:text-white disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute start-3 top-1/2 -translate-y-1/2 text-[#888B8E]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) =>
                  handleFilterChange(setSearch, e.target.value)
                }
                placeholder="Search name, email or phone..."
                className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] py-3 ps-10 pe-4 text-sm outline-none transition focus:border-[#D95B53]"
              />
            </div>

            <select
              value={role}
              onChange={(e) =>
                handleFilterChange(setRole, e.target.value)
              }
              className="rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none focus:border-[#D95B53]"
            >
              <option value="">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Client">Client</option>
              <option value="Freelancer">Freelancer</option>
            </select>

            <select
              value={isActive}
              onChange={(e) =>
                handleFilterChange(setIsActive, e.target.value)
              }
              className="rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm outline-none focus:border-[#D95B53]"
            >
              <option value="">All Account Statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#4A4D50] bg-[#3A3D40]">
          <div className="border-b border-[#4A4D50] p-5">
            <h2 className="text-lg font-semibold">
              Platform Users
            </h2>
            <p className="mt-1 text-sm text-[#B7B8B8]">
              {pagination.totalCount} user(s) found
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center text-[#B7B8B8]">
              Loading users...
            </div>
          ) : users.length ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-start">
                  <thead className="bg-[#303336] text-xs uppercase text-[#B7B8B8]">
                    <tr>
                      <th className="px-5 py-4">User</th>
                      <th className="px-5 py-4">Phone</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Joined</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#4A4D50]">
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="transition hover:bg-[#414447]"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium">
                            {user.fullName || "—"}
                          </p>
                          <p className="mt-1 text-xs text-[#B7B8B8]">
                            {user.email}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#B7B8B8]">
                          {user.phoneNumber || "—"}
                        </td>

                        <td className="px-5 py-4">
                          {getRoleBadge(user.roles)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              user.isActive
                                ? "bg-green-500/10 text-green-400"
                                : "bg-red-500/10 text-red-400"
                            }`}
                          >
                            {user.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#B7B8B8]">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString()
                            : "—"}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleViewDetails(user.id)}
                              title="View Details"
                              className="rounded-lg border border-[#4A4D50] p-2 text-[#B7B8B8] transition hover:border-[#D95B53] hover:text-white"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              type="button"
                              disabled={processingId === user.id}
                              onClick={() => handleStatusChange(user)}
                              title={
                                user.isActive
                                  ? "Deactivate Account"
                                  : "Activate Account"
                              }
                              className={`rounded-lg border p-2 transition disabled:opacity-50 ${
                                user.isActive
                                  ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                                  : "border-green-500/30 text-green-400 hover:bg-green-500/10"
                              }`}
                            >
                              {user.isActive ? (
                                <UserX size={17} />
                              ) : (
                                <UserCheck size={17} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#4A4D50] p-5">
                <p className="text-sm text-[#B7B8B8]">
                  Page {pageNumber} of {pagination.totalPages || 1}
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={pageNumber <= 1 || loading}
                    onClick={() => setPageNumber((prev) => prev - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#4A4D50] px-4 py-2 text-sm transition hover:bg-[#303336] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={
                      pageNumber >= pagination.totalPages || loading
                    }
                    onClick={() => setPageNumber((prev) => prev + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#4A4D50] px-4 py-2 text-sm transition hover:bg-[#303336] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="p-12 text-center">
              <Users
                size={35}
                className="mx-auto mb-3 text-[#777B7E]"
              />
              <p className="font-medium">No users found</p>
              <p className="mt-2 text-sm text-[#B7B8B8]">
                Try changing your search or filters.
              </p>
            </div>
          )}
        </section>
      </div>

      {(selectedUser || detailsLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-xl rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                User Details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-2 text-[#B7B8B8] hover:bg-[#303336] hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <p className="py-8 text-center text-[#B7B8B8]">
                Loading user details...
              </p>
            ) : selectedUser ? (
              <div className="space-y-5">
                {[
                  ["Full Name", selectedUser.fullName],
                  ["First Name", selectedUser.firstName],
                  ["Last Name", selectedUser.lastName],
                  ["Email", selectedUser.email],
                  ["Phone", selectedUser.phoneNumber],
                  [
                    "Created At",
                    selectedUser.createdAt
                      ? new Date(selectedUser.createdAt).toLocaleString()
                      : "—",
                  ],
                  [
                    "Last Updated",
                    selectedUser.updatedAt
                      ? new Date(selectedUser.updatedAt).toLocaleString()
                      : "—",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-col gap-1 border-b border-[#4A4D50] pb-3 sm:flex-row sm:justify-between"
                  >
                    <span className="text-sm text-[#B7B8B8]">
                      {label}
                    </span>
                    <span className="break-all text-sm font-medium">
                      {value || "—"}
                    </span>
                  </div>
                ))}

                <div>
                  <p className="mb-2 text-sm text-[#B7B8B8]">
                    Roles
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedUser.roles?.length ? (
                      selectedUser.roles.map((userRole) => (
                        <span
                          key={userRole}
                          className="rounded-full bg-[#D95B53]/10 px-3 py-1 text-xs font-semibold text-[#E98A83]"
                        >
                          {userRole}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm">No roles assigned</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-[#303336] p-4">
                  <span className="text-sm text-[#B7B8B8]">
                    Account Status
                  </span>
                  <span
                    className={`text-sm font-semibold ${
                      selectedUser.isActive
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {selectedUser.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={processingId === selectedUser.id}
                  onClick={() => handleStatusChange(selectedUser)}
                  className={`w-full rounded-lg px-5 py-3 text-sm font-semibold text-white transition disabled:opacity-50 ${
                    selectedUser.isActive
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {selectedUser.isActive
                    ? "Deactivate Account"
                    : "Activate Account"}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsersPage;