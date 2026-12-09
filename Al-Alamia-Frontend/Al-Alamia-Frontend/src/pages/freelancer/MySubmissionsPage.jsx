import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  CalendarDays,
  RefreshCw,
  Eye,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
  MessageSquareText,
  Send,
  Paperclip,
  Download,
} from "lucide-react";
import { toast } from "react-toastify";

import FreelancerLayout from "../../layouts/FreelancerLayout";
import {
  getMySubmissions,
  getSubmissionById,
  getSubmissionFiles,
  downloadSubmissionFile,
} from "../../services/submissionServices";
import { getTaskById } from "../../services/taskServices";

const submissionStatuses = {
  0: {
    label: "Submitted",
    style: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    icon: Send,
  },
  1: {
    label: "Approved",
    style: "bg-green-500/10 text-green-400 border-green-500/20",
    icon: CheckCircle2,
  },
  2: {
    label: "Revision Requested",
    style: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    icon: RotateCcw,
  },
  3: {
    label: "Rejected",
    style: "bg-red-500/10 text-red-400 border-red-500/20",
    icon: XCircle,
  },
};

function MySubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingFile, setDownloadingFile] = useState(null);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);

      const data = await getMySubmissions();

      const enrichedSubmissions = await Promise.all(
        data.map(async (submission) => {
          const [detailsResult, taskResult, filesResult] =
            await Promise.allSettled([
              getSubmissionById(submission.id),
              getTaskById(submission.taskId),
              getSubmissionFiles(submission.id),
            ]);

          return {
            ...submission,
            details:
              detailsResult.status === "fulfilled"
                ? detailsResult.value
                : null,
            task:
              taskResult.status === "fulfilled"
                ? taskResult.value
                : null,
            files:
              filesResult.status === "fulfilled"
                ? filesResult.value
                : [],
            filesLoadFailed: filesResult.status === "rejected",
          };
        })
      );

      setSubmissions(enrichedSubmissions);
    } catch (error) {
      console.error("Error fetching submissions:", error);
      toast.error("Failed to load your submissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatFileSize = (size) => {
    if (typeof size !== "number" || size <= 0) return "0 Bytes";

    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    const index = Math.min(
      Math.floor(Math.log(size) / Math.log(1024)),
      units.length - 1
    );

    return `${(size / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
  };

  const getStatus = (status) => {
    return (
      submissionStatuses[status] || {
        label: `Status ${status}`,
        style: "bg-gray-500/10 text-gray-400 border-gray-500/20",
        icon: Clock,
      }
    );
  };

  const handleDownloadFile = async (submissionId, file) => {
    const fileId = file.fileId;

    try {
      setDownloadingFile(`${submissionId}-${fileId}`);

      const blob = await downloadSubmissionFile(submissionId, fileId);
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = file.fileName || `file-${fileId}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
      }, 1000);

      toast.success("File downloaded successfully.");
    } catch (error) {
      console.error("Error downloading submission file:", error);
      toast.error("Failed to download this file.");
    } finally {
      setDownloadingFile(null);
    }
  };

  return (
    <FreelancerLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#D95B53]">
              <FileText size={17} />
              <span>Freelancer Workspace</span>
            </div>

            <h1 className="text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
              My Submissions
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Track your submitted work and review feedback.
            </p>
          </div>

          <button
            onClick={fetchSubmissions}
            disabled={loading}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-[#55585B] bg-[#3A3D40] px-4 py-2.5 text-sm font-medium text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">
                  Total Submissions
                </p>
                <h2 className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                  {submissions.length}
                </h2>
              </div>

              <div className="rounded-xl bg-[#D95B53]/15 p-3 text-[#D95B53]">
                <FileText size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">Approved</p>
                <h2 className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                  {submissions.filter((item) => item.status === 1).length}
                </h2>
              </div>

              <div className="rounded-xl bg-green-500/10 p-3 text-green-400">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#55585B] border-t-[#D95B53]" />
            <p className="text-sm text-[#B7B8B8]">
              Loading your submissions...
            </p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#55585B] bg-[#3A3D40]/60 px-6 py-12 text-center">
            <div className="mb-5 rounded-2xl bg-[#D95B53]/10 p-5 text-[#D95B53]">
              <FileText size={38} />
            </div>

            <h2 className="text-xl font-semibold text-[#F3F1ED]">
              No Submissions Yet
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-[#B7B8B8]">
              You haven't submitted any tasks yet. Your submissions will
              appear here once you deliver your work.
            </p>

            <Link
              to="/freelancer/my-tasks"
              className="mt-6 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94E47]"
            >
              View My Tasks
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {submissions.map((submission) => {
              const statusInfo = getStatus(submission.status);
              const StatusIcon = statusInfo.icon;

              return (
                <div
                  key={submission.id}
                  className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5 transition hover:border-[#D95B53]/50 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-lg bg-[#303234] px-3 py-2 text-xs font-semibold text-[#B7B8B8]">
                      Submission #{submission.id}
                    </span>

                    <span
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${statusInfo.style}`}
                    >
                      <StatusIcon size={15} />
                      {statusInfo.label}
                    </span>
                  </div>

                  <div className="mt-5">
                    <p className="mb-2 text-xs font-medium text-[#D95B53]">
                      Task #{submission.taskId}
                    </p>

                    <h2 className="text-lg font-bold text-[#F3F1ED] sm:text-xl">
                      {submission.task?.title || `Task #${submission.taskId}`}
                    </h2>

                    <p className="mt-2 text-sm text-[#B7B8B8]">
                      {submission.task?.description ||
                        "Task description is not available."}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-3 border-y border-[#4A4D50] py-5">
                    <div className="rounded-lg bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                      <CalendarDays size={19} />
                    </div>

                    <div>
                      <p className="text-xs text-[#929596]">
                        Submitted At
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                        {formatDate(submission.submittedAt)}
                      </p>
                    </div>
                  </div>

                  {submission.details?.submissionNotes && (
                    <div className="mt-5">
                      <div className="mb-3 flex items-center gap-2 text-[#F3F1ED]">
                        <MessageSquareText
                          size={18}
                          className="text-[#D95B53]"
                        />
                        <h3 className="text-sm font-semibold">
                          Submission Notes
                        </h3>
                      </div>

                      <p className="rounded-xl border border-[#4A4D50] bg-[#303234] p-4 text-sm leading-7 text-[#B7B8B8]">
                        {submission.details.submissionNotes}
                      </p>
                    </div>
                  )}

                  <div className="mt-5">
                    <div className="mb-3 flex items-center gap-2 text-[#F3F1ED]">
                      <Paperclip size={18} className="text-[#D95B53]" />
                      <h3 className="text-sm font-semibold">
                        Attached Files
                      </h3>
                      <span className="rounded-md bg-[#303234] px-2 py-1 text-xs text-[#B7B8B8]">
                        {submission.files.length}
                      </span>
                    </div>

                    {submission.filesLoadFailed ? (
                      <p className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm text-yellow-400">
                        Unable to load attached files. Please refresh the page.
                      </p>
                    ) : submission.files.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-[#55585B] bg-[#303234]/60 p-4 text-sm text-[#929596]">
                        No files were attached to this submission.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {submission.files.map((file) => {
                          const isDownloading =
                            downloadingFile ===
                            `${submission.id}-${file.fileId}`;

                          return (
                            <div
                              key={file.fileId}
                              className="flex flex-col gap-3 rounded-xl border border-[#4A4D50] bg-[#303234] p-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="rounded-lg bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                                  <FileText size={20} />
                                </div>

                                <div className="min-w-0">
                                  <p className="break-all text-sm font-medium text-[#F3F1ED]">
                                    {file.fileName}
                                  </p>
                                  <p className="mt-1 text-xs text-[#929596]">
                                    {formatFileSize(file.sizeInBytes)}
                                  </p>
                                </div>
                              </div>

                              <button
                                onClick={() =>
                                  handleDownloadFile(submission.id, file)
                                }
                                disabled={isDownloading}
                                className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#55585B] px-4 py-2 text-sm font-semibold text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Download size={16} />
                                {isDownloading ? "Downloading..." : "Download"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex justify-end">
                    <Link
                      to={`/freelancer/tasks/${submission.taskId}`}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#55585B] px-5 py-3 text-sm font-semibold text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53]"
                    >
                      <Eye size={17} />
                      View Task
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </FreelancerLayout>
  );
}

export default MySubmissionsPage;