import { useEffect, useState } from "react";
import {
  UserRound,
  BriefcaseBusiness,
  Code2,
  Clock3,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

import api from "../../services/api";
import FreelancerLayout from "../../layouts/FreelancerLayout";

function FreelancerDashboard() {
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        const [profileResponse, statusResponse] = await Promise.all([
          api.get("/FreelancerProfile/profile"),
          api.get("/FreelancerProfile/status"),
        ]);

        if (isMounted) {
          setProfile(profileResponse.data);
          setStatus(statusResponse.data);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error.response?.data?.message ||
              "Unable to load your dashboard. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <FreelancerLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <LoaderCircle
            size={38}
            className="animate-spin text-[#D95B53]"
          />
        </div>
      </FreelancerLayout>
    );
  }

  if (error) {
    return (
      <FreelancerLayout>
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-300">
          {error}
        </div>
      </FreelancerLayout>
    );
  }

  const approvalStatus = status?.approvalStatus;

  const isPending = approvalStatus === 0;
  const isApproved = approvalStatus === 1;
  const isRejected = approvalStatus === 2;

  const approvalConfig = {
    0: {
      title: "Profile Under Review",
      description:
        "Your profile has been submitted successfully and is waiting for administrator approval.",
      label: "Pending Approval",
      containerClass: "border-amber-500/20 bg-amber-500/10",
      iconClass: "bg-amber-500/15 text-amber-400",
      badgeClass: "bg-amber-500/15 text-amber-400",
      icon: Clock3,
    },
    1: {
      title: "Profile Approved",
      description:
        "Congratulations! Your profile has been approved. You can now receive new task opportunities.",
      label: "Approved",
      containerClass: "border-emerald-500/20 bg-emerald-500/10",
      iconClass: "bg-emerald-500/15 text-emerald-400",
      badgeClass: "bg-emerald-500/15 text-emerald-400",
      icon: CheckCircle2,
    },
    2: {
      title: "Profile Rejected",
      description:
        "Your profile was not approved by the administrator. Please review your professional information and contact support if you need assistance.",
      label: "Rejected",
      containerClass: "border-red-500/20 bg-red-500/10",
      iconClass: "bg-red-500/15 text-red-400",
      badgeClass: "bg-red-500/15 text-red-400",
      icon: XCircle,
    },
  };

  const currentApproval = approvalConfig[approvalStatus];
  const ApprovalIcon = currentApproval?.icon;

  return (
    <FreelancerLayout>
      <div className="space-y-8">
        <section>
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#D95B53]">
            <Sparkles size={17} />
            Welcome to Al-Alamia
          </div>

          <h1 className="text-3xl font-bold text-[#F3F1ED] sm:text-4xl">
            Welcome back, {profile?.firstName} {profile?.lastName}!
          </h1>

          <p className="mt-3 text-[#B7B8B8]">
            Here's an overview of your freelancer workspace.
          </p>
        </section>

        <section
          className={`rounded-2xl border p-6 ${
            currentApproval?.containerClass ||
            "border-[#45494C] bg-[#3A3D40]"
          }`}
        >
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                currentApproval?.iconClass ||
                "bg-[#55595C] text-[#D0D0CE]"
              }`}
            >
              {ApprovalIcon ? (
                <ApprovalIcon size={24} />
              ) : (
                <Clock3 size={24} />
              )}
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#F3F1ED]">
                {currentApproval?.title || "Status Unavailable"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#B7B8B8]">
                {currentApproval?.description ||
                  "Your profile approval status could not be determined."}
              </p>

              <span
                className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                  currentApproval?.badgeClass ||
                  "bg-[#55595C] text-[#D0D0CE]"
                }`}
              >
                {currentApproval?.label || "Unknown Status"}
              </span>
            </div>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-[#45494C] bg-[#3A3D40] p-6">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/15 text-[#D95B53]">
              <UserRound size={22} />
            </div>

            <p className="text-sm text-[#B7B8B8]">Professional Title</p>

            <h3 className="mt-2 text-xl font-bold text-[#F3F1ED]">
              {profile?.title || "Not specified"}
            </h3>
          </div>

          <div className="rounded-2xl border border-[#45494C] bg-[#3A3D40] p-6">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/15 text-[#D95B53]">
              <BriefcaseBusiness size={22} />
            </div>

            <p className="text-sm text-[#B7B8B8]">Professional Track</p>

            <h3 className="mt-2 text-xl font-bold text-[#F3F1ED]">
              {profile?.trackName || "Not specified"}
            </h3>
          </div>

          <div className="rounded-2xl border border-[#45494C] bg-[#3A3D40] p-6">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D95B53]/15 text-[#D95B53]">
              <Code2 size={22} />
            </div>

            <p className="text-sm text-[#B7B8B8]">Selected Skills</p>

            <h3 className="mt-2 text-xl font-bold text-[#F3F1ED]">
              {profile?.skills?.length || 0} Skills
            </h3>
          </div>
        </section>

        <section className="rounded-2xl border border-[#45494C] bg-[#3A3D40] p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#F3F1ED]">
              Your Professional Profile
            </h2>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Your professional information and selected skills.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="mb-3 text-sm font-semibold text-[#D95B53]">
              About You
            </h3>

            <p className="whitespace-pre-line text-sm leading-7 text-[#C3C3C1]">
              {profile?.about || "No professional description added yet."}
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-[#D95B53]">
              Your Skills
            </h3>

            {profile?.skills?.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {profile.skills.map((skill) => (
                  <span
                    key={skill.skillId}
                    className="rounded-xl border border-[#D95B53]/20 bg-[#D95B53]/10 px-4 py-2 text-sm font-medium text-[#F3F1ED]"
                  >
                    {skill.skillName}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#B7B8B8]">
                No skills added yet.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#45494C] bg-[#3A3D40] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-[#F3F1ED]">
                Availability Status
              </h2>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                Your current availability for new opportunities.
              </p>

              {!isApproved && (
                <p className="mt-2 text-xs text-amber-400">
                  Availability can only be changed after your profile is approved.
                </p>
              )}
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${
                isApproved && status?.isAvailable
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-[#55595C] text-[#D0D0CE]"
              }`}
            >
              {isApproved
                ? status?.isAvailable
                  ? "Available"
                  : "Unavailable"
                : "Not Available Yet"}
            </span>
          </div>
        </section>
      </div>
    </FreelancerLayout>
  );
}

export default FreelancerDashboard;