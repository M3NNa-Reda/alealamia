import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { getAdminProjects } from "../../../services/adminProjectServices";
import {
  createAdminTask,
  getAdminTracks,
  getAdminSkillsByTrack,
} from "../../../services/adminTaskServices";

function CreateTaskPage() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [skills, setSkills] = useState([]);

  const [formData, setFormData] = useState({
    projectId: "",
    trackId: "",
    title: "",
    description: "",
    rewardAmount: "",
    publishedDeadline: "",
    requiredSkillIds: [],
  });

  const [loadingData, setLoadingData] = useState(true);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoadingData(true);
        setError("");

        const [projectsData, tracksData] = await Promise.all([
          getAdminProjects(),
          getAdminTracks(),
        ]);

        const availableProjects = Array.isArray(projectsData)
          ? projectsData.filter(
              (project) => project.status === 2 || project.status === 3
            )
          : [];

        setProjects(availableProjects);
        setTracks(
          Array.isArray(tracksData)
            ? tracksData.filter((track) => track.isActive)
            : []
        );
      } catch (err) {
        const message =
          err.response?.data?.message ||
          "Failed to load the required data.";

        setError(message);
        toast.error(message);
      } finally {
        setLoadingData(false);
      }
    };

    fetchInitialData();
  }, []);

  const fetchSkills = async (trackId) => {
    if (!trackId) {
      setSkills([]);
      return;
    }

    try {
      setLoadingSkills(true);
      setSkills([]);

      const data = await getAdminSkillsByTrack(trackId);

      setSkills(
        Array.isArray(data)
          ? data.filter((skill) => skill.isActive)
          : []
      );
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load track skills.";

      toast.error(message);
      setSkills([]);
    } finally {
      setLoadingSkills(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleTrackChange = async (event) => {
    const trackId = event.target.value;

    setFormData((previous) => ({
      ...previous,
      trackId,
      requiredSkillIds: [],
    }));

    await fetchSkills(trackId);
  };

  const handleSkillToggle = (skillId) => {
    setFormData((previous) => {
      const isSelected = previous.requiredSkillIds.includes(skillId);

      return {
        ...previous,
        requiredSkillIds: isSelected
          ? previous.requiredSkillIds.filter((id) => id !== skillId)
          : [...previous.requiredSkillIds, skillId],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.projectId || !formData.trackId) {
      toast.error("Please select a project and a track.");
      return;
    }

    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("Please complete the task title and description.");
      return;
    }

    if (!formData.publishedDeadline) {
      toast.error("Please select a deadline.");
      return;
    }

    if (new Date(formData.publishedDeadline) <= new Date()) {
      toast.error("The deadline must be in the future.");
      return;
    }

    if (!formData.rewardAmount || Number(formData.rewardAmount) <= 0) {
      toast.error("Reward amount must be greater than zero.");
      return;
    }

    if (formData.requiredSkillIds.length === 0) {
      toast.error("Please select at least one required skill.");
      return;
    }

    const payload = {
      projectId: Number(formData.projectId),
      trackId: Number(formData.trackId),
      title: formData.title.trim(),
      description: formData.description.trim(),
      rewardAmount: Number(formData.rewardAmount),
      publishedDeadline: new Date(
        formData.publishedDeadline
      ).toISOString(),
      requiredSkillIds: formData.requiredSkillIds,
    };

    try {
      setSubmitting(true);

      const createdTask = await createAdminTask(payload);

      toast.success("Task created successfully.");

      if (createdTask?.id) {
        navigate(`/admin/tasks/${createdTask.id}`);
      } else {
        navigate("/admin/tasks");
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0] ||
        "Failed to create task.";

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#303336] text-[#B7B8B8]">
        Loading form data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#303336] p-6 text-[#F3F1ED]">
        <p className="text-center text-red-400">{error}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-[#D95B53] px-5 py-2.5 font-semibold text-white transition hover:bg-[#c94e47]"
        >
          Try Again
        </button>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#858789] focus:border-[#D95B53]";

  const labelClass =
    "mb-2 block text-sm font-medium text-[#D7D7D5]";

  return (
    <div className="min-h-screen bg-[#303336] p-6 text-[#F3F1ED] md:p-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/admin/tasks"
          className="mb-6 inline-block text-sm text-[#B7B8B8] transition hover:text-[#D95B53]"
        >
          ← Back to Tasks
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm text-[#D95B53]">
            Admin Management
          </p>

          <h1 className="text-3xl font-bold">
            Create New Task
          </h1>

          <p className="mt-2 text-sm text-[#B7B8B8]">
            Create a task and define its project, track, reward, and required skills.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <section className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <h2 className="mb-6 text-lg font-semibold">
              Task Information
            </h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="projectId" className={labelClass}>
                  Project <span className="text-red-400">*</span>
                </label>

                <select
                  id="projectId"
                  name="projectId"
                  value={formData.projectId}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select a project</option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.title} — {project.status === 2 ? "Price Set" : "In Progress"}
                    </option>
                  ))}
                </select>

                {projects.length === 0 && (
                  <p className="mt-2 text-sm text-yellow-400">
                    No projects are currently available for task creation.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="trackId" className={labelClass}>
                  Track <span className="text-red-400">*</span>
                </label>

                <select
                  id="trackId"
                  name="trackId"
                  value={formData.trackId}
                  onChange={handleTrackChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select a track</option>

                  {tracks.map((track) => (
                    <option key={track.id} value={track.id}>
                      {track.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="title" className={labelClass}>
                  Task Title <span className="text-red-400">*</span>
                </label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  maxLength={200}
                  required
                  placeholder="Enter task title"
                  className={inputClass}
                />

                <p className="mt-1 text-right text-xs text-[#858789]">
                  {formData.title.length}/200
                </p>
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Description <span className="text-red-400">*</span>
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  maxLength={4000}
                  required
                  rows={5}
                  placeholder="Describe the task requirements and expected deliverables..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-right text-xs text-[#858789]">
                  {formData.description.length}/4000
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <h2 className="mb-6 text-lg font-semibold">
              Reward & Deadline
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="rewardAmount" className={labelClass}>
                  Reward Amount (EGP) <span className="text-red-400">*</span>
                </label>

                <input
                  id="rewardAmount"
                  name="rewardAmount"
                  type="number"
                  min="0.01"
                  max="1000000000"
                  step="0.01"
                  value={formData.rewardAmount}
                  onChange={handleChange}
                  required
                  placeholder="7500"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="publishedDeadline" className={labelClass}>
                  Published Deadline <span className="text-red-400">*</span>
                </label>

                <input
                  id="publishedDeadline"
                  name="publishedDeadline"
                  type="datetime-local"
                  min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                    .toISOString()
                    .slice(0, 16)}
                  value={formData.publishedDeadline}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold">
                Required Skills
              </h2>

              <p className="mt-1 text-sm text-[#B7B8B8]">
                Select the skills required to complete this task.
              </p>
            </div>

            {!formData.trackId ? (
              <p className="rounded-lg border border-dashed border-[#5A5D60] p-6 text-center text-sm text-[#B7B8B8]">
                Select a track first to view its skills.
              </p>
            ) : loadingSkills ? (
              <p className="p-6 text-center text-sm text-[#B7B8B8]">
                Loading skills...
              </p>
            ) : skills.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#5A5D60] p-6 text-center text-sm text-[#B7B8B8]">
                No active skills found for this track.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {skills.map((skill) => {
                  const selected = formData.requiredSkillIds.includes(
                    skill.id
                  );

                  return (
                    <label
                      key={skill.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                        selected
                          ? "border-[#D95B53] bg-[#D95B53]/10"
                          : "border-[#4A4D50] bg-[#303336] hover:border-[#777A7D]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => handleSkillToggle(skill.id)}
                        className="mt-1 h-4 w-4 accent-[#D95B53]"
                      />

                      <span>
                        <span className="block text-sm font-semibold">
                          {skill.name}
                        </span>

                        <span className="mt-1 block text-xs leading-5 text-[#B7B8B8]">
                          {skill.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            <p className="mt-4 text-sm text-[#B7B8B8]">
              Selected skills: {formData.requiredSkillIds.length}
            </p>
          </section>

          <div className="flex flex-wrap justify-end gap-3">
            <Link
              to="/admin/tasks"
              className="rounded-lg border border-[#4A4D50] px-6 py-3 text-sm font-semibold transition hover:bg-[#414447]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                submitting ||
                loadingSkills ||
                projects.length === 0 ||
                tracks.length === 0
              }
              className="rounded-lg bg-[#D95B53] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#c94e47] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Creating Task..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTaskPage;