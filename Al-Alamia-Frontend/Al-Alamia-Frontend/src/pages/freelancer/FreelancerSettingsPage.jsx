import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  UserRound,
  LockKeyhole,
  ShieldAlert,
  Mail,
  Phone,
  Save,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";

import FreelancerLayout from "../../layouts/FreelancerLayout";
import { useAuth } from "../../context/useAuth";
import {
  getMyAccount,
  updateMyAccount,
  changePassword,
  deactivateAccount,
} from "../../services/accountServices";

function PasswordInput({
  label,
  value,
  onChange,
  name,
  placeholder = "Enter password",
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#F3F1ED]">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-xl border border-[#4A4D50] bg-[#303234] px-4 py-3 pr-12 text-[#F3F1ED] outline-none transition placeholder:text-[#858789] focus:border-[#D95B53]"
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B7B8B8] hover:text-white"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function FreelancerSettingsPage() {
  const navigate = useNavigate();
  const { logout, updateUser } = useAuth();

  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [deactivationPassword, setDeactivationPassword] = useState("");

  useEffect(() => {
    loadAccount();
  }, []);

  const getErrorMessage = (error) => {
    const data = error?.response?.data;

    if (Array.isArray(data?.errors)) {
      return data.errors.join(", ");
    }

    if (typeof data?.errors === "string") {
      return data.errors;
    }

    return (
      data?.message ||
      data?.title ||
      error?.message ||
      "Something went wrong. Please try again."
    );
  };

  const loadAccount = async () => {
    try {
      setLoading(true);

      const data = await getMyAccount();

      setAccount(data);

      updateUser({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        fullName: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
      });

      setProfileForm({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        phoneNumber: data.phoneNumber || "",
      });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!profileForm.firstName.trim() || !profileForm.lastName.trim()) {
      toast.error("First name and last name are required.");
      return;
    }

    if (
      profileForm.firstName.trim().length > 100 ||
      profileForm.lastName.trim().length > 100
    ) {
      toast.error("Names cannot exceed 100 characters.");
      return;
    }

    const phone = profileForm.phoneNumber.trim();

    if (phone && !/^\+?[0-9]{8,15}$/.test(phone)) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    try {
      setSaving(true);

      await updateMyAccount({
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        phoneNumber: phone || null,
      });

      toast.success("Account information updated successfully.");
      await loadAccount();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("New password must be different from current password.");
      return;
    }

    try {
      setChangingPassword(true);

      await changePassword({
        currentPassword,
        newPassword,
      });

      toast.success("Password changed successfully. Please log in again.");

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      logout();
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeactivateAccount = async (e) => {
    e.preventDefault();

    if (!deactivationPassword.trim()) {
      toast.error("Please enter your current password.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to deactivate your account? You will be logged out."
    );

    if (!confirmed) return;

    try {
      setDeactivating(true);

      await deactivateAccount({
        currentPassword: deactivationPassword,
      });

      toast.success("Your account has been deactivated.");

      logout();
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeactivating(false);
    }
  };

  if (loading) {
    return (
      <FreelancerLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <LoaderCircle className="animate-spin text-[#D95B53]" size={36} />
        </div>
      </FreelancerLayout>
    );
  }

  if (!account) {
    return (
      <FreelancerLayout>
        <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-8 text-center">
          <p className="mb-4 text-[#B7B8B8]">
            Unable to load your account information.
          </p>

          <button
            onClick={loadAccount}
            className="rounded-xl bg-[#D95B53] px-5 py-2.5 font-medium text-white transition hover:bg-[#c94c45]"
          >
            Try Again
          </button>
        </div>
      </FreelancerLayout>
    );
  }

  return (
    <FreelancerLayout>
      <div className="mx-auto max-w-5xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-[#F3F1ED]">
            Account Settings
          </h1>

          <p className="mt-2 text-[#B7B8B8]">
            Manage your personal information and account security.
          </p>
        </div>

        <section className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#D95B53]/15 p-3 text-[#D95B53]">
              <UserRound size={22} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-[#F3F1ED]">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-[#B7B8B8]">
                Update your basic account details.
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#F3F1ED]">
                  First Name
                </label>

                <input
                  type="text"
                  name="firstName"
                  value={profileForm.firstName}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-[#4A4D50] bg-[#303234] px-4 py-3 text-[#F3F1ED] outline-none transition focus:border-[#D95B53]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#F3F1ED]">
                  Last Name
                </label>

                <input
                  type="text"
                  name="lastName"
                  value={profileForm.lastName}
                  onChange={handleProfileChange}
                  className="w-full rounded-xl border border-[#4A4D50] bg-[#303234] px-4 py-3 text-[#F3F1ED] outline-none transition focus:border-[#D95B53]"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-[#F3F1ED]">
                <Mail size={16} />
                Email Address
              </label>

              <input
                type="email"
                value={account.email || ""}
                readOnly
                className="w-full cursor-not-allowed rounded-xl border border-[#4A4D50] bg-[#303234]/60 px-4 py-3 text-[#858789] outline-none"
              />

              <p className="mt-2 text-xs text-[#858789]">
                Email address cannot be changed here.
              </p>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-[#F3F1ED]">
                <Phone size={16} />
                Phone Number
              </label>

              <input
                type="tel"
                name="phoneNumber"
                value={profileForm.phoneNumber}
                onChange={handleProfileChange}
                placeholder="Enter your phone number"
                className="w-full rounded-xl border border-[#4A4D50] bg-[#303234] px-4 py-3 text-[#F3F1ED] outline-none transition placeholder:text-[#858789] focus:border-[#D95B53]"
              />
            </div>

            <div className="flex justify-end border-t border-[#4A4D50] pt-5">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#c94c45] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#D95B53]/15 p-3 text-[#D95B53]">
              <LockKeyhole size={22} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-[#F3F1ED]">
                Security
              </h2>
              <p className="mt-1 text-sm text-[#B7B8B8]">
                Keep your account secure by updating your password.
              </p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-5">
            <PasswordInput
              label="Current Password"
              name="currentPassword"
              value={passwordForm.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <PasswordInput
                label="New Password"
                name="newPassword"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password"
              />

              <PasswordInput
                label="Confirm New Password"
                name="confirmPassword"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
              />
            </div>

            <div className="flex justify-end border-t border-[#4A4D50] pt-5">
              <button
                type="submit"
                disabled={changingPassword}
                className="flex items-center gap-2 rounded-xl bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#c94c45] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {changingPassword && (
                  <LoaderCircle size={18} className="animate-spin" />
                )}
                {changingPassword ? "Updating..." : "Change Password"}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-red-500/30 bg-[#3A3D40] p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
              <ShieldAlert size={22} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-red-400">
                Danger Zone
              </h2>
              <p className="mt-1 text-sm text-[#B7B8B8]">
                Deactivating your account will prevent you from accessing your
                account.
              </p>
            </div>
          </div>

          <form onSubmit={handleDeactivateAccount} className="space-y-5">
            <PasswordInput
              label="Current Password"
              value={deactivationPassword}
              onChange={(e) => setDeactivationPassword(e.target.value)}
              placeholder="Enter your current password"
            />

            <div className="flex justify-end border-t border-[#4A4D50] pt-5">
              <button
                type="submit"
                disabled={deactivating}
                className="rounded-xl border border-red-500/50 px-6 py-3 font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deactivating ? "Deactivating..." : "Deactivate Account"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </FreelancerLayout>
  );
}

export default FreelancerSettingsPage;