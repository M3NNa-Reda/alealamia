import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
  getAdminTaskDetails,
  updateAdminTaskStatus,
  removeAdminTaskFile,
  getEligibleFreelancers,
  checkFreelancerEligibility,
  assignAdminTask,
  getCurrentTaskAssignment,
} from "../../../services/adminTaskServices";

import {
  getPendingSubmissions,
  getAdminSubmissionDetails,
  getSubmissionReviews,
  reviewSubmission,
  getAdminSubmissionFiles,
  downloadAdminSubmissionFile,
} from "../../../services/adminTaskReviewServices";

import { getAdminTaskLedger } from "../../../services/adminFinanceServices";
import AdminTaskManagePanel from "../../../components/admin/AdminTaskManagePanel";

const statusLabels = {
  0: "Draft",
  1: "Published",
  2: "Assigned",
  3: "Submitted",
  4: "Revision Requested",
  5: "Completed",
  6: "Cancelled",
};

const statusStyles = {
  0: "bg-gray-500/15 text-gray-400",
  1: "bg-blue-500/15 text-blue-400",
  2: "bg-cyan-500/15 text-cyan-400",
  3: "bg-purple-500/15 text-purple-400",
  4: "bg-yellow-500/15 text-yellow-400",
  5: "bg-green-500/15 text-green-400",
  6: "bg-red-500/15 text-red-400",
};

const submissionStatusLabels = {
  0: "Submitted",
  1: "Approved",
  2: "Revision Requested",
  3: "Rejected",
};

const submissionStatusStyles = {
  0: "bg-purple-500/15 text-purple-400",
  1: "bg-green-500/15 text-green-400",
  2: "bg-yellow-500/15 text-yellow-400",
  3: "bg-red-500/15 text-red-400",
};

const reviewDecisionLabels = {
  0: "Approved",
  1: "Revision Requested",
  2: "Rejected",
};

const reviewDecisionStyles = {
  0: "bg-green-500/15 text-green-400",
  1: "bg-yellow-500/15 text-yellow-400",
  2: "bg-red-500/15 text-red-400",
};

const allowedTransitions = {
  0: [1, 6],
  1: [6],
  2: [3, 6],
  3: [4, 5],
  4: [3, 6],
  5: [],
  6: [],
};

const reviewDecisions = [
  { value: "0", label: "Approve Submission" },
  { value: "1", label: "Request Revision" },
  { value: "2", label: "Reject Submission" },
];

const getLocalDateTimeValue = (date) => {
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
};

function AdminTaskDetailsPage() {
  const { id } = useParams();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [pendingSubmission, setPendingSubmission] = useState(null);
  const [submissionDetails, setSubmissionDetails] = useState(null);
  const [loadingSubmission, setLoadingSubmission] = useState(false);

  const [submissionFiles, setSubmissionFiles] = useState([]);
  const [loadingSubmissionFiles, setLoadingSubmissionFiles] = useState(false);
  const [submissionFilesError, setSubmissionFilesError] = useState(false);
  const [downloadingFileId, setDownloadingFileId] = useState(null);

  const [reviewHistory, setReviewHistory] = useState([]);
  const [loadingReviewHistory, setLoadingReviewHistory] = useState(false);
  const [reviewHistoryError, setReviewHistoryError] = useState("");

  const [newStatus, setNewStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [updating, setUpdating] = useState(false);
  const [removingFileId, setRemovingFileId] = useState(null);

  const [decision, setDecision] = useState("");
  const [feedback, setFeedback] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [reviewing, setReviewing] = useState(false);

  const [taskLedger, setTaskLedger] = useState([]);
  const [loadingLedger, setLoadingLedger] = useState(false);
  const [ledgerError, setLedgerError] = useState("");

  const [currentAssignment, setCurrentAssignment] = useState(null);
  const [loadingAssignment, setLoadingAssignment] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");

  const [eligibleFreelancers, setEligibleFreelancers] = useState([]);
  const [loadingEligible, setLoadingEligible] = useState(false);
  const [eligibleError, setEligibleError] = useState("");

  const [selectedFreelancerId, setSelectedFreelancerId] = useState("");
  const [eligibility, setEligibility] = useState(null);
  const [checkingEligibility, setCheckingEligibility] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const fetchTaskLedger = async (taskId) => {
    try {
      setLoadingLedger(true);
      setLedgerError("");

      const data = await getAdminTaskLedger(taskId);

      setTaskLedger(Array.isArray(data) ? data : []);
    } catch (err) {
      setTaskLedger([]);
      setLedgerError(
        err.response?.data?.message ||
          "Failed to load task financial transactions."
      );
    } finally {
      setLoadingLedger(false);
    }
  };

  const fetchCurrentAssignment = async (taskId) => {
    try {
      setLoadingAssignment(true);
      setAssignmentError("");

      const data = await getCurrentTaskAssignment(taskId);

      setCurrentAssignment(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setCurrentAssignment(null);
        return;
      }

      setCurrentAssignment(null);
      setAssignmentError(
        err.response?.data?.message ||
          "Failed to load current assignment."
      );
    } finally {
      setLoadingAssignment(false);
    }
  };

  const fetchEligibleFreelancers = async (taskId) => {
    try {
      setLoadingEligible(true);
      setEligibleError("");

      const data = await getEligibleFreelancers(taskId);

      setEligibleFreelancers(Array.isArray(data) ? data : []);
    } catch (err) {
      setEligibleFreelancers([]);
      setEligibleError(
        err.response?.data?.message ||
          "Failed to load eligible freelancers."
      );
    } finally {
      setLoadingEligible(false);
    }
  };

  const fetchSubmissionFiles = async (submissionId) => {
    try {
      setLoadingSubmissionFiles(true);
      setSubmissionFilesError(false);

      const files = await getAdminSubmissionFiles(submissionId);

      setSubmissionFiles(Array.isArray(files) ? files : []);
    } catch (err) {
      setSubmissionFiles([]);
      setSubmissionFilesError(true);

      const message =
        err.response?.data?.message ||
        "Failed to load submission files.";

      toast.error(message);
    } finally {
      setLoadingSubmissionFiles(false);
    }
  };

  const fetchReviewHistory = async (submissionId) => {
    try {
      setLoadingReviewHistory(true);
      setReviewHistoryError("");

      const reviews = await getSubmissionReviews(submissionId);

      setReviewHistory(Array.isArray(reviews) ? reviews : []);
    } catch (err) {
      setReviewHistory([]);
      setReviewHistoryError(
        err.response?.data?.message ||
          "Failed to load review history."
      );
    } finally {
      setLoadingReviewHistory(false);
    }
  };

  const fetchPendingSubmission = async (taskId) => {
    try {
      setLoadingSubmission(true);

      setPendingSubmission(null);
      setSubmissionDetails(null);
      setSubmissionFiles([]);
      setSubmissionFilesError(false);
      setReviewHistory([]);
      setReviewHistoryError("");

      const submissions = await getPendingSubmissions();

      const matchingSubmission = Array.isArray(submissions)
        ? submissions.find(
            (submission) => submission.taskId === Number(taskId)
          )
        : null;

      setPendingSubmission(matchingSubmission || null);

      if (matchingSubmission) {
        const [detailsResult] = await Promise.all([
          getAdminSubmissionDetails(matchingSubmission.id),
          fetchSubmissionFiles(matchingSubmission.id),
          fetchReviewHistory(matchingSubmission.id),
        ]);

        setSubmissionDetails(detailsResult);
      }
    } catch (err) {
      setPendingSubmission(null);
      setSubmissionDetails(null);
      setSubmissionFiles([]);
      setReviewHistory([]);

      const message =
        err.response?.data?.message ||
        "Failed to load pending submission.";

      toast.error(message);
    } finally {
      setLoadingSubmission(false);
    }
  };

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminTaskDetails(id);

      setTask(data);

      await Promise.all([
        fetchPendingSubmission(data.id),
        fetchTaskLedger(data.id),
        fetchCurrentAssignment(data.id),
      ]);

      if (data.status === 1 && data.assignedFreelancerId == null) {
        await fetchEligibleFreelancers(data.id);
      } else {
        setEligibleFreelancers([]);
        setEligibleError("");
        setSelectedFreelancerId("");
        setEligibility(null);
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load task details.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getCurrentAssignmentDate = () => {
    if (!currentAssignment) return null;

    const reassignment = (task?.reassignments || [])
      .filter(
        (item) =>
          item.newFreelancerId === currentAssignment.freelancerProfileId
      )
      .sort(
        (a, b) =>
          new Date(b.reassignedAt).getTime() -
          new Date(a.reassignedAt).getTime()
      )[0];

    return reassignment?.reassignedAt || currentAssignment.assignedAt;
  };

  const formatReward = (amount) => {
    if (amount === null || amount === undefined) {
      return "—";
    }

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount)) {
      return "—";
    }

    return `${parsedAmount.toLocaleString()} EGP`;
  };

  const formatFileSize = (size) => {
    if (size === null || size === undefined) {
      return "Unknown size";
    }

    if (size < 1024) {
      return `${size} Bytes`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(2)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getActualDuration = (taskData) => {
    if (taskData.actualDurationDays != null) {
      const actualDays = Number(taskData.actualDurationDays);

      if (Number.isFinite(actualDays)) {
        return `${actualDays.toLocaleString("en-GB")} days`;
      }
    }

    const history = Array.isArray(taskData.statusHistory)
      ? taskData.statusHistory
      : [];

    const assignedEntry = history
      .filter((item) => item.newStatus === 2 && item.changedAt)
      .sort(
        (a, b) =>
          new Date(a.changedAt).getTime() -
          new Date(b.changedAt).getTime()
      )[0];

    const completedEntry = history
      .filter((item) => item.newStatus === 5 && item.changedAt)
      .sort(
        (a, b) =>
          new Date(a.changedAt).getTime() -
          new Date(b.changedAt).getTime()
      )[0];

    if (!assignedEntry || !completedEntry) {
      return "—";
    }

    const startDate = new Date(assignedEntry.changedAt);
    const endDate = new Date(completedEntry.changedAt);

    const startTime = startDate.getTime();
    const endTime = endDate.getTime();

    if (
      Number.isNaN(startTime) ||
      Number.isNaN(endTime) ||
      endTime <= startTime
    ) {
      return "—";
    }

    const durationInDays =
      (endTime - startTime) / (1000 * 60 * 60 * 24);

    if (durationInDays < 1) {
      return "Less than 1 day";
    }

    return `${durationInDays.toLocaleString("en-GB", {
      maximumFractionDigits: 2,
    })} days`;
  };

  const getStatusLabel = (status) => {
    return statusLabels[status] || "Unknown";
  };

  const getSubmissionStatusLabel = (status) => {
    return submissionStatusLabels[status] || "Unknown";
  };

  const getReviewDecisionLabel = (reviewDecision) => {
    return reviewDecisionLabels[reviewDecision] || "Unknown Decision";
  };

  const getLedgerEntryType = (entryType) => {
    if (entryType === 0 || entryType === "Earning") {
      return {
        label: "Earning",
        style: "bg-green-500/15 text-green-400",
      };
    }

    if (entryType === 1 || entryType === "Deduction") {
      return {
        label: "Deduction",
        style: "bg-red-500/15 text-red-400",
      };
    }

    return {
      label: "Unknown",
      style: "bg-gray-500/15 text-gray-400",
    };
  };

  const availableTransitions =
    task && task.status !== 3
      ? allowedTransitions[task.status] || []
      : [];

  const handleCheckEligibility = async () => {
    if (!selectedFreelancerId) {
      toast.error("Please select a freelancer first.");
      return;
    }

    try {
      setCheckingEligibility(true);
      setEligibility(null);

      const data = await checkFreelancerEligibility(
        id,
        Number(selectedFreelancerId)
      );

      setEligibility(data);

      if (data.isEligible) {
        toast.success("This freelancer is eligible for the task.");
      } else {
        toast.warning("This freelancer is not eligible for the task.");
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to check freelancer eligibility.";

      toast.error(message);
    } finally {
      setCheckingEligibility(false);
    }
  };

  const handleAssignFreelancer = async () => {
    if (!selectedFreelancerId) {
      toast.error("Please select a freelancer.");
      return;
    }

    if (
      !eligibility?.isEligible ||
      eligibility.freelancerProfileId !== Number(selectedFreelancerId)
    ) {
      toast.error("Please check the selected freelancer's eligibility first.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to assign freelancer #${selectedFreelancerId} to this task?`
    );

    if (!confirmed) return;

    try {
      setAssigning(true);

      await assignAdminTask(id, {
        freelancerProfileId: Number(selectedFreelancerId),
      });

      toast.success("Freelancer assigned successfully.");

      setSelectedFreelancerId("");
      setEligibility(null);

      await fetchDetails();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to assign freelancer.";

      toast.error(message);
    } finally {
      setAssigning(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();

    if (newStatus === "") {
      toast.error("Please select a new task status.");
      return;
    }

    const selectedStatus = Number(newStatus);

    if (!availableTransitions.includes(selectedStatus)) {
      toast.error("This status transition is not allowed.");
      return;
    }

    try {
      setUpdating(true);

      await updateAdminTaskStatus(id, {
        newStatus: selectedStatus,
        notes: notes.trim() || null,
      });

      toast.success("Task status updated successfully.");

      setNewStatus("");
      setNotes("");

      await fetchDetails();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to update task status.";

      toast.error(message);
    } finally {
      setUpdating(false);
    }
  };

  const handleReviewSubmission = async (e) => {
    e.preventDefault();

    if (!pendingSubmission) {
      toast.error("No pending submission was found for this task.");
      return;
    }

    if (decision === "") {
      toast.error("Please select a review decision.");
      return;
    }

    const selectedDecision = Number(decision);

    if (![0, 1, 2].includes(selectedDecision)) {
      toast.error("Invalid review decision.");
      return;
    }

    if (selectedDecision !== 0 && !feedback.trim()) {
      toast.error(
        "Feedback is required when requesting a revision or rejecting a submission."
      );
      return;
    }

    if (selectedDecision !== 0 && !newDeadline) {
      toast.error("Please select a new deadline.");
      return;
    }

    if (
      selectedDecision !== 0 &&
      new Date(newDeadline).getTime() <= Date.now()
    ) {
      toast.error("The new deadline must be in the future.");
      return;
    }

    try {
      setReviewing(true);

      await reviewSubmission(pendingSubmission.id, {
        decision: selectedDecision,
        feedback: feedback.trim() || null,
        newDeadline:
          selectedDecision === 0
            ? null
            : new Date(newDeadline).toISOString(),
      });

      toast.success("Submission reviewed successfully.");

      setDecision("");
      setFeedback("");
      setNewDeadline("");

      await fetchDetails();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to review submission.";

      toast.error(message);
    } finally {
      setReviewing(false);
    }
  };

  const handleDownloadSubmissionFile = async (file) => {
    try {
      setDownloadingFileId(file.fileId);

      const blob = await downloadAdminSubmissionFile(
        pendingSubmission.id,
        file.fileId
      );

      const fileUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download =
        file.originalFileName ||
        `submission-file-${file.fileId}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        window.URL.revokeObjectURL(fileUrl);
      }, 1000);

      toast.success("File downloaded successfully.");
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to download submission file.";

      toast.error(message);
    } finally {
      setDownloadingFileId(null);
    }
  };

  const handleRemoveFile = async (fileId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this file from the task?"
    );

    if (!confirmed) return;

    try {
      setRemovingFileId(fileId);

      await removeAdminTaskFile(id, fileId);

      toast.success("File removed successfully.");

      await fetchDetails();
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.title ||
        "Failed to remove file.";

      toast.error(message);
    } finally {
      setRemovingFileId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#303336] text-[#B7B8B8]">
        Loading task details...
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="min-h-screen bg-[#303336] p-8 text-center text-[#F3F1ED]">
        <p className="mb-5 text-red-400">
          {error || "Task not found."}
        </p>

        <button
          type="button"
          onClick={fetchDetails}
          className="rounded-lg bg-[#D95B53] px-5 py-3 font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  const sortedHistory = [...(task.statusHistory || [])].sort(
    (a, b) => new Date(b.changedAt) - new Date(a.changedAt)
  );

  const sortedReviewHistory = [...reviewHistory].sort(
    (a, b) => new Date(b.reviewedAt) - new Date(a.reviewedAt)
  );

  const sortedReassignments = [...(task.reassignments || [])].sort(
    (a, b) =>
      new Date(b.reassignedAt).getTime() -
      new Date(a.reassignedAt).getTime()
  );

  return (
    <div className="min-h-screen bg-[#303336] p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/admin/tasks"
          className="mb-6 inline-flex text-sm text-[#D95B53] hover:underline"
        >
          ← Back to Tasks
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-[#D95B53]">
              Admin Management
            </p>

            <h1 className="text-3xl font-bold">
              Task Details
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Review task information and track its progress.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDetails}
            className="rounded-lg border border-[#4A4D50] px-5 py-3 text-sm font-medium transition hover:bg-[#414447]"
          >
            Refresh
          </button>
        </div>

        <AdminTaskManagePanel key={`${task.id}-${task.status}`} task={task} onChanged={fetchDetails} />

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">
              Task Information
            </h2>

            <span
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                statusStyles[task.status] ||
                "bg-gray-500/15 text-gray-400"
              }`}
            >
              {getStatusLabel(task.status)}
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">Task ID</p>
              <p className="font-medium">{task.id}</p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">Project ID</p>
              <p className="font-medium">{task.projectId}</p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">Track ID</p>
              <p className="font-medium">{task.trackId}</p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Assigned Freelancer ID
              </p>
              <p className="font-medium">
                {task.assignedFreelancerId ?? "Not Assigned"}
              </p>
            </div>

            <div className="sm:col-span-2">
              <p className="mb-2 text-sm text-[#B7B8B8]">Task Title</p>
              <p className="text-lg font-semibold">
                {task.title || "—"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Reward Amount
              </p>
              <p className="text-lg font-semibold">
                {formatReward(task.rewardAmount)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Actual Duration
              </p>
              <p className="font-medium">
                {getActualDuration(task)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Published Deadline
              </p>
              <p className="font-medium">
                {formatDate(task.publishedDeadline)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Extension Deadline
              </p>
              <p className="font-medium">
                {formatDate(task.extensionDeadline)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">
                Effective Deadline
              </p>
              <p className="font-medium">
                {formatDate(task.effectiveDeadline)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">Created At</p>
              <p className="font-medium">
                {formatDate(task.createdAt)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#B7B8B8]">Last Updated</p>
              <p className="font-medium">
                {formatDate(task.updatedAt)}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#4A4D50] pt-6">
            <p className="mb-3 text-sm text-[#B7B8B8]">
              Task Description
            </p>

            <p className="whitespace-pre-wrap leading-7">
              {task.description || "No description provided."}
            </p>
          </div>
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              Freelancer Assignment
            </h2>

            <span className="rounded-full bg-[#D95B53]/15 px-3 py-1 text-xs font-semibold text-[#D95B53]">
              {task.assignedFreelancerId != null
                ? "Assigned"
                : task.status === 1
                  ? "Available for Assignment"
                  : "Not Available"}
            </span>
          </div>

          {loadingAssignment ? (
            <p className="text-sm text-[#B7B8B8]">
              Loading assignment details...
            </p>
          ) : assignmentError ? (
            <p className="text-sm text-red-400">
              {assignmentError}
            </p>
          ) : currentAssignment ? (
            <div className="mb-5 rounded-lg border border-[#4A4D50] bg-[#303336] p-5">
              <h3 className="mb-4 font-semibold">
                Current Assignment
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs text-[#B7B8B8]">
                    Freelancer Profile ID
                  </p>

                  <p className="font-semibold">
                    #{currentAssignment.freelancerProfileId}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs text-[#B7B8B8]">
                    Assignment Status
                  </p>

                  <p className="font-semibold">
                    {getStatusLabel(currentAssignment.status)}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs text-[#B7B8B8]">
                    Assigned At
                  </p>

                  <p className="font-medium">
                    {formatDate(getCurrentAssignmentDate())}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs text-[#B7B8B8]">
                    Published Deadline
                  </p>

                  <p className="font-medium">
                    {formatDate(currentAssignment.publishedDeadline)}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs text-[#B7B8B8]">
                    Extension Deadline
                  </p>

                  <p className="font-medium">
                    {formatDate(currentAssignment.extensionDeadline)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="mb-5 rounded-lg border border-[#4A4D50] bg-[#303336] p-4 text-sm text-[#B7B8B8]">
              No current assignment found.
            </p>
          )}

          {task.status === 1 && task.assignedFreelancerId == null && (
            <div className="space-y-5 border-t border-[#4A4D50] pt-5">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-semibold">
                    Eligible Freelancers
                  </h3>

                  <button
                    type="button"
                    onClick={() => fetchEligibleFreelancers(task.id)}
                    disabled={loadingEligible}
                    className="rounded-lg border border-[#4A4D50] px-3 py-2 text-sm transition hover:bg-[#414447] disabled:opacity-50"
                  >
                    {loadingEligible ? "Loading..." : "Refresh List"}
                  </button>
                </div>

                {loadingEligible ? (
                  <p className="text-sm text-[#B7B8B8]">
                    Loading eligible freelancers...
                  </p>
                ) : eligibleError ? (
                  <div>
                    <p className="mb-3 text-sm text-red-400">
                      {eligibleError}
                    </p>

                    <button
                      type="button"
                      onClick={() => fetchEligibleFreelancers(task.id)}
                      className="rounded-lg border border-[#4A4D50] px-4 py-2 text-sm transition hover:bg-[#414447]"
                    >
                      Try Again
                    </button>
                  </div>
                ) : eligibleFreelancers.length > 0 ? (
                  <>
                    <div className="mb-4 overflow-x-auto rounded-lg border border-[#4A4D50]">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#303336] text-[#B7B8B8]">
                          <tr>
                            <th className="px-4 py-3">Profile ID</th>
                            <th className="px-4 py-3">Track ID</th>
                            <th className="px-4 py-3">
                              Accepted This Month
                            </th>
                            <th className="px-4 py-3">Remaining</th>
                          </tr>
                        </thead>

                        <tbody>
                          {eligibleFreelancers.map((freelancer) => (
                            <tr
                              key={freelancer.freelancerProfileId}
                              className="border-t border-[#4A4D50]"
                            >
                              <td className="px-4 py-3 font-medium">
                                #{freelancer.freelancerProfileId}
                              </td>

                              <td className="px-4 py-3">
                                {freelancer.trackId}
                              </td>

                              <td className="px-4 py-3">
                                {freelancer.acceptedThisMonth}
                              </td>

                              <td className="px-4 py-3 text-green-400">
                                {freelancer.remainingThisMonth}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div>
                      <label
                        htmlFor="assignmentFreelancer"
                        className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                      >
                        Select Freelancer
                      </label>

                      <select
                        id="assignmentFreelancer"
                        value={selectedFreelancerId}
                        onChange={(e) => {
                          setSelectedFreelancerId(e.target.value);
                          setEligibility(null);
                        }}
                        className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                      >
                        <option value="">
                          Select an eligible freelancer
                        </option>

                        {eligibleFreelancers.map((freelancer) => (
                          <option
                            key={freelancer.freelancerProfileId}
                            value={freelancer.freelancerProfileId}
                          >
                            Freelancer #{freelancer.freelancerProfileId}
                            {" — "}
                            {freelancer.acceptedThisMonth} accepted this month
                            {" — "}
                            {freelancer.remainingThisMonth} remaining
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleCheckEligibility}
                      disabled={!selectedFreelancerId || checkingEligibility}
                      className="rounded-lg border border-[#D95B53] px-5 py-3 font-semibold text-[#D95B53] transition hover:bg-[#D95B53]/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {checkingEligibility
                        ? "Checking Eligibility..."
                        : "Check Eligibility"}
                    </button>

                    {eligibility && (
                      <div className="rounded-lg border border-[#4A4D50] bg-[#303336] p-5">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <h3 className="font-semibold">
                            Eligibility Result
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              eligibility.isEligible
                                ? "bg-green-500/15 text-green-400"
                                : "bg-red-500/15 text-red-400"
                            }`}
                          >
                            {eligibility.isEligible
                              ? "Eligible"
                              : "Not Eligible"}
                          </span>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="mb-1 text-xs text-[#B7B8B8]">
                              Freelancer Profile ID
                            </p>

                            <p className="font-medium">
                              #{eligibility.freelancerProfileId}
                            </p>
                          </div>

                          <div>
                            <p className="mb-1 text-xs text-[#B7B8B8]">
                              Accepted This Month
                            </p>

                            <p className="font-medium">
                              {eligibility.acceptedThisMonth}
                              {" / "}
                              {eligibility.monthlyLimit}
                            </p>
                          </div>
                        </div>

                        {eligibility.reasons?.length > 0 && (
                          <div className="mt-4">
                            <p className="mb-2 text-sm font-semibold text-red-400">
                              Reasons
                            </p>

                            <ul className="list-inside list-disc space-y-2 text-sm text-[#B7B8B8]">
                              {eligibility.reasons.map((reason, index) => (
                                <li key={index}>{reason}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {eligibility.missingSkillIds?.length > 0 && (
                          <div className="mt-4">
                            <p className="mb-2 text-sm font-semibold text-yellow-400">
                              Missing Required Skill IDs
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {eligibility.missingSkillIds.map((skillId) => (
                                <span
                                  key={skillId}
                                  className="rounded-lg bg-yellow-500/10 px-3 py-2 text-xs text-yellow-400"
                                >
                                  Skill #{skillId}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {eligibility.isEligible && (
                          <button
                            type="button"
                            onClick={handleAssignFreelancer}
                            disabled={assigning}
                            className="mt-5 rounded-lg bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#c94d46] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {assigning
                              ? "Assigning Freelancer..."
                              : "Confirm Assignment"}
                          </button>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="rounded-lg border border-[#4A4D50] bg-[#303336] p-4 text-sm text-[#B7B8B8]">
                    No eligible freelancers are currently available for this task.
                  </p>
                )}
              </div>
            </div>
          )}

          {task.status !== 1 && task.assignedFreelancerId == null && (
            <p className="rounded-lg border border-[#4A4D50] bg-[#303336] p-4 text-sm text-[#B7B8B8]">
              Direct assignment is only available for published tasks that
              have not been assigned yet.
            </p>
          )}
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              Financial Transactions
            </h2>

            <span className="rounded-full bg-[#D95B53]/15 px-3 py-1 text-xs font-semibold text-[#D95B53]">
              {taskLedger.length}{" "}
              {taskLedger.length === 1 ? "Transaction" : "Transactions"}
            </span>
          </div>

          {loadingLedger ? (
            <p className="text-sm text-[#B7B8B8]">
              Loading financial transactions...
            </p>
          ) : ledgerError ? (
            <p className="text-sm text-red-400">{ledgerError}</p>
          ) : taskLedger.length > 0 ? (
            <div className="space-y-3">
              {taskLedger.map((entry) => {
                const entryType = getLedgerEntryType(entry.entryType);
                const amount = Number(entry.amount);

                return (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-[#4A4D50] bg-[#303336] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${entryType.style}`}
                      >
                        {entryType.label}
                      </span>

                      <span className="text-xs text-[#B7B8B8]">
                        {formatDate(entry.createdAt)}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="mb-1 text-xs text-[#B7B8B8]">
                          Amount
                        </p>

                        <p className="text-lg font-semibold">
                          {Number.isFinite(amount)
                            ? `${amount.toLocaleString()} EGP`
                            : "—"}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-[#B7B8B8]">
                          Freelancer Profile ID
                        </p>

                        <p className="font-medium">
                          {entry.freelancerProfileId ?? "—"}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-[#B7B8B8]">
                          Task ID
                        </p>

                        <p className="font-medium">
                          {entry.taskId ?? "—"}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-xs text-[#B7B8B8]">
                          Transaction ID
                        </p>

                        <p className="font-medium">#{entry.id}</p>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-[#4A4D50] pt-4">
                      <p className="mb-1 text-xs text-[#B7B8B8]">
                        Reason
                      </p>

                      <p className="text-sm leading-6">
                        {entry.reason || "No reason provided."}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-lg border border-[#4A4D50] bg-[#303336] p-4 text-sm text-[#B7B8B8]">
              No financial transactions found for this task.
            </p>
          )}
        </section>

        {task.status === 3 && (
          <section className="mb-6 rounded-xl border border-[#D95B53]/40 bg-[#3A3D40] p-6">
            <h2 className="mb-5 text-xl font-semibold">
              Submission Review
            </h2>

            {loadingSubmission ? (
              <p className="text-sm text-[#B7B8B8]">
                Loading pending submission...
              </p>
            ) : pendingSubmission ? (
              <>
                <div className="mb-6 grid gap-4 rounded-lg border border-[#4A4D50] bg-[#303336] p-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-1 text-xs text-[#B7B8B8]">
                      Submission ID
                    </p>
                    <p className="font-semibold">
                      #{pendingSubmission.id}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-[#B7B8B8]">
                      Submitted At
                    </p>
                    <p className="font-semibold">
                      {formatDate(pendingSubmission.submittedAt)}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-[#B7B8B8]">
                      Submission Status
                    </p>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                        submissionStatusStyles[pendingSubmission.status] ||
                        "bg-gray-500/15 text-gray-400"
                      }`}
                    >
                      {getSubmissionStatusLabel(pendingSubmission.status)}
                    </span>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-[#B7B8B8]">
                      Related Task
                    </p>
                    <p className="font-semibold">
                      #{pendingSubmission.taskId}
                    </p>
                  </div>
                </div>

                <div className="mb-6 rounded-lg border border-[#4A4D50] bg-[#303336] p-4">
                  <h3 className="mb-3 font-semibold">
                    Submission Notes
                  </h3>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-[#B7B8B8]">
                    {submissionDetails?.submissionNotes?.trim() ||
                      "No submission notes provided."}
                  </p>
                </div>

                <div className="mb-6 rounded-lg border border-[#4A4D50] bg-[#303336] p-4">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold">
                      Submission Attachments
                    </h3>

                    <span className="rounded-full bg-[#D95B53]/15 px-3 py-1 text-xs font-semibold text-[#D95B53]">
                      {submissionFiles.length}{" "}
                      {submissionFiles.length === 1 ? "File" : "Files"}
                    </span>
                  </div>

                  {loadingSubmissionFiles ? (
                    <p className="text-sm text-[#B7B8B8]">
                      Loading submission files...
                    </p>
                  ) : submissionFilesError ? (
                    <p className="text-sm text-red-400">
                      Unable to load submission files. Please refresh the
                      page and try again.
                    </p>
                  ) : submissionFiles.length > 0 ? (
                    <div className="space-y-3">
                      {submissionFiles.map((file) => (
                        <div
                          key={file.fileId}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#4A4D50] p-4"
                        >
                          <div className="min-w-0">
                            <p className="break-all font-medium">
                              {file.originalFileName || "Unnamed File"}
                            </p>

                            <p className="mt-1 text-xs text-[#B7B8B8]">
                              {file.contentType || "Unknown type"} ·{" "}
                              {formatFileSize(file.sizeInBytes)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadSubmissionFile(file)
                            }
                            disabled={
                              downloadingFileId === file.fileId
                            }
                            className="shrink-0 rounded-lg bg-[#D95B53] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#c94d46] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {downloadingFileId === file.fileId
                              ? "Downloading..."
                              : "Download"}
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#B7B8B8]">
                      No files were attached to this submission.
                    </p>
                  )}
                </div>

                <div className="mb-6 rounded-lg border border-[#4A4D50] bg-[#303336] p-4">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold">
                      Review History
                    </h3>

                    <span className="rounded-full bg-[#D95B53]/15 px-3 py-1 text-xs font-semibold text-[#D95B53]">
                      {reviewHistory.length}{" "}
                      {reviewHistory.length === 1 ? "Review" : "Reviews"}
                    </span>
                  </div>

                  {loadingReviewHistory ? (
                    <p className="text-sm text-[#B7B8B8]">
                      Loading review history...
                    </p>
                  ) : reviewHistoryError ? (
                    <div>
                      <p className="mb-3 text-sm text-red-400">
                        {reviewHistoryError}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          fetchReviewHistory(pendingSubmission.id)
                        }
                        className="rounded-lg border border-[#4A4D50] px-4 py-2 text-sm font-medium transition hover:bg-[#414447]"
                      >
                        Retry
                      </button>
                    </div>
                  ) : sortedReviewHistory.length > 0 ? (
                    <div className="space-y-3">
                      {sortedReviewHistory.map((review) => (
                        <div
                          key={review.id}
                          className="rounded-lg border border-[#4A4D50] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                reviewDecisionStyles[review.decision] ||
                                "bg-gray-500/15 text-gray-400"
                              }`}
                            >
                              {getReviewDecisionLabel(review.decision)}
                            </span>

                            <span className="text-xs text-[#B7B8B8]">
                              {formatDate(review.reviewedAt)}
                            </span>
                          </div>

                          <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                              <p className="mb-1 text-xs text-[#B7B8B8]">
                                Review ID
                              </p>
                              <p className="text-sm font-medium">
                                #{review.id}
                              </p>
                            </div>

                            <div>
                              <p className="mb-1 text-xs text-[#B7B8B8]">
                                Reviewed By
                              </p>
                              <p className="break-all text-sm font-medium">
                                {review.reviewedByUserId || "—"}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 border-t border-[#4A4D50] pt-4">
                            <p className="mb-2 text-xs text-[#B7B8B8]">
                              Feedback
                            </p>

                            <p className="whitespace-pre-wrap text-sm leading-6 text-[#B7B8B8]">
                              {review.feedback?.trim() ||
                                "No feedback provided."}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-lg border border-[#4A4D50] p-4 text-sm text-[#B7B8B8]">
                      No review history found for this submission.
                    </p>
                  )}
                </div>

                <form
                  onSubmit={handleReviewSubmission}
                  className="space-y-5"
                >
                  <div>
                    <label
                      htmlFor="reviewDecision"
                      className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                    >
                      Review Decision
                    </label>

                    <select
                      id="reviewDecision"
                      value={decision}
                      onChange={(e) => setDecision(e.target.value)}
                      required
                      className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                    >
                      <option value="">Select a decision</option>

                      {reviewDecisions.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="feedback"
                      className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                    >
                      Feedback
                      {decision !== "" && Number(decision) !== 0 && (
                        <span className="ml-2 text-red-400">
                          Required
                        </span>
                      )}
                    </label>

                    <textarea
                      id="feedback"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      maxLength={2000}
                      rows={4}
                      placeholder="Write your feedback for the freelancer..."
                      className="w-full resize-y rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                    />

                    <p className="mt-1 text-right text-xs text-[#B7B8B8]">
                      {feedback.length}/2000
                    </p>
                  </div>

                  {decision !== "" && Number(decision) !== 0 && (
                    <div>
                      <label
                        htmlFor="newDeadline"
                        className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                      >
                        New Deadline
                      </label>

                      <input
                        id="newDeadline"
                        type="datetime-local"
                        value={newDeadline}
                        onChange={(e) => setNewDeadline(e.target.value)}
                        required
                        min={getLocalDateTimeValue(
                          new Date(Date.now() + 60000)
                        )}
                        className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                      />

                      <p className="mt-2 text-xs text-[#B7B8B8]">
                        A new deadline is required for revision requests
                        and rejections.
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={reviewing || decision === ""}
                    className="rounded-lg bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#c94d46] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {reviewing ? "Submitting Review..." : "Submit Review"}
                  </button>
                </form>
              </>
            ) : (
              <p className="rounded-lg border border-[#4A4D50] bg-[#303336] p-4 text-sm text-[#B7B8B8]">
                No pending submission was found for this task.
              </p>
            )}
          </section>
        )}

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Task Management
          </h2>

          {task.status === 3 ? (
            <p className="rounded-lg border border-[#4A4D50] bg-[#303336] p-4 text-sm text-[#B7B8B8]">
              This task has a pending submission. Use the Submission
              Review section above to approve, request a revision, or
              reject the submission.
            </p>
          ) : availableTransitions.length > 0 ? (
            <form onSubmit={handleUpdateStatus} className="space-y-5">
              <div>
                <label
                  htmlFor="newStatus"
                  className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                >
                  New Task Status
                </label>

                <select
                  id="newStatus"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                  required
                >
                  <option value="">Select a status</option>

                  {availableTransitions.map((status) => (
                    <option key={status} value={status}>
                      {getStatusLabel(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="notes"
                  className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                >
                  Notes
                </label>

                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={2000}
                  rows={4}
                  placeholder="Add notes about this status change..."
                  className="w-full resize-y rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-[#F3F1ED] outline-none focus:border-[#D95B53]"
                />

                <p className="mt-1 text-right text-xs text-[#B7B8B8]">
                  {notes.length}/2000
                </p>
              </div>

              <button
                type="submit"
                disabled={updating || newStatus === ""}
                className="rounded-lg bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#c94d46] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updating ? "Updating..." : "Confirm Status Change"}
              </button>
            </form>
          ) : (
            <p className="rounded-lg border border-[#4A4D50] bg-[#303336] p-4 text-sm text-[#B7B8B8]">
              This task has reached a final status. No further status
              changes are available.
            </p>
          )}
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Required Skills
          </h2>

          {task.requiredSkills?.length ? (
            <div className="flex flex-wrap gap-3">
              {task.requiredSkills.map((skill) => (
                <span
                  key={skill.skillId}
                  className="rounded-lg border border-[#D95B53]/30 bg-[#D95B53]/10 px-4 py-2 text-sm font-medium text-[#F3F1ED]"
                >
                  {skill.skillName}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#B7B8B8]">
              No required skills found for this task.
            </p>
          )}
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Attached Files
          </h2>

          {task.files?.length ? (
            <div className="space-y-3">
              {task.files.map((file) => (
                <div
                  key={file.fileId}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#4A4D50] p-4"
                >
                  <div className="min-w-0">
                    <p className="break-all font-medium">
                      {file.originalFileName || "Unnamed File"}
                    </p>

                    <p className="mt-1 text-xs text-[#B7B8B8]">
                      {file.contentType || "Unknown type"} ·{" "}
                      {file.sizeInBytes != null
                        ? `${(file.sizeInBytes / 1024).toFixed(2)} KB`
                        : "Unknown size"}
                    </p>

                    <p className="mt-1 text-xs text-[#B7B8B8]">
                      Added: {formatDate(file.addedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {file.fileUrl && (
                      <a
                        href={file.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-[#D95B53] hover:underline"
                      >
                        View File
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemoveFile(file.fileId)}
                      disabled={removingFileId === file.fileId}
                      className="rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {removingFileId === file.fileId
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#B7B8B8]">
              No files attached to this task.
            </p>
          )}
        </section>

        <section className="mb-6 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              Reassignment History
            </h2>

            <span className="rounded-full bg-[#D95B53]/15 px-3 py-1 text-xs font-semibold text-[#D95B53]">
              {sortedReassignments.length}{" "}
              {sortedReassignments.length === 1
                ? "Reassignment"
                : "Reassignments"}
            </span>
          </div>

          {sortedReassignments.length > 0 ? (
            <div className="space-y-4">
              {sortedReassignments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#4A4D50] bg-[#303336] p-5"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-400">
                      Reassigned
                    </span>

                    <span className="text-xs text-[#B7B8B8]">
                      {formatDate(item.reassignedAt)}
                    </span>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <p className="mb-2 text-xs text-[#B7B8B8]">
                        Previous Freelancer
                      </p>

                      <p className="font-semibold">
                        {item.previousFreelancerId != null
                          ? `#${item.previousFreelancerId}`
                          : "No Previous Freelancer"}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs text-[#B7B8B8]">
                        New Freelancer
                      </p>

                      <p className="font-semibold">
                        {item.newFreelancerId != null
                          ? `#${item.newFreelancerId}`
                          : "Returned to Pool"}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="mb-2 text-xs text-[#B7B8B8]">
                        Reason
                      </p>

                      <p className="whitespace-pre-wrap text-sm leading-6">
                        {item.reason || "No reason provided."}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="mb-2 text-xs text-[#B7B8B8]">
                        Reassigned By
                      </p>

                      <p className="break-all text-sm font-medium">
                        {item.reassignedByUserId || "—"}
                      </p>
                    </div>

                    <div className="sm:col-span-2 border-t border-[#4A4D50] pt-4">
                      <p className="mb-1 text-xs text-[#B7B8B8]">
                        Reassignment ID
                      </p>

                      <p className="text-sm font-medium">
                        #{item.id}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-[#4A4D50] bg-[#303336] p-4 text-sm text-[#B7B8B8]">
              No reassignment history available.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
          <h2 className="mb-6 text-xl font-semibold">
            Status History
          </h2>

          {sortedHistory.length ? (
            <div className="space-y-5">
              {sortedHistory.map((history) => (
                <div
                  key={history.id}
                  className="rounded-lg border border-[#4A4D50] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[history.newStatus] ||
                        "bg-gray-500/15 text-gray-400"
                      }`}
                    >
                      {getStatusLabel(history.newStatus)}
                    </span>

                    <span className="text-xs text-[#B7B8B8]">
                      {formatDate(history.changedAt)}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-1 text-xs text-[#B7B8B8]">
                        Previous Status
                      </p>

                      <p className="text-sm font-medium">
                        {history.oldStatus === null
                          ? "Initial Status"
                          : getStatusLabel(history.oldStatus)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-xs text-[#B7B8B8]">
                        Changed By
                      </p>

                      <p className="break-all text-sm font-medium">
                        {history.changedByUserId || "—"}
                      </p>
                    </div>
                  </div>

                  {history.notes && (
                    <div className="mt-4 border-t border-[#4A4D50] pt-4">
                      <p className="mb-2 text-xs text-[#B7B8B8]">
                        Notes
                      </p>

                      <p className="text-sm leading-6">
                        {history.notes}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#B7B8B8]">
              No status history available.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminTaskDetailsPage;