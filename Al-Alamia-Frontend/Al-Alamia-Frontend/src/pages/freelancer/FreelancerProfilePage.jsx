import { useEffect, useState } from "react";
import {
  UserRound,
  BriefcaseBusiness,
  Code2,
  Pencil,
  Save,
  X,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Mail,
  ShieldCheck,
  ShieldAlert,
  CircleUserRound,
  Power,
  Sparkles,
} from "lucide-react";
import { toast } from "react-toastify";

import api from "../../services/api";
import FreelancerLayout from "../../layouts/FreelancerLayout";

const proficiencyLabels = {
  1: "Beginner",
  2: "Intermediate",
  3: "Advanced",
};

const approvalStatusConfig = {
  0: {
    label: "Pending Review",
    color: "text-amber-400",
    background: "bg-amber-500/10",
    icon: ShieldAlert,
  },
  1: {
    label: "Approved",
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
    icon: ShieldCheck,
  },
  2: {
    label: "Rejected",
    color: "text-red-400",
    background: "bg-red-500/10",
    icon: ShieldAlert,
  },
};

function FreelancerProfilePage() {
  const [profile, setProfile] = useState(null);
  const [availableSkills, setAvailableSkills] = useState([]);
  const [accountStatus, setAccountStatus] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    title: "",
    about: "",
    profileImageUrl: "",
    skillIds: [],
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingAvailability, setIsUpdatingAvailability] =
    useState(false);
  const [error, setError] = useState("");

  const getFormData = (data) => ({
    firstName: data.firstName || "",
    lastName: data.lastName || "",
    title: data.title || "",
    about: data.about || "",
    profileImageUrl: data.profileImageUrl || "",
    skillIds: data.skills?.map((skill) => skill.skillId) || [],
  });

  const fetchProfileData = async () => {
    const [profileResult, statusResult] = await Promise.allSettled([
      api.get("/FreelancerProfile/profile"),
      api.get("/FreelancerProfile/status"),
    ]);

    if (profileResult.status === "rejected") {
      throw profileResult.reason;
    }

    const profileData = profileResult.value.data;

    const skillsResponse = await api.get(
      `/Skill/track/${profileData.trackId}/active`
    );

    setProfile(profileData);
    setAvailableSkills(skillsResponse.data);
    setFormData(getFormData(profileData));

    if (statusResult.status === "fulfilled") {
      setAccountStatus(statusResult.value.data);
    } else {
      setAccountStatus(null);
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        await fetchProfileData();
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to load your profile. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSkillToggle = (skillId) => {
    setFormData((previous) => ({
      ...previous,
      skillIds: previous.skillIds.includes(skillId)
        ? previous.skillIds.filter((id) => id !== skillId)
        : [...previous.skillIds, skillId],
    }));
  };

  const handleCancel = () => {
    setFormData(getFormData(profile));
    setIsEditing(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      toast.error("First name and last name are required.");
      return;
    }

    if (!formData.title.trim() || !formData.about.trim()) {
      toast.error("Professional title and about section are required.");
      return;
    }

    if (formData.skillIds.length === 0) {
      toast.error("Please select at least one skill.");
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        title: formData.title.trim(),
        about: formData.about.trim(),
        profileImageUrl: formData.profileImageUrl.trim() || null,
        skillIds: formData.skillIds,
      };

      await api.put("/FreelancerProfile/profile", payload);

      await fetchProfileData();

      setIsEditing(false);
      toast.success("Your profile has been updated successfully.");
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.response?.data?.errors?.join(", ") ||
        "Failed to update your profile. Please try again.";

      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvailabilityChange = async () => {
    if (!isApproved || isUpdatingAvailability) return;

    const newAvailability = !accountStatus.isAvailable;

    setIsUpdatingAvailability(true);

    try {
      await api.patch("/FreelancerProfile/availability", {
        isAvailable: newAvailability,
      });

      setAccountStatus((previous) => ({
        ...previous,
        isAvailable: newAvailability,
      }));

      toast.success(
        newAvailability
          ? "You are now available for new task offers."
          : "You are no longer available for new task offers."
      );
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.errors?.join(", ") ||
        "Failed to update availability.";

      toast.error(message);
    } finally {
      setIsUpdatingAvailability(false);
    }
  };

  if (isLoading) {
    return (
      <FreelancerLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <LoaderCircle
            size={40}
            className="animate-spin text-[#D95B53]"
          />
        </div>
      </FreelancerLayout>
    );
  }

  if (error) {
    return (
      <FreelancerLayout>
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center text-red-300">
          <AlertCircle size={32} className="mx-auto mb-3" />
          <p>{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-[#D95B53] px-5 py-2.5 font-semibold text-white transition hover:bg-[#c94e47]"
          >
            Try Again
          </button>
        </div>
      </FreelancerLayout>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`;
  const approvalConfig =
    approvalStatusConfig[accountStatus?.approvalStatus];

  const isApproved = accountStatus?.approvalStatus === 1;

  const ApprovalIcon = approvalConfig?.icon || ShieldAlert;

  return (
    <FreelancerLayout>
      <div className="mx-auto max-w-6xl space-y-7 pb-10">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#D95B53]">
            <UserRound size={17} />
            Freelancer Workspace
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#F3F1ED] sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-[#A8AAAB] sm:text-base">
            Manage your professional identity and showcase your expertise.
          </p>
        </div>

        <section className="relative overflow-hidden rounded-3xl border border-[#45494C] bg-gradient-to-br from-[#414447] via-[#373A3D] to-[#303234] p-6 sm:p-8">
          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#D95B53]/10 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-[#D95B53]/5 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border border-[#D95B53]/30 bg-[#D95B53]/10 text-[#D95B53] shadow-lg shadow-black/10">
                {profile.profileImageUrl ? (
                  <img
                    src={profile.profileImageUrl}
                    alt={fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CircleUserRound size={58} strokeWidth={1.3} />
                )}
              </div>

              <div>
                <h2 className="text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
                  {fullName}
                </h2>

                <p className="mt-1 text-base font-medium text-[#D95B53]">
                  {profile.title || "Freelancer"}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#B7B8B8]">
                  <span className="flex items-center gap-1.5">
                    <Mail size={15} />
                    {profile.email}
                  </span>

                  <span className="hidden h-1 w-1 rounded-full bg-[#777] sm:block" />

                  <span className="flex items-center gap-1.5">
                    <Code2 size={15} />
                    {profile.trackName}
                  </span>
                </div>
              </div>
            </div>

            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 font-semibold text-white shadow-lg shadow-[#D95B53]/10 transition hover:bg-[#c94e47]"
              >
                <Pencil size={17} />
                Edit Profile
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#626669] bg-[#303234]/60 px-5 py-3 font-semibold text-[#E1E1DF] transition hover:bg-[#45494C]"
              >
                <X size={17} />
                Cancel Editing
              </button>
            )}
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-2xl border border-[#45494C] bg-[#3A3D40] p-5">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                  approvalConfig?.background || "bg-[#777]/10"
                } ${approvalConfig?.color || "text-[#A8AAAB]"}`}
              >
                <ApprovalIcon size={24} />
              </div>

              <div>
                <p className="text-sm text-[#A8AAAB]">Account Status</p>
                <h3
                  className={`mt-1 font-semibold ${
                    approvalConfig?.color || "text-[#A8AAAB]"
                  }`}
                >
                  {approvalConfig?.label || "Unavailable"}
                </h3>
              </div>
            </div>

            {isApproved && (
              <CheckCircle2 size={21} className="text-emerald-400" />
            )}
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#45494C] bg-[#3A3D40] p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                  accountStatus?.isAvailable
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-[#777]/10 text-[#A8AAAB]"
                }`}
              >
                <Power size={23} />
              </div>

              <div>
                <p className="text-sm text-[#A8AAAB]">Task Availability</p>
                <h3
                  className={`mt-1 font-semibold ${
                    accountStatus?.isAvailable
                      ? "text-emerald-400"
                      : "text-[#B7B8B8]"
                  }`}
                >
                  {accountStatus
                    ? accountStatus.isAvailable
                      ? "Available for Tasks"
                      : "Not Available"
                    : "Unavailable"}
                </h3>

                {!isApproved && accountStatus && (
                  <p className="mt-1 text-xs text-amber-400">
                    Availability can only be changed after approval.
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAvailabilityChange}
              disabled={!isApproved || isUpdatingAvailability}
              aria-label="Toggle task availability"
              className={`relative h-7 w-14 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
                accountStatus?.isAvailable
                  ? "bg-emerald-500"
                  : "bg-[#626669]"
              }`}
            >
              {isUpdatingAvailability ? (
                <LoaderCircle
                  size={17}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin text-white"
                />
              ) : (
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    accountStatus?.isAvailable ? "left-8" : "left-1"
                  }`}
                />
              )}
            </button>
          </div>
        </section>

        <form onSubmit={handleSave} className="space-y-6">
          <section className="rounded-2xl border border-[#45494C] bg-[#3A3D40] p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#D95B53]">
                <UserRound size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#F3F1ED] sm:text-xl">
                  Personal Information
                </h2>
                <p className="mt-1 text-sm text-[#A8AAAB]">
                  Your basic account details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#D0D0CE]">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  maxLength={100}
                  className="w-full rounded-xl border border-[#55595C] bg-[#303234] px-4 py-3 text-[#F3F1ED] outline-none transition placeholder:text-[#777] focus:border-[#D95B53] disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#D0D0CE]">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  maxLength={100}
                  className="w-full rounded-xl border border-[#55595C] bg-[#303234] px-4 py-3 text-[#F3F1ED] outline-none transition placeholder:text-[#777] focus:border-[#D95B53] disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-[#D0D0CE]">
                  Email Address
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-[#55595C]/70 bg-[#303234]/70 px-4 py-3 text-[#A8AAAB]">
                  <Mail size={18} className="shrink-0 text-[#D95B53]" />
                  <span className="break-all">{profile.email}</span>
                  <span className="ml-auto shrink-0 text-xs text-[#777]">
                    Read only
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#45494C] bg-[#3A3D40] p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#D95B53]">
                <BriefcaseBusiness size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#F3F1ED] sm:text-xl">
                  Professional Details
                </h2>
                <p className="mt-1 text-sm text-[#A8AAAB]">
                  Introduce yourself and your professional background.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#D0D0CE]">
                  Professional Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  disabled={!isEditing}
                  maxLength={200}
                  placeholder="e.g. Frontend Developer"
                  className="w-full rounded-xl border border-[#55595C] bg-[#303234] px-4 py-3 text-[#F3F1ED] outline-none transition placeholder:text-[#777] focus:border-[#D95B53] disabled:cursor-not-allowed disabled:opacity-70"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#D0D0CE]">
                  About Me
                </label>
                <textarea
                  name="about"
                  value={formData.about}
                  onChange={handleChange}
                  disabled={!isEditing}
                  rows={6}
                  maxLength={2000}
                  placeholder="Tell clients about your experience, skills, and interests..."
                  className="w-full resize-y rounded-xl border border-[#55595C] bg-[#303234] px-4 py-3 leading-7 text-[#F3F1ED] outline-none transition placeholder:text-[#777] focus:border-[#D95B53] disabled:cursor-not-allowed disabled:opacity-70"
                />
                {isEditing && (
                  <p className="mt-2 text-right text-xs text-[#929596]">
                    {formData.about.length}/2000 characters
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#D0D0CE]">
                  Professional Track
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-[#55595C]/70 bg-[#303234]/70 px-4 py-3 text-[#D0D0CE]">
                  <Code2 size={19} className="text-[#D95B53]" />
                  {profile.trackName}
                  <span className="ml-auto text-xs text-[#777]">
                    Read only
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#45494C] bg-[#3A3D40] p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#D95B53]">
                <Sparkles size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#F3F1ED] sm:text-xl">
                  Skills & Expertise
                </h2>
                <p className="mt-1 text-sm text-[#A8AAAB]">
                  Highlight the skills that represent your expertise.
                </p>
              </div>
            </div>

            {availableSkills.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {availableSkills.map((skill) => {
                  const selectedSkill = profile.skills?.find(
                    (item) => item.skillId === skill.id
                  );

                  const isSelected = formData.skillIds.includes(skill.id);
                  const level = selectedSkill?.proficiencyLevel;

                  return (
                    <button
                      key={skill.id}
                      type="button"
                      disabled={!isEditing}
                      onClick={() => handleSkillToggle(skill.id)}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition ${
                        isSelected
                          ? "border-[#D95B53]/60 bg-[#D95B53]/10"
                          : "border-[#55595C] bg-[#303234]/70"
                      } ${
                        isEditing
                          ? "cursor-pointer hover:border-[#D95B53]"
                          : "cursor-default"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#F3F1ED]">
                          {skill.name}
                        </p>

                        {selectedSkill ? (
                          <p className="mt-1 text-xs text-[#D95B53]">
                            {proficiencyLabels[level] || "Level unavailable"}
                          </p>
                        ) : (
                          <p className="mt-1 text-xs text-[#929596]">
                            Not selected
                          </p>
                        )}
                      </div>

                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                          isSelected
                            ? "bg-[#D95B53] text-white"
                            : "border border-[#626669] text-transparent"
                        }`}
                      >
                        {isSelected && <CheckCircle2 size={17} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-xl border border-[#55595C] bg-[#303234] p-5 text-sm text-[#A8AAAB]">
                No skills are available for your professional track.
              </p>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-[#55595C]/60 pt-4">
              <p className="text-sm text-[#A8AAAB]">Selected Skills</p>
              <span className="rounded-lg bg-[#D95B53]/10 px-3 py-1.5 text-sm font-semibold text-[#D95B53]">
                {formData.skillIds.length} Skills
              </span>
            </div>

            {isEditing && (
              <p className="mt-3 text-xs text-[#929596]">
                Select or deselect the skills you want to include in your profile.
              </p>
            )}
          </section>

          {isEditing && (
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#45494C] pt-6 sm:flex-row">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#55595C] px-6 py-3 font-semibold text-[#D0D0CE] transition hover:bg-[#45494C] disabled:opacity-50"
              >
                <X size={18} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-7 py-3 font-semibold text-white shadow-lg shadow-[#D95B53]/10 transition hover:bg-[#c94e47] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {isSaving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </div>
    </FreelancerLayout>
  );
}

export default FreelancerProfilePage;