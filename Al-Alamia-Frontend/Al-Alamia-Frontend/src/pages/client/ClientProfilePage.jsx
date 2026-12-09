
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Building2,
  Globe,
  BriefcaseBusiness,
  Pencil,
  Save,
  X,
  ExternalLink,
  UserRound,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

import api from "../../services/api";
import ClientLayout from "../../layouts/ClientLayout";

function ClientProfilePage() {
  const [profile, setProfile] = useState({
    businessName: "",
    businessType: "",
    websiteUrl: "",
  });

  const [formData, setFormData] = useState({
    businessName: "",
    businessType: "",
    websiteUrl: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError(false);

      const response = await api.get("/client-profile/profile");

      const data = {
        businessName: response.data.businessName || "",
        businessType: response.data.businessType || "",
        websiteUrl: response.data.websiteUrl || "",
      };

      setProfile(data);
      setFormData(data);
      setHasProfile(true);
    } catch (error) {
      if (error.response?.status === 404) {
        setHasProfile(false);
        setProfile({
          businessName: "",
          businessType: "",
          websiteUrl: "",
        });
        setIsEditing(false);
      } else {
        setLoadError(true);
        toast.error("Failed to load your profile.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setFormData(profile);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const website = formData.websiteUrl.trim();

    if (website) {
      try {
        const parsedUrl = new URL(
          website.startsWith("http://") || website.startsWith("https://")
            ? website
            : `https://${website}`
        );

        if (!parsedUrl.hostname.includes(".")) {
          toast.error("Please enter a valid website URL.");
          return;
        }
      } catch {
        toast.error("Please enter a valid website URL.");
        return;
      }
    }

    const updatedData = {
      businessName: formData.businessName.trim(),
      businessType: formData.businessType.trim(),
      websiteUrl: website
        ? website.startsWith("http://") || website.startsWith("https://")
          ? website
          : `https://${website}`
        : "",
    };

    try {
      setIsSaving(true);

      if (hasProfile) {
        await api.put("/client-profile/profile", updatedData);
        toast.success("Profile updated successfully!");
      } else {
        await api.post("/client-profile", updatedData);
        setHasProfile(true);
        toast.success("Profile created successfully!");
      }

      setProfile(updatedData);
      setFormData(updatedData);
      setIsEditing(false);
    } catch (error) {
      const responseData = error.response?.data;
      const errors = responseData?.errors;

      if (errors && !Array.isArray(errors)) {
        const messages = Object.values(errors).flat();
        toast.error(messages.join(", ") || "Something went wrong.");
      } else if (Array.isArray(errors) && errors.length) {
        toast.error(errors.join(", "));
      } else {
        toast.error(
          responseData?.message ||
            responseData?.Message ||
            "Unable to save your profile. Please try again."
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const getInitial = () => {
    return profile.businessName.trim().charAt(0).toUpperCase() || "C";
  };

  const profileFields = [
    {
      label: "Business Name",
      value: profile.businessName,
      icon: Building2,
      description: "Your business or organization name",
    },
    {
      label: "Business Type",
      value: profile.businessType,
      icon: BriefcaseBusiness,
      description: "The industry your business operates in",
    },
  ];

  return (
    <ClientLayout>
      <div className="mx-auto max-w-5xl space-y-8 pb-10">

        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-[#D95B53]">
              ACCOUNT
            </p>

            <h1 className="text-3xl font-bold text-[#F3F1ED]">
              My Profile
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Manage your business information and profile details.
            </p>
          </div>

          {!isLoading && !loadError && hasProfile && !isEditing && (
            <button
              onClick={handleEdit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#C94D46]"
            >
              <Pencil size={17} />
              Edit Profile
            </button>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#45494C] border-t-[#D95B53]" />
              <p className="text-sm text-[#B7B8B8]">
                Loading your profile...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!isLoading && loadError && (
          <div className="rounded-2xl border border-[#D95B53]/20 bg-[#3A3D40] p-10 text-center">
            <RefreshCw className="mx-auto mb-4 text-[#D95B53]" size={35} />

            <h2 className="text-xl font-bold text-[#F3F1ED]">
              Unable to Load Profile
            </h2>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Something went wrong while loading your information.
            </p>

            <button
              onClick={fetchProfile}
              className="mt-6 rounded-xl bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#C94D46]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Profile View */}
        {!isLoading && !loadError && !isEditing && hasProfile && (
          <>
            {/* Profile Hero */}
            <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-[#3A3D40]">
              <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-r from-[#D95B53]/30 via-[#D95B53]/10 to-transparent" />

              <div className="relative px-6 pb-8 pt-10 sm:px-10">
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border-4 border-[#45494C] bg-[#D95B53] text-4xl font-bold text-white shadow-xl">
                    {getInitial()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 size={14} />
                        Profile Active
                      </span>

                      <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-[#B7B8B8]">
                        Client Account
                      </span>
                    </div>

                    <h2 className="break-words text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
                      {profile.businessName || "Your Business"}
                    </h2>

                    <p className="mt-2 text-sm text-[#B7B8B8]">
                      {profile.businessType || "Business information"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Information Section */}
            <div className="rounded-3xl border border-white/5 bg-[#3A3D40] p-6 sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="rounded-xl bg-[#D95B53]/10 p-3">
                  <UserRound className="text-[#D95B53]" size={22} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#F3F1ED]">
                    Business Information
                  </h3>

                  <p className="mt-1 text-sm text-[#B7B8B8]">
                    Your registered business details
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {profileFields.map((field) => {
                  const Icon = field.icon;

                  return (
                    <div
                      key={field.label}
                      className="rounded-2xl border border-white/5 bg-[#45494C] p-5"
                    >
                      <div className="mb-4 flex items-center gap-3">
                        <Icon className="text-[#D95B53]" size={20} />

                        <span className="text-sm font-medium text-[#B7B8B8]">
                          {field.label}
                        </span>
                      </div>

                      <p className="break-words text-lg font-semibold text-[#F3F1ED]">
                        {field.value || "Not provided"}
                      </p>

                      <p className="mt-2 text-xs text-[#929596]">
                        {field.description}
                      </p>
                    </div>
                  );
                })}

                <div className="rounded-2xl border border-white/5 bg-[#45494C] p-5 sm:col-span-2">
                  <div className="mb-4 flex items-center gap-3">
                    <Globe className="text-[#D95B53]" size={20} />

                    <span className="text-sm font-medium text-[#B7B8B8]">
                      Website URL
                    </span>
                  </div>

                  {profile.websiteUrl ? (
                    <a
                      href={profile.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex max-w-full items-center gap-2 break-all text-lg font-semibold text-[#F08077] transition hover:text-[#F3F1ED]"
                    >
                      {profile.websiteUrl}
                      <ExternalLink size={16} className="shrink-0" />
                    </a>
                  ) : (
                    <p className="text-lg font-semibold text-[#F3F1ED]">
                      Not provided
                    </p>
                  )}

                  <p className="mt-2 text-xs text-[#929596]">
                    Your official business website
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-[#D95B53]/15 bg-[#D95B53]/5 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="font-semibold text-[#F3F1ED]">
                    Keep your information up to date
                  </h4>

                  <p className="mt-1 text-sm text-[#B7B8B8]">
                    You can edit your business details whenever you need.
                  </p>
                </div>

                <button
                  onClick={handleEdit}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#D95B53]/40 px-5 py-3 text-sm font-semibold text-[#F08077] transition hover:bg-[#D95B53]/10"
                >
                  <Pencil size={16} />
                  Edit Details
                </button>
              </div>
            </div>
          </>
        )}

        {/* Empty Profile */}
        {!isLoading && !loadError && !hasProfile && !isEditing && (
          <div className="rounded-3xl border border-white/5 bg-[#3A3D40] px-6 py-14 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#D95B53]/10">
              <Building2 className="text-[#D95B53]" size={36} />
            </div>

            <h2 className="text-2xl font-bold text-[#F3F1ED]">
              Complete Your Business Profile
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#B7B8B8]">
              Tell us about your business to complete your client profile
              and keep your business information organized.
            </p>

            <button
              onClick={() => {
                setFormData(profile);
                setIsEditing(true);
              }}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#D95B53] px-7 py-3 font-semibold text-white transition hover:bg-[#C94D46]"
            >
              <Pencil size={17} />
              Complete Profile
            </button>
          </div>
        )}

        {/* Edit Form */}
        {!isLoading && !loadError && isEditing && (
          <div className="rounded-3xl border border-white/5 bg-[#3A3D40] p-6 sm:p-9">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-sm font-medium text-[#D95B53]">
                  PROFILE SETTINGS
                </p>

                <h2 className="text-2xl font-bold text-[#F3F1ED]">
                  {hasProfile ? "Edit Your Profile" : "Create Your Profile"}
                </h2>

                <p className="mt-2 text-sm text-[#B7B8B8]">
                  Update your business information below.
                </p>
              </div>

              {hasProfile && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-xl border border-white/10 p-3 text-[#B7B8B8] transition hover:bg-white/5 hover:text-white"
                  aria-label="Cancel editing"
                >
                  <X size={20} />
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#F3F1ED]">
                  Business Name
                </label>

                <input
                  type="text"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  maxLength={200}
                  placeholder="Enter your business name"
                  className="w-full rounded-xl border border-white/10 bg-[#45494C] px-4 py-3.5 text-[#F3F1ED] outline-none transition placeholder:text-[#929596] focus:border-[#D95B53]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#F3F1ED]">
                  Business Type
                </label>

                <input
                  type="text"
                  name="businessType"
                  value={formData.businessType}
                  onChange={handleChange}
                  maxLength={200}
                  placeholder="e.g. Technology, Education"
                  className="w-full rounded-xl border border-white/10 bg-[#45494C] px-4 py-3.5 text-[#F3F1ED] outline-none transition placeholder:text-[#929596] focus:border-[#D95B53]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#F3F1ED]">
                  Website URL
                </label>

                <input
                  type="text"
                  name="websiteUrl"
                  value={formData.websiteUrl}
                  onChange={handleChange}
                  maxLength={500}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#45494C] px-4 py-3.5 text-[#F3F1ED] outline-none transition placeholder:text-[#929596] focus:border-[#D95B53]"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:justify-end">
                {hasProfile && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="rounded-xl border border-white/10 px-6 py-3 font-semibold text-[#B7B8B8] transition hover:bg-white/5 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-7 py-3 font-semibold text-white transition hover:bg-[#C94D46] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={17} />
                  {isSaving
                    ? "Saving..."
                    : hasProfile
                      ? "Save Changes"
                      : "Create Profile"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </ClientLayout>
  );
}

export default ClientProfilePage;
