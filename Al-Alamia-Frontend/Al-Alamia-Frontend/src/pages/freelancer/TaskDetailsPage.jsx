import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Wallet,
  Code2,
  CheckCircle2,
  Clock,
  RefreshCw,
  AlertCircle,
  Send,
  LoaderCircle,
  MessageSquareText,
  Paperclip,
  FileText,
  Download,
  X,
  AlertTriangle,
} from "lucide-react";
import { toast } from "react-toastify";

import FreelancerLayout from "../../layouts/FreelancerLayout";
import {
  getTaskById,
  getTaskRevisions,
  getTaskFiles,
  downloadTaskFile,
  withdrawTask,
} from "../../services/taskServices";
import { submitTask } from "../../services/submissionServices";
import { uploadFile } from "../../services/fileServices";

function TaskDetailsPage() {
  const { id } = useParams();

  const [task, setTask] = useState(null);
  const [revisions, setRevisions] = useState([]);
  const [taskFiles, setTaskFiles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [submissionNotes, setSubmissionNotes] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadedFileIds, setUploadedFileIds] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [downloadingFileId, setDownloadingFileId] = useState(null);

  const [withdrawReason, setWithdrawReason] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchTask = async () => {
    try {
      setLoading(true);
      setError(false);

      const data = await getTaskById(id);
      setTask(data);

      setRevisions([]);
      setTaskFiles([]);

      if (data.isAssignedToMe) {
        try {
          const revisionData = await getTaskRevisions(id);
          setRevisions(
            Array.isArray(revisionData) ? revisionData : []
          );
        } catch (revisionError) {
          console.error("Error fetching task revisions:", revisionError);
          setRevisions([]);
          toast.error("Failed to load revision details.");
        }
      }

      try {
        const filesData = await getTaskFiles(id);
        setTaskFiles(Array.isArray(filesData) ? filesData : []);
      } catch (fileError) {
        console.error("Error fetching task files:", fileError);
        setTaskFiles([]);
        toast.error("Failed to load task attachments.");
      }
    } catch (error) {
      console.error("Error fetching task details:", error);
      setError(true);
      toast.error("Failed to load task details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTask();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFileSize = (size) => {
    if (size < 1024) return `${size} B`;

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileKey = (file) => {
    return `${file.name}-${file.size}-${file.lastModified}-${file.type}`;
  };

  const getStatusLabel = (status) => {
    const statuses = {
      0: "Draft",
      1: "Published",
      2: "Assigned",
      3: "Submitted",
      4: "Revision Requested",
      5: "Completed",
      6: "Cancelled",
    };

    return statuses[status] ?? "Unknown";
  };

  const getStatusStyle = (status) => {
    if (status === 5) {
      return "bg-green-500/10 text-green-400 border-green-500/20";
    }

    if (status === 1) {
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    }

    if (status === 2) {
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    }

    if (status === 3) {
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    }

    if (status === 4) {
      return "bg-orange-500/10 text-orange-400 border-orange-500/20";
    }

    return "bg-[#D95B53]/10 text-[#E77A72] border-[#D95B53]/20";
  };

  const getRevisionStatusLabel = (status) => {
    const statuses = {
      0: "Pending",
      1: "In Progress",
      2: "Completed",
      3: "Cancelled",
    };

    return statuses[status] ?? "Unknown";
  };

  const getLatestRevision = () => {
    if (revisions.length === 0) return null;

    return [...revisions].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )[0];
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || []);

    if (files.length === 0) return;

    setSelectedFiles((previousFiles) => {
      const newFiles = files.filter(
        (file) =>
          !previousFiles.some(
            (existingFile) =>
              getFileKey(existingFile) === getFileKey(file)
          )
      );

      if (newFiles.length < files.length) {
        toast.info("Duplicate files were skipped.");
      }

      return [...previousFiles, ...newFiles];
    });

    event.target.value = "";
  };

  const handleRemoveFile = (indexToRemove) => {
    setSelectedFiles((previousFiles) =>
      previousFiles.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleDownloadTaskFile = async (file) => {
    if (downloadingFileId !== null) return;

    try {
      setDownloadingFileId(file.fileId);

      const blob = await downloadTaskFile(task.id, file.fileId);

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = file.originalFileName || `file-${file.fileId}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
      }, 1000);

      toast.success("File downloaded successfully.");
    } catch (error) {
      console.error("Error downloading task file:", error);
      toast.error("Failed to download file.");
    } finally {
      setDownloadingFileId(null);
    }
  };

  const handleSubmitTask = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!submissionNotes.trim() && selectedFiles.length === 0) {
      toast.error(
        "Please add submission notes or attach at least one file."
      );
      return;
    }

    try {
      setSubmitting(true);

      const fileIds = [];
      const currentUploadedIds = { ...uploadedFileIds };

      if (selectedFiles.length > 0) {
        toast.info("Uploading your files...");

        for (const file of selectedFiles) {
          const fileKey = getFileKey(file);

          let uploadedFileId = currentUploadedIds[fileKey];

          if (!uploadedFileId) {
            const uploadedFile = await uploadFile(file);

            if (!uploadedFile?.id) {
              throw new Error(
                `Failed to verify upload for ${file.name}.`
              );
            }

            uploadedFileId = uploadedFile.id;

            currentUploadedIds[fileKey] = uploadedFileId;

            setUploadedFileIds({ ...currentUploadedIds });
          }

          fileIds.push(uploadedFileId);
        }
      }

      await submitTask({
        taskId: Number(id),
        submissionNotes: submissionNotes.trim(),
        fileIds: [...new Set(fileIds)],
      });

      toast.success("Your task has been submitted successfully.");

      setSubmissionNotes("");
      setSelectedFiles([]);
      setUploadedFileIds({});

      await fetchTask();
    } catch (error) {
      console.error("Error submitting task:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.message ||
        "Failed to submit your task.";

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdrawTask = async (event) => {
    event.preventDefault();

    if (withdrawing) return;

    if (!withdrawReason.trim()) {
      toast.error("Please provide a reason for withdrawing this task.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to withdraw from this task? The task will return to the available pool, and your account will receive a temporary block according to the withdrawal rules."
    );

    if (!confirmed) return;

    try {
      setWithdrawing(true);

      await withdrawTask(Number(id), withdrawReason.trim());

      toast.success(
        "You have successfully withdrawn from this task."
      );

      setWithdrawReason("");

      await fetchTask();
    } catch (error) {
      console.error("Error withdrawing from task:", error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        error.message ||
        "Failed to withdraw from this task.";

      toast.error(message);
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) {
    return (
      <FreelancerLayout>
        <div className="flex min-h-[500px] flex-col items-center justify-center gap-4">
          <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#55585B] border-t-[#D95B53]" />
          <p className="text-sm text-[#B7B8B8]">
            Loading task details...
          </p>
        </div>
      </FreelancerLayout>
    );
  }

  if (error || !task) {
    return (
      <FreelancerLayout>
        <div className="flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-[#4A4D50] bg-[#3A3D40] px-6 text-center">
          <div className="mb-5 rounded-2xl bg-red-500/10 p-4 text-red-400">
            <AlertCircle size={36} />
          </div>

          <h2 className="text-xl font-bold text-[#F3F1ED]">
            Unable to Load Task
          </h2>

          <p className="mt-2 max-w-md text-sm text-[#B7B8B8]">
            We couldn't find this task or you don't have permission to view it.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={fetchTask}
              className="flex items-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94E47]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

            <Link
              to="/freelancer/tasks"
              className="rounded-xl border border-[#55585B] px-5 py-3 text-sm font-semibold text-[#F3F1ED] transition hover:border-[#D95B53]"
            >
              Back to Tasks
            </Link>
          </div>
        </div>
      </FreelancerLayout>
    );
  }

  const latestRevision = getLatestRevision();

  const deadline =
    task.effectiveDeadline ||
    latestRevision?.newDeadline ||
    task.extensionDeadline ||
    task.publishedDeadline;

  const canSubmit =
    task.isAssignedToMe &&
    (task.status === 2 || task.status === 4);

  const canWithdraw =
    task.isAssignedToMe && task.status === 2;

  return (
    <FreelancerLayout>
      <div className="space-y-7">
        <Link
          to="/freelancer/tasks"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#B7B8B8] transition hover:text-[#D95B53]"
        >
          <ArrowLeft size={18} />
          Back to Available Tasks
        </Link>

        <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex-1">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-2 rounded-lg bg-[#D95B53]/10 px-3 py-1.5 text-xs font-semibold text-[#E77A72]">
                  <BriefcaseBusiness size={14} />
                  Task #{task.id}
                </span>

                <span
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(task.status)}`}
                >
                  {getStatusLabel(task.status)}
                </span>
              </div>

              <h1 className="text-2xl font-bold leading-tight text-[#F3F1ED] sm:text-3xl">
                {task.title}
              </h1>

              <p className="mt-4 max-w-3xl text-sm leading-7 text-[#B7B8B8]">
                {task.description || "No description provided."}
              </p>
            </div>

            <div className="rounded-xl border border-[#55585B] bg-[#303234] p-5 lg:min-w-[210px]">
              <div className="flex items-center gap-2 text-sm text-[#B7B8B8]">
                <Wallet size={17} className="text-[#D95B53]" />
                Task Reward
              </div>

              <p className="mt-2 text-2xl font-bold text-[#F3F1ED]">
                {Number(task.rewardAmount ?? 0).toLocaleString("en-US")}
              </p>

              <span className="text-xs text-[#B7B8B8]">EGP</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            <section className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                  <Code2 size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-[#F3F1ED]">
                    Required Skills
                  </h2>
                  <p className="mt-1 text-xs text-[#B7B8B8]">
                    Skills needed to complete this task
                  </p>
                </div>
              </div>

              {task.requiredSkills?.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {task.requiredSkills.map((skill) => (
                    <span
                      key={skill.skillId}
                      className="flex items-center gap-2 rounded-lg border border-[#55585B] bg-[#303234] px-4 py-2.5 text-sm font-medium text-[#F3F1ED]"
                    >
                      <CheckCircle2 size={15} className="text-[#D95B53]" />
                      {skill.skillName}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#B7B8B8]">
                  No specific skills listed.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                  <Paperclip size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-[#F3F1ED]">
                    Task Attachments
                  </h2>
                  <p className="mt-1 text-xs text-[#B7B8B8]">
                    Files provided with this task
                  </p>
                </div>
              </div>

              {taskFiles.length > 0 ? (
                <div className="space-y-3">
                  {taskFiles.map((file) => (
                    <div
                      key={file.fileId}
                      className="flex flex-col gap-3 rounded-xl border border-[#55585B] bg-[#303234] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="shrink-0 rounded-lg bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                          <FileText size={20} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#F3F1ED]">
                            {file.originalFileName}
                          </p>

                          <p className="mt-1 text-xs text-[#929596]">
                            {formatFileSize(file.sizeInBytes)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDownloadTaskFile(file)}
                        disabled={downloadingFileId !== null}
                        className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#55585B] px-4 py-2.5 text-sm font-semibold text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {downloadingFileId === file.fileId ? (
                          <>
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                            Downloading...
                          </>
                        ) : (
                          <>
                            <Download size={16} />
                            Download
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#55585B] bg-[#303234] px-4 py-8 text-center">
                  <FileText
                    size={28}
                    className="mx-auto mb-3 text-[#777B7D]"
                  />

                  <p className="text-sm font-medium text-[#B7B8B8]">
                    No attachments available for this task.
                  </p>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                  <BriefcaseBusiness size={21} />
                </div>

                <h2 className="font-bold text-[#F3F1ED]">
                  About This Task
                </h2>
              </div>

              <p className="whitespace-pre-line text-sm leading-8 text-[#B7B8B8]">
                {task.description || "No additional information available."}
              </p>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6">
              <h2 className="mb-5 font-bold text-[#F3F1ED]">
                Task Information
              </h2>

              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#D95B53]/10 p-2 text-[#D95B53]">
                    <CalendarDays size={18} />
                  </div>

                  <div>
                    <p className="text-xs text-[#929596]">
                      Effective Deadline
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                      {formatDate(deadline)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#D95B53]/10 p-2 text-[#D95B53]">
                    <Clock size={18} />
                  </div>

                  <div>
                    <p className="text-xs text-[#929596]">
                      Published Deadline
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                      {formatDate(task.publishedDeadline)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#D95B53]/10 p-2 text-[#D95B53]">
                    <BriefcaseBusiness size={18} />
                  </div>

                  <div>
                    <p className="text-xs text-[#929596]">Track ID</p>
                    <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                      {task.trackId}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6">
              <h2 className="mb-4 font-bold text-[#F3F1ED]">
                Your Assignment
              </h2>

              {task.isAssignedToMe ? (
                <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-green-400">
                    <CheckCircle2 size={18} />
                    Assigned to You
                  </div>

                  <p className="mt-2 text-xs leading-6 text-[#B7B8B8]">
                    This task is already assigned to your freelancer account.
                  </p>
                </div>
              ) : task.status === 1 ? (
                <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
                  <p className="text-sm font-semibold text-blue-400">
                    Available Task
                  </p>

                  <p className="mt-2 text-xs leading-6 text-[#B7B8B8]">
                    This task is published and available in your track.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-[#55585B] bg-[#303234] p-4">
                  <p className="text-sm font-semibold text-[#F3F1ED]">
                    Not Available
                  </p>

                  <p className="mt-2 text-xs leading-6 text-[#B7B8B8]">
                    This task is not currently available for assignment.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>

        {canWithdraw && (
          <section className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-red-500/10 p-2.5 text-red-400">
                <AlertTriangle size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#F3F1ED]">
                  Withdraw From This Task
                </h2>
                <p className="mt-1 text-xs text-[#B7B8B8]">
                  If you can no longer complete this task, you can withdraw
                  from the assignment.
                </p>
              </div>
            </div>

            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <p className="text-sm leading-7 text-[#B7B8B8]">
                Withdrawing will return this task to the available pool.
                Your freelancer account will also receive a temporary block
                according to the platform's withdrawal rules.
              </p>
            </div>

            <form onSubmit={handleWithdrawTask} className="space-y-5">
              <div>
                <label
                  htmlFor="withdrawReason"
                  className="mb-2 block text-sm font-semibold text-[#F3F1ED]"
                >
                  Reason for Withdrawal
                </label>

                <textarea
                  id="withdrawReason"
                  value={withdrawReason}
                  onChange={(event) =>
                    setWithdrawReason(event.target.value)
                  }
                  rows={4}
                  maxLength={2000}
                  placeholder="Explain why you need to withdraw from this task..."
                  disabled={withdrawing}
                  className="w-full resize-y rounded-xl border border-[#55585B] bg-[#303234] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#777B7D] focus:border-red-400 disabled:opacity-50"
                />

                <p className="mt-2 text-right text-xs text-[#929596]">
                  {withdrawReason.length}/2000
                </p>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#4A4D50] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-6 text-[#929596]">
                  This action cannot be undone.
                </p>

                <button
                  type="submit"
                  disabled={withdrawing || !withdrawReason.trim()}
                  className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {withdrawing ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Withdrawing...
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={17} />
                      Withdraw Task
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {task.status === 4 && (
          <section className="rounded-2xl border border-orange-500/20 bg-orange-500/5 p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-orange-500/10 p-2.5 text-orange-400">
                <MessageSquareText size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#F3F1ED]">
                  Revision Instructions
                </h2>
                <p className="mt-1 text-xs text-[#B7B8B8]">
                  Review the feedback from the Admin before resubmitting your work.
                </p>
              </div>
            </div>

            {latestRevision ? (
              <div className="space-y-5">
                <div className="rounded-xl border border-[#55585B] bg-[#303234] p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-[#F3F1ED]">
                      Admin Feedback
                    </h3>

                    <span className="rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-400">
                      {getRevisionStatusLabel(latestRevision.status)}
                    </span>
                  </div>

                  <p className="whitespace-pre-line text-sm leading-7 text-[#B7B8B8]">
                    {latestRevision.revisionNotes ||
                      "No revision instructions provided."}
                  </p>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-orange-500/20 bg-orange-500/5 p-4">
                  <CalendarDays
                    size={19}
                    className="mt-0.5 shrink-0 text-orange-400"
                  />

                  <div>
                    <p className="text-xs text-[#929596]">
                      New Revision Deadline
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#F3F1ED]">
                      {formatDate(latestRevision.newDeadline)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#55585B] bg-[#303234] p-4">
                <p className="text-sm text-[#B7B8B8]">
                  Revision details are currently unavailable.
                </p>
              </div>
            )}
          </section>
        )}

        {canSubmit && (
          <section className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#D95B53]/10 p-2.5 text-[#D95B53]">
                <Send size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#F3F1ED]">
                  {task.status === 4
                    ? "Submit Revised Work"
                    : "Submit Your Work"}
                </h2>
                <p className="mt-1 text-xs text-[#B7B8B8]">
                  Add your delivery notes and attach your completed work.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitTask} className="space-y-6">
              <div>
                <label
                  htmlFor="submissionNotes"
                  className="mb-2 block text-sm font-semibold text-[#F3F1ED]"
                >
                  Submission Notes
                </label>

                <textarea
                  id="submissionNotes"
                  value={submissionNotes}
                  onChange={(event) =>
                    setSubmissionNotes(event.target.value)
                  }
                  rows={5}
                  placeholder="Describe the work you completed or add any important delivery notes..."
                  className="w-full resize-y rounded-xl border border-[#55585B] bg-[#303234] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#777B7D] focus:border-[#D95B53]"
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-[#F3F1ED]">
                  Attach Your Work
                </label>

                <label
                  htmlFor="submissionFiles"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#686C6F] bg-[#303234] px-5 py-8 text-center transition hover:border-[#D95B53] hover:bg-[#353739]"
                >
                  <div className="mb-3 rounded-xl bg-[#D95B53]/10 p-3 text-[#D95B53]">
                    <Paperclip size={24} />
                  </div>

                  <span className="text-sm font-semibold text-[#F3F1ED]">
                    Choose files to upload
                  </span>

                  <span className="mt-2 text-xs text-[#929596]">
                    Select one or multiple files from your device
                  </span>

                  <input
                    id="submissionFiles"
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    disabled={submitting}
                    className="hidden"
                  />
                </label>

                {selectedFiles.length > 0 && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#F3F1ED]">
                        Selected Files ({selectedFiles.length})
                      </p>

                      <button
                        type="button"
                        onClick={() => setSelectedFiles([])}
                        disabled={submitting}
                        className="text-xs font-medium text-[#E77A72] transition hover:text-[#D95B53] disabled:opacity-50"
                      >
                        Remove All
                      </button>
                    </div>

                    {selectedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${file.lastModified}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#55585B] bg-[#303234] p-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="shrink-0 rounded-lg bg-[#D95B53]/10 p-2 text-[#D95B53]">
                            <FileText size={19} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#F3F1ED]">
                              {file.name}
                            </p>

                            <p className="mt-1 text-xs text-[#929596]">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          disabled={submitting}
                          aria-label={`Remove ${file.name}`}
                          className="shrink-0 rounded-lg p-2 text-[#929596] transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-[#4A4D50] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-6 text-[#929596]">
                  You can submit notes, files, or both. Make sure your work is
                  ready before submitting.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#C94E47] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Uploading & Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      {task.status === 4 ? "Submit Revision" : "Submit Task"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {(task.status === 3 || task.status === 5) && (
          <section className="rounded-2xl border border-green-500/20 bg-green-500/5 p-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={24} className="text-green-400" />

              <div>
                <h2 className="font-bold text-[#F3F1ED]">
                  {task.status === 5
                    ? "Task Completed"
                    : "Work Submitted"}
                </h2>

                <p className="mt-1 text-sm text-[#B7B8B8]">
                  {task.status === 5
                    ? "This task has been completed successfully."
                    : "Your submission has been sent and is awaiting review."}
                </p>
              </div>
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#4A4D50] pt-6">
          <p className="text-xs text-[#929596]">
            Task ID: {task.id}
          </p>

          <Link
            to="/freelancer/tasks"
            className="flex items-center gap-2 rounded-xl border border-[#55585B] px-5 py-3 text-sm font-semibold text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53]"
          >
            <ArrowLeft size={17} />
            Back to Tasks
          </Link>
        </div>
      </div>
    </FreelancerLayout>
  );
}

export default TaskDetailsPage;