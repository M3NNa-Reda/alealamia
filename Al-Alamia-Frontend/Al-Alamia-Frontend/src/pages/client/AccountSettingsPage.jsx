
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  UserRound,
  ShieldCheck,
  AlertTriangle,
  Mail,
  Phone,
  CalendarDays,
  CheckCircle2,
  Save,
  X,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  RefreshCw,
  Clock3,
  Pencil,
  ArrowRight,
} from "lucide-react";

import ClientLayout from "../../layouts/ClientLayout";
import { useAuth } from "../../context/useAuth";
import {
  getMyAccount,
  updateMyAccount,
  changePassword,
  deactivateAccount,
} from "../../services/accountServices";

const inputClass =
  "w-full rounded-xl border border-[#55595C] bg-[#303336] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#85898B] focus:border-[#D95B53] focus:ring-2 focus:ring-[#D95B53]/15";

const labelClass =
  "mb-2 block text-sm font-medium text-[#D8D7D3]";

function getErrorMessage(error) {
  const data = error.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length) {
    return data.errors.join(", ");
  }

  if (typeof data?.errors === "string") {
    return data.errors;
  }

  return (
    data?.message ||
    data?.title ||
    error.message ||
    "Something went wrong. Please try again."
  );
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function PasswordInput({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label className={labelClass}>{label}</label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`${inputClass} pr-12`}
        />

        <button
          type="button"
          onClick={() => setVisible((previous) => !previous)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A5A6A5] transition hover:text-[#D95B53]"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#E4776F]">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-[#F3F1ED]">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-6 text-[#B7B8B8]">
          {description}
        </p>
      </div>
    </div>
  );
}

function ClientSettingsPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [account, setAccount] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [deactivatePassword, setDeactivatePassword] = useState("");
  const [isDeactivating, setIsDeactivating] = useState(false);

  const fetchAccount = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError("");

      const data = await getMyAccount();

      setAccount(data);
      setFormData({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        phoneNumber: data.phoneNumber || "",
      });
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccount();
  }, [fetchAccount]);

  const handleAccountChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();

    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const phoneNumber = formData.phoneNumber.trim();

    if (!firstName || !lastName) {
      toast.error("First name and last name are required.");
      return;
    }

    if (firstName.length > 100 || lastName.length > 100) {
      toast.error("Names cannot exceed 100 characters.");
      return;
    }

    if (phoneNumber && !/^\+?[0-9]{8,15}$/.test(phoneNumber)) {
      toast.error(
        "Enter a valid phone number containing 8 to 15 digits."
      );
      return;
    }

    try {
      setIsSaving(true);

      const result = await updateMyAccount({
        firstName,
        lastName,
        phoneNumber: phoneNumber || null,
      });

      if (result?.succeeded === false) {
        throw new Error(
          result.errors?.join(", ") || "Unable to update account."
        );
      }

      setAccount((previous) => ({
        ...previous,
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`,
        phoneNumber: phoneNumber || null,
        updatedAt: new Date().toISOString(),
      }));

      setIsEditing(false);
      toast.success("Account information updated successfully.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      firstName: account.firstName || "",
      lastName: account.lastName || "",
      phoneNumber: account.phoneNumber || "",
    });

    setIsEditing(false);
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      toast.error("Please complete all password fields.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      toast.error(
        "Your new password must be different from your current password."
      );
      return;
    }

    try {
      setIsChangingPassword(true);

      const result = await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      if (result?.succeeded === false) {
        throw new Error(
          result.errors?.join(", ") || "Unable to change password."
        );
      }

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      toast.success(
        "Password changed successfully. Please sign in again."
      );

      logout();
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeactivateAccount = async (e) => {
    e.preventDefault();

    if (!deactivatePassword) {
      toast.error("Please enter your current password.");
      return;
    }

    try {
      setIsDeactivating(true);

      const result = await deactivateAccount({
        currentPassword: deactivatePassword,
      });

      if (result?.succeeded === false) {
        throw new Error(
          result.errors?.join(", ") || "Unable to deactivate account."
        );
      }

      setShowDeactivateModal(false);
      toast.success("Your account has been deactivated.");

      logout();
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDeactivating(false);
    }
  };

  if (isLoading) {
    return (
      <ClientLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
          <LoaderCircle
            size={34}
            className="animate-spin text-[#D95B53]"
          />
          <p className="text-sm text-[#B7B8B8]">
            Loading your account settings...
          </p>
        </div>
      </ClientLayout>
    );
  }

  if (loadError || !account) {
    return (
      <ClientLayout>
        <div className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center rounded-2xl border border-[#494D50] bg-[#3A3D40] p-8 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#D95B53]/10 text-[#E4776F]">
            <AlertTriangle size={26} />
          </div>

          <h2 className="text-xl font-semibold text-[#F3F1ED]">
            Unable to load account
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#B7B8B8]">
            {loadError || "Your account information could not be found."}
          </p>

          <button
            type="button"
            onClick={fetchAccount}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94E47]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
      <div className="mx-auto max-w-[1150px] space-y-7 pb-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D95B53]">
              Account Management
            </p>

            <h1 className="text-3xl font-semibold tracking-tight text-[#F3F1ED] sm:text-4xl">
              Account Settings
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#B7B8B8]">
              Manage your personal information, protect your account,
              and control your account status.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-[#55595C] bg-[#3A3D40] px-4 py-2 sm:self-auto">
            <span
              className={`h-2 w-2 rounded-full ${
                account.isActive ? "bg-emerald-400" : "bg-red-400"
              }`}
            />
            <span className="text-xs font-medium text-[#E3E1DC]">
              {account.isActive ? "Active Account" : "Inactive Account"}
            </span>
          </div>
        </div>

        <section className="relative overflow-hidden rounded-2xl border border-[#505457] bg-gradient-to-br from-[#414548] to-[#36393C] p-6 shadow-[0_15px_40px_rgba(0,0,0,0.12)] sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#D95B53]/10 blur-[90px]" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#D95B53]/30 bg-[#D95B53]/10 text-3xl font-semibold text-[#F08077]">
              {(account.firstName || "C").charAt(0).toUpperCase()}
              {(account.lastName || "").charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-semibold text-[#F3F1ED]">
                  {account.fullName ||
                    `${account.firstName} ${account.lastName}`}
                </h2>

                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                  {account.isActive ? "Verified Account Status" : "Inactive"}
                </span>
              </div>

              <p className="mt-2 break-all text-sm text-[#B7B8B8]">
                {account.email}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#B7B8B8]">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays size={15} />
                  Joined {formatDate(account.createdAt)}
                </span>

                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={15} />
                  {(account.roles || []).join(", ") || "Client"}
                </span>
              </div>
            </div>

            <div className="hidden h-16 w-px bg-[#55595C] sm:block" />

            <div className="sm:min-w-[130px]">
              <p className="text-xs text-[#AEB0B0]">Last updated</p>
              <p className="mt-2 text-sm font-medium text-[#F3F1ED]">
                {formatDate(account.updatedAt)}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#4B4F52] bg-[#3A3D40] p-5 shadow-[0_12px_35px_rgba(0,0,0,0.08)] sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <SectionHeading
              icon={UserRound}
              title="Personal Information"
              description="Manage the personal details associated with your account."
            />

            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#626669] bg-[#45494C] px-4 py-2.5 text-sm font-medium text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#F08077]"
              >
                <Pencil size={15} />
                Edit Details
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleSaveAccount}>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className={labelClass}>
                    First Name
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleAccountChange}
                    maxLength={100}
                    required
                    className={inputClass}
                    placeholder="Enter first name"
                  />
                </div>

                <div>
                  <label htmlFor="lastName" className={labelClass}>
                    Last Name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleAccountChange}
                    maxLength={100}
                    required
                    className={inputClass}
                    placeholder="Enter last name"
                  />
                </div>

                <div>
                  <label htmlFor="phoneNumber" className={labelClass}>
                    Phone Number
                  </label>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={handleAccountChange}
                    maxLength={30}
                    className={inputClass}
                    placeholder="+201000000000"
                  />
                  <p className="mt-2 text-xs text-[#929697]">
                    Enter 8 to 15 digits. A leading + is allowed.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Email Address</label>
                  <div className="flex items-center gap-3 rounded-xl border border-[#4E5255] bg-[#303336] px-4 py-3 text-sm text-[#AEB0B0]">
                    <Mail size={17} className="shrink-0" />
                    <span className="truncate">{account.email}</span>
                    <span className="ml-auto shrink-0 text-[10px] uppercase tracking-wide">
                      Read only
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-[#505457] pt-5">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#5A5E61] px-5 py-3 text-sm font-medium text-[#D4D3CF] transition hover:bg-[#45494C] disabled:opacity-50"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94E47] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#4E5255] bg-[#34373A] p-4">
                <div className="mb-3 flex items-center gap-2 text-[#B7B8B8]">
                  <UserRound size={16} />
                  <span className="text-xs font-medium">First Name</span>
                </div>
                <p className="text-sm font-medium text-[#F3F1ED]">
                  {account.firstName || "Not provided"}
                </p>
              </div>

              <div className="rounded-xl border border-[#4E5255] bg-[#34373A] p-4">
                <div className="mb-3 flex items-center gap-2 text-[#B7B8B8]">
                  <UserRound size={16} />
                  <span className="text-xs font-medium">Last Name</span>
                </div>
                <p className="text-sm font-medium text-[#F3F1ED]">
                  {account.lastName || "Not provided"}
                </p>
              </div>

              <div className="rounded-xl border border-[#4E5255] bg-[#34373A] p-4">
                <div className="mb-3 flex items-center gap-2 text-[#B7B8B8]">
                  <Mail size={16} />
                  <span className="text-xs font-medium">Email Address</span>
                </div>
                <p className="break-all text-sm font-medium text-[#F3F1ED]">
                  {account.email}
                </p>
              </div>

              <div className="rounded-xl border border-[#4E5255] bg-[#34373A] p-4">
                <div className="mb-3 flex items-center gap-2 text-[#B7B8B8]">
                  <Phone size={16} />
                  <span className="text-xs font-medium">Phone Number</span>
                </div>
                <p className="text-sm font-medium text-[#F3F1ED]">
                  {account.phoneNumber || "Not provided"}
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#4B4F52] bg-[#3A3D40] p-5 shadow-[0_12px_35px_rgba(0,0,0,0.08)] sm:p-7">
          <SectionHeading
            icon={LockKeyhole}
            title="Security"
            description="Keep your account secure by updating your password regularly."
          />

          <form onSubmit={handleChangePassword}>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <PasswordInput
                  label="Current Password"
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData((previous) => ({
                      ...previous,
                      currentPassword: e.target.value,
                    }))
                  }
                  placeholder="Enter your current password"
                  autoComplete="current-password"
                />
              </div>

              <PasswordInput
                label="New Password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData((previous) => ({
                    ...previous,
                    newPassword: e.target.value,
                  }))
                }
                placeholder="Enter your new password"
                autoComplete="new-password"
              />

              <PasswordInput
                label="Confirm New Password"
                value={passwordData.confirmPassword}
                onChange={(e) =>
                  setPasswordData((previous) => ({
                    ...previous,
                    confirmPassword: e.target.value,
                  }))
                }
                placeholder="Confirm your new password"
                autoComplete="new-password"
              />
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#55595C] bg-[#34373A] p-4">
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-[#D95B53]"
              />
              <p className="text-xs leading-6 text-[#B7B8B8]">
                After changing your password, you will be signed out
                and asked to log in again using your new password.
              </p>
            </div>

            <div className="mt-6 flex justify-end border-t border-[#505457] pt-5">
              <button
                type="submit"
                disabled={isChangingPassword}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94E47] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isChangingPassword ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <LockKeyhole size={17} />
                )}
                {isChangingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-red-400/25 bg-[#3A3D40] shadow-[0_12px_35px_rgba(0,0,0,0.08)]">
          <div className="border-b border-red-400/15 bg-red-400/[0.045] px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-400/10 text-red-300">
                <AlertTriangle size={20} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[#F3F1ED]">
                  Danger Zone
                </h2>
                <p className="mt-1 text-xs text-[#B7B8B8]">
                  Sensitive account actions
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
            <div className="max-w-xl">
              <h3 className="font-semibold text-[#F3F1ED]">
                Deactivate Account
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#B7B8B8]">
                Deactivating your account will disable your access.
                You will be signed out, and your active refresh tokens
                will be revoked.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowDeactivateModal(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-400/40 px-5 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-400/10"
            >
              Deactivate Account
              <ArrowRight size={16} />
            </button>
          </div>
        </section>

        <div className="flex items-center justify-center gap-2 pb-2 text-xs text-[#929697]">
          <Clock3 size={14} />
          <span>
            Account created on {formatDate(account.createdAt)}
          </span>
        </div>
      </div>

      {showDeactivateModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isDeactivating) {
              setShowDeactivateModal(false);
              setDeactivatePassword("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="deactivate-title"
            className="w-full max-w-md rounded-2xl border border-[#55595C] bg-[#383B3E] p-6 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-400/10 text-red-300">
              <AlertTriangle size={24} />
            </div>

            <h2
              id="deactivate-title"
              className="text-xl font-semibold text-[#F3F1ED]"
            >
              Deactivate your account?
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#B7B8B8]">
              This action will deactivate your account and sign you out.
              Enter your current password to confirm that you own this account.
            </p>

            <form onSubmit={handleDeactivateAccount} className="mt-6">
              <PasswordInput
                label="Current Password"
                value={deactivatePassword}
                onChange={(e) => setDeactivatePassword(e.target.value)}
                placeholder="Enter your current password"
                autoComplete="current-password"
              />

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isDeactivating}
                  onClick={() => {
                    setShowDeactivateModal(false);
                    setDeactivatePassword("");
                  }}
                  className="rounded-xl border border-[#5A5E61] px-5 py-3 text-sm font-medium text-[#D4D3CF] transition hover:bg-[#45494C] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isDeactivating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeactivating && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {isDeactivating
                    ? "Deactivating..."
                    : "Confirm Deactivation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ClientLayout>
  );
}

export default ClientSettingsPage;
