import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  CalendarDays,
  Clock3,
  FolderKanban,
  Plus,
  RefreshCw,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  Hourglass,
  CalendarCheck,
  ShieldCheck,
  AlertCircle,
  Video,
} from "lucide-react";

import ClientLayout from "../../layouts/ClientLayout";
import { getMyProjects } from "../../services/projectServices";

import {
  getMyMeetings,
  getMeetingById,
  createMeeting,
} from "../../services/meetingServices";

const statusConfig = {
  pending: {
    label: "Pending",
    description: "Waiting for admin review",
    icon: Hourglass,
    className: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },
  accepted: {
    label: "Accepted",
    description: "Your meeting has been accepted",
    icon: CheckCircle2,
    className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },
  rejected: {
    label: "Rejected",
    description: "Your meeting request was rejected",
    icon: XCircle,
    className: "bg-red-500/10 text-red-400 border-red-500/20",
  },
};

function getMinimumMeetingDate() {
  const date = new Date(Date.now() + 60000);

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    error.response?.data?.title ||
    error.response?.data?.detail ||
    fallback
  );
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getMeetingStatus(status) {
  const normalizedStatus =
    typeof status === "string"
      ? status.trim().toLowerCase()
      : status;

  if (
    normalizedStatus === 0 ||
    normalizedStatus === "0" ||
    normalizedStatus === "pending"
  ) {
    return statusConfig.pending;
  }

  if (
    normalizedStatus === 1 ||
    normalizedStatus === "1" ||
    normalizedStatus === "accepted"
  ) {
    return statusConfig.accepted;
  }

  if (
    normalizedStatus === 2 ||
    normalizedStatus === "2" ||
    normalizedStatus === "rejected"
  ) {
    return statusConfig.rejected;
  }

  return {
    label: "Unknown",
    description: "Status unavailable",
    icon: AlertCircle,
    className: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  };
}

function StatusBadge({ status }) {
  const config = getMeetingStatus(status);
  const Icon = config.icon;

  return (
    <span
      title={config.description}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${config.className}`}
    >
      <Icon size={14} />
      {config.label}
    </span>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#D95B53]/20 border-t-[#D95B53]" />

      <p className="mt-4 text-sm text-[#B7B8B8]">
        Loading information...
      </p>
    </div>
  );
}

function EmptyState({
  title,
  description,
  icon: Icon = CalendarDays,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#55595C] bg-[#343739] px-6 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D95B53]/10 text-[#D95B53]">
        <Icon size={30} />
      </div>

      <h3 className="mt-5 text-lg font-semibold text-[#F3F1ED]">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-[#AEB0B0]">
        {description}
      </p>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  icon: Icon,
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#D95B53]">
        <Icon size={23} />
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D95B53]">
          {eyebrow}
        </p>

        <h2 className="mt-1 text-xl font-bold text-[#F3F1ED]">
          {title}
        </h2>

        <p className="mt-1 text-sm leading-6 text-[#AEB0B0]">
          {description}
        </p>
      </div>
    </div>
  );
}

function ClientMeetingsPage() {
  const [meetings, setMeetings] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [formData, setFormData] = useState({
    projectId: "",
    proposedAt: "",
  });

  const minimumMeetingDate = getMinimumMeetingDate();

  const loadPageData = useCallback(async () => {
    try {
      setLoading(true);

      const [meetingsData, projectsData] = await Promise.all([
        getMyMeetings(),
        getMyProjects(),
      ]);

      setMeetings(Array.isArray(meetingsData) ? meetingsData : []);
      setProjects(Array.isArray(projectsData) ? projectsData : []);
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to load meetings information.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.projectId || !formData.proposedAt) {
      toast.warning("Please select a project and meeting date.");
      return;
    }

    const proposedDate = new Date(formData.proposedAt);

    if (Number.isNaN(proposedDate.getTime())) {
      toast.warning("Please enter a valid meeting date.");
      return;
    }

    if (proposedDate <= new Date()) {
      toast.warning("Meeting date must be in the future.");
      return;
    }

    const meetingData = {
      projectId: Number(formData.projectId),
      proposedAt: formData.proposedAt,
    };

    try {
      setSubmitting(true);

      const createdMeeting = await createMeeting(meetingData);

      if (createdMeeting?.id != null) {
        setMeetings((previous) => [
          createdMeeting,
          ...previous.filter(
            (meeting) =>
              Number(meeting.id) !== Number(createdMeeting.id)
          ),
        ]);
      } else {
        await loadPageData();
      }

      setSelectedMeeting(null);

      setFormData({
        projectId: "",
        proposedAt: "",
      });

      toast.success("Meeting request submitted successfully.");
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to submit meeting request.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetails = async (meetingId) => {
    try {
      setLoadingDetails(true);
      setSelectedMeeting(null);

      const data = await getMeetingById(meetingId);

      setSelectedMeeting(data);
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to load meeting details.")
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  const getProjectName = (projectId) => {
    const project = projects.find(
      (item) => Number(item.id) === Number(projectId)
    );

    return project?.title || `Project #${projectId}`;
  };

  const pendingCount = meetings.filter(
    (meeting) => getMeetingStatus(meeting.status).label === "Pending"
  ).length;

  const acceptedCount = meetings.filter(
    (meeting) => getMeetingStatus(meeting.status).label === "Accepted"
  ).length;

  return (
    <ClientLayout>
      <div className="mx-auto max-w-7xl space-y-8 pb-10">
        <div className="relative overflow-hidden rounded-3xl border border-[#4B4F52] bg-gradient-to-br from-[#3A3D40] to-[#303234] p-7 sm:p-9">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#D95B53]/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#D95B53]">
                <CalendarDays size={17} />
                Client Workspace
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-[#F3F1ED] sm:text-4xl">
                Meetings
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#B7B8B8] sm:text-base">
                Schedule discussions, follow your meeting requests,
                and stay connected with your project progress.
              </p>
            </div>

            <div className="flex h-24 w-24 items-center justify-center self-start rounded-3xl border border-[#D95B53]/20 bg-[#D95B53]/10 text-[#D95B53] md:self-center">
              <Video size={42} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#4B4F52] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#B7B8B8]">
                Total Meetings
              </p>

              <CalendarDays className="text-[#D95B53]" size={21} />
            </div>

            <p className="mt-4 text-3xl font-bold text-[#F3F1ED]">
              {meetings.length}
            </p>

            <p className="mt-2 text-xs text-[#909394]">
              All your meeting requests
            </p>
          </div>

          <div className="rounded-2xl border border-[#4B4F52] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#B7B8B8]">
                Pending Requests
              </p>

              <Hourglass className="text-amber-400" size={21} />
            </div>

            <p className="mt-4 text-3xl font-bold text-[#F3F1ED]">
              {pendingCount}
            </p>

            <p className="mt-2 text-xs text-[#909394]">
              Waiting for admin review
            </p>
          </div>

          <div className="rounded-2xl border border-[#4B4F52] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#B7B8B8]">
                Accepted Meetings
              </p>

              <CalendarCheck className="text-emerald-400" size={21} />
            </div>

            <p className="mt-4 text-3xl font-bold text-[#F3F1ED]">
              {acceptedCount}
            </p>

            <p className="mt-2 text-xs text-[#909394]">
              Successfully accepted requests
            </p>
          </div>
        </div>

        <section className="rounded-3xl border border-[#4B4F52] bg-[#3A3D40] p-6 shadow-xl shadow-black/10 sm:p-8">
          <SectionHeading
            eyebrow="New Request"
            title="Request a Meeting"
            description="Choose a project and suggest your preferred meeting date."
            icon={Plus}
          />

          <div className="my-7 h-px bg-[#505457]" />

          {loading ? (
            <LoadingState />
          ) : projects.length === 0 ? (
            <EmptyState
              title="No projects available"
              description="You need to create a project before requesting a meeting."
              icon={FolderKanban}
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="projectId"
                    className="mb-2 block text-sm font-semibold text-[#E5E3DF]"
                  >
                    Select Project
                  </label>

                  <div className="relative">
                    <FolderKanban
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#909394]"
                    />

                    <select
                      id="projectId"
                      name="projectId"
                      value={formData.projectId}
                      onChange={handleChange}
                      required
                      disabled={submitting}
                      className="w-full appearance-none rounded-xl border border-[#55595C] bg-[#303234] py-3.5 pl-11 pr-4 text-sm text-[#F3F1ED] outline-none transition focus:border-[#D95B53] focus:ring-4 focus:ring-[#D95B53]/10 disabled:opacity-50"
                    >
                      <option value="">Choose a project</option>

                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="proposedAt"
                    className="mb-2 block text-sm font-semibold text-[#E5E3DF]"
                  >
                    Proposed Meeting Date
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#909394]"
                    />

                    <input
                      id="proposedAt"
                      name="proposedAt"
                      type="datetime-local"
                      value={formData.proposedAt}
                      onChange={handleChange}
                      required
                      min={minimumMeetingDate}
                      disabled={submitting}
                      className="w-full rounded-xl border border-[#55595C] bg-[#303234] py-3.5 pl-11 pr-4 text-sm text-[#F3F1ED] outline-none transition focus:border-[#D95B53] focus:ring-4 focus:ring-[#D95B53]/10 disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 rounded-xl border border-[#D95B53]/15 bg-[#D95B53]/5 p-4 sm:flex-row sm:items-center">
                <ShieldCheck
                  className="shrink-0 text-[#D95B53]"
                  size={22}
                />

                <p className="text-sm leading-6 text-[#B7B8B8]">
                  Your request will be sent to the administration for
                  review. You can follow its status from this page.
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#D95B53]/10 transition hover:bg-[#C94D46] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Request Meeting
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </section>

        <section className="rounded-3xl border border-[#4B4F52] bg-[#3A3D40] p-6 shadow-xl shadow-black/10 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <SectionHeading
              eyebrow="Your Schedule"
              title="My Meetings"
              description="Track your requests and review meeting information."
              icon={CalendarDays}
            />

            <button
              type="button"
              onClick={loadPageData}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#55595C] px-4 py-2.5 text-sm font-semibold text-[#D8D6D2] transition hover:border-[#D95B53] hover:text-[#D95B53] disabled:opacity-50 sm:self-center"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="my-7 h-px bg-[#505457]" />

          {loading ? (
            <LoadingState />
          ) : meetings.length === 0 ? (
            <EmptyState
              title="No meetings yet"
              description="Your meeting requests will appear here after you submit your first request."
            />
          ) : (
            <div className="space-y-4">
              {meetings.map((meeting) => (
                <div
                  key={meeting.id}
                  className="group rounded-2xl border border-[#505457] bg-[#343739] p-5 transition duration-200 hover:border-[#D95B53]/50 hover:bg-[#383B3E] sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#909394]">
                          Meeting #{meeting.id}
                        </span>

                        <StatusBadge status={meeting.status} />
                      </div>

                      <h3 className="mt-3 truncate text-lg font-bold text-[#F3F1ED]">
                        {getProjectName(meeting.projectId)}
                      </h3>

                      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
                        <div className="flex items-center gap-2 text-sm text-[#B7B8B8]">
                          <CalendarDays
                            size={16}
                            className="text-[#D95B53]"
                          />
                          {formatDate(meeting.proposedAt)}
                        </div>

                        <div className="flex items-center gap-2 text-sm text-[#B7B8B8]">
                          <FolderKanban
                            size={16}
                            className="text-[#D95B53]"
                          />
                          Project #{meeting.projectId}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleViewDetails(meeting.id)}
                      disabled={loadingDetails}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D95B53]/30 bg-[#D95B53]/5 px-5 py-3 text-sm font-semibold text-[#E87971] transition hover:bg-[#D95B53] hover:text-white disabled:opacity-50"
                    >
                      <Eye size={17} />
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {loadingDetails && (
          <div className="rounded-2xl border border-[#4B4F52] bg-[#3A3D40] p-8">
            <LoadingState />
          </div>
        )}

        {selectedMeeting && (
          <section className="rounded-3xl border border-[#D95B53]/30 bg-[#3A3D40] p-6 shadow-xl shadow-black/10 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D95B53]">
                  Meeting Information
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#F3F1ED]">
                  Meeting #{selectedMeeting.id}
                </h2>

                <p className="mt-2 text-sm text-[#AEB0B0]">
                  Complete information about your meeting request.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMeeting(null)}
                className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#55595C] px-4 py-2.5 text-sm font-semibold text-[#B7B8B8] transition hover:border-[#D95B53] hover:text-[#D95B53] sm:self-center"
              >
                <X size={17} />
                Close
              </button>
            </div>

            <div className="my-7 h-px bg-[#505457]" />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-[#505457] bg-[#343739] p-5">
                <div className="flex items-center gap-2 text-[#D95B53]">
                  <FolderKanban size={18} />
                  <p className="text-xs font-bold uppercase tracking-wider">
                    Project
                  </p>
                </div>

                <p className="mt-3 font-semibold text-[#F3F1ED]">
                  {getProjectName(selectedMeeting.projectId)}
                </p>
              </div>

              <div className="rounded-2xl border border-[#505457] bg-[#343739] p-5">
                <div className="flex items-center gap-2 text-[#D95B53]">
                  <Clock3 size={18} />
                  <p className="text-xs font-bold uppercase tracking-wider">
                    Status
                  </p>
                </div>

                <div className="mt-3">
                  <StatusBadge status={selectedMeeting.status} />
                </div>
              </div>

              <div className="rounded-2xl border border-[#505457] bg-[#343739] p-5">
                <div className="flex items-center gap-2 text-[#D95B53]">
                  <CalendarDays size={18} />
                  <p className="text-xs font-bold uppercase tracking-wider">
                    Proposed Date
                  </p>
                </div>

                <p className="mt-3 text-sm font-semibold leading-6 text-[#F3F1ED]">
                  {formatDate(selectedMeeting.proposedAt)}
                </p>
              </div>

              <div className="rounded-2xl border border-[#505457] bg-[#343739] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#D95B53]">
                  Created At
                </p>

                <p className="mt-3 text-sm font-semibold leading-6 text-[#F3F1ED]">
                  {formatDate(selectedMeeting.createdAt)}
                </p>
              </div>

              <div className="rounded-2xl border border-[#505457] bg-[#343739] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#D95B53]">
                  Reviewed At
                </p>

                <p className="mt-3 text-sm font-semibold leading-6 text-[#F3F1ED]">
                  {selectedMeeting.reviewedAt
                    ? formatDate(selectedMeeting.reviewedAt)
                    : "Not reviewed yet"}
                </p>
              </div>

              <div className="rounded-2xl border border-[#505457] bg-[#343739] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#D95B53]">
                  Reviewed By
                </p>

                <p className="mt-3 text-sm font-semibold text-[#F3F1ED]">
                  {selectedMeeting.reviewedByUserId
                    ? "Admin"
                    : "Not reviewed yet"}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[#505457] bg-[#343739] p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D95B53]">
                Admin Notes
              </p>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#D1CFCA]">
                {selectedMeeting.adminNotes?.trim() ||
                  "No admin notes available yet."}
              </p>
            </div>
          </section>
        )}
      </div>
    </ClientLayout>
  );
}

export default ClientMeetingsPage;
