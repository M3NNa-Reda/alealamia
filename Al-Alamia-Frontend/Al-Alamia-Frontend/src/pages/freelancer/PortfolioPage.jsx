import { useEffect, useRef, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderOpen,
  Plus,
  RefreshCw,
  Trash2,
  Pencil,
  Globe,
  Image,
  X,
  Upload,
  FileImage,
} from "lucide-react";
import { toast } from "react-toastify";

import FreelancerLayout from "../../layouts/FreelancerLayout";
import {
  getPortfolioItems,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  uploadFile,
  attachPortfolioFiles,
  deletePortfolioFile,
  publishPortfolioItem,
  unpublishPortfolioItem,
} from "../../services/portfolioService";

function PortfolioPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [deletingFileId, setDeletingFileId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const fileInputRefs = useRef({});

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    projectUrl: "",
  });

  const fetchProjects = async () => {
    try {
      setLoading(true);

      const data = await getPortfolioItems();

      setProjects(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching portfolio:", error);
      toast.error("Failed to load your portfolio.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getErrorMessage = (error, fallback) => {
    const data = error.response?.data;

    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return data.errors[0];
    }

    if (typeof data?.message === "string") {
      return data.message;
    }

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    return fallback;
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      projectUrl: "",
    });

    setEditingProject(null);
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (project) => {
    setEditingProject(project);

    setFormData({
      title: project.title || "",
      description: project.description || "",
      projectUrl: project.projectUrl || "",
    });

    setShowForm(true);
  };

  const handleCloseForm = () => {
    if (saving) return;

    setShowForm(false);
    resetForm();
  };

  const handleSubmitProject = async (event) => {
    event.preventDefault();

    const title = formData.title.trim();
    const description = formData.description.trim();
    const projectUrl = formData.projectUrl.trim();

    if (!title) {
      toast.error("Project title is required.");
      return;
    }

    if (title.length > 200) {
      toast.error("Project title cannot exceed 200 characters.");
      return;
    }

    if (!description) {
      toast.error("Project description is required.");
      return;
    }

    if (description.length > 2000) {
      toast.error("Project description cannot exceed 2000 characters.");
      return;
    }

    if (projectUrl.length > 500) {
      toast.error("Project URL cannot exceed 500 characters.");
      return;
    }

    const projectData = {
      title,
      description,
      projectUrl: projectUrl || null,
    };

    try {
      setSaving(true);

      if (editingProject) {
        await updatePortfolioItem(editingProject.id, projectData);
        toast.success("Project updated successfully.");
      } else {
        await createPortfolioItem(projectData);
        toast.success("Project created successfully.");
      }

      setShowForm(false);
      resetForm();

      await fetchProjects();
    } catch (error) {
      console.error("Error saving project:", error);

      toast.error(
        getErrorMessage(
          error,
          editingProject
            ? "Failed to update project."
            : "Failed to create project."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(project.id);

      await deletePortfolioItem(project.id);

      setProjects((prev) =>
        prev.filter((item) => item.id !== project.id)
      );

      toast.success("Project deleted successfully.");
    } catch (error) {
      console.error("Error deleting project:", error);

      toast.error(
        getErrorMessage(error, "Failed to delete project.")
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handlePublishToggle = async (project) => {
    try {
      setUpdatingId(project.id);

      if (project.isPublished) {
        await unpublishPortfolioItem(project.id);
      } else {
        await publishPortfolioItem(project.id);
      }

      setProjects((prev) =>
        prev.map((item) =>
          item.id === project.id
            ? { ...item, isPublished: !item.isPublished }
            : item
        )
      );

      toast.success(
        project.isPublished
          ? "Project unpublished successfully."
          : "Project published successfully."
      );
    } catch (error) {
      console.error("Error updating project status:", error);

      toast.error(
        getErrorMessage(error, "Failed to update project status.")
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUploadImages = async (project, event) => {
    const selectedFiles = Array.from(event.target.files || []);

    event.target.value = "";

    if (selectedFiles.length === 0) return;

    const currentFiles = project.files || [];
    const remainingSlots = 3 - currentFiles.length;

    if (remainingSlots <= 0) {
      toast.error("This project already has the maximum of 3 images.");
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      toast.error(`You can upload only ${remainingSlots} more image(s).`);
      return;
    }

    const invalidType = selectedFiles.find(
      (file) => !file.type.startsWith("image/")
    );

    if (invalidType) {
      toast.error("Only image files are allowed.");
      return;
    }

    const oversizedFile = selectedFiles.find(
      (file) => file.size > 10 * 1024 * 1024
    );

    if (oversizedFile) {
      toast.error("Each image must be 10 MB or smaller.");
      return;
    }

    try {
      setUploadingId(project.id);

      const uploadedFileIds = [];

      for (const file of selectedFiles) {
        const uploadedFile = await uploadFile(file);
        const fileId = uploadedFile?.id ?? uploadedFile?.fileId;

        if (!fileId) {
          throw new Error("The uploaded file ID was not returned.");
        }

        uploadedFileIds.push(fileId);
      }

      await attachPortfolioFiles(project.id, uploadedFileIds);

      toast.success("Project images uploaded successfully.");

      await fetchProjects();
    } catch (error) {
      console.error("Error uploading portfolio images:", error);

      toast.error(
        getErrorMessage(error, "Failed to upload project images.")
      );
    } finally {
      setUploadingId(null);
    }
  };

  const handleDeleteImage = async (project, file) => {
    const fileId = file.fileId;

    if (!fileId) {
      toast.error("Image ID is not available.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to remove this image from the project?"
    );

    if (!confirmed) return;

    try {
      setDeletingFileId(fileId);

      await deletePortfolioFile(project.id, fileId);

      toast.success("Project image removed successfully.");

      await fetchProjects();
    } catch (error) {
      console.error("Error deleting portfolio image:", error);

      toast.error(
        getErrorMessage(error, "Failed to remove project image.")
      );
    } finally {
      setDeletingFileId(null);
    }
  };

  const totalProjects = projects.length;

  const publishedProjects = projects.filter(
    (project) => project.isPublished
  ).length;

  const draftProjects = totalProjects - publishedProjects;

  return (
    <FreelancerLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#D95B53]">
              <BriefcaseBusiness size={17} />
              <span>Freelancer Workspace</span>
            </div>

            <h1 className="text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
              My Portfolio
            </h1>

            <p className="mt-2 text-sm text-[#B7B8B8]">
              Showcase your projects and highlight your professional experience.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchProjects}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#55585B] bg-[#3A3D40] px-4 py-2.5 text-sm font-medium text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openCreateForm}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C94E47]"
            >
              <Plus size={17} />
              Add Project
            </button>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
            <div className="my-auto w-full max-w-xl rounded-2xl border border-[#4A4D50] bg-[#303234] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#4A4D50] p-5 sm:p-6">
                <div>
                  <h2 className="text-xl font-bold text-[#F3F1ED]">
                    {editingProject ? "Edit Project" : "Add New Project"}
                  </h2>

                  <p className="mt-1 text-sm text-[#B7B8B8]">
                    {editingProject
                      ? "Update your project information."
                      : "Add a project to showcase your work."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={saving}
                  className="rounded-lg p-2 text-[#B7B8B8] transition hover:bg-[#3A3D40] hover:text-white disabled:opacity-50"
                >
                  <X size={20} />
                </button>
              </div>

              <form
                onSubmit={handleSubmitProject}
                className="space-y-5 p-5 sm:p-6"
              >
                <div>
                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-medium text-[#F3F1ED]"
                  >
                    Project Title <span className="text-[#D95B53]">*</span>
                  </label>

                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleFormChange}
                    placeholder="e.g. E-commerce Website"
                    maxLength={200}
                    required
                    className="w-full rounded-xl border border-[#55585B] bg-[#3A3D40] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#929596] focus:border-[#D95B53]"
                  />

                  <p className="mt-1 text-right text-xs text-[#929596]">
                    {formData.title.length}/200
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-medium text-[#F3F1ED]"
                  >
                    Description <span className="text-[#D95B53]">*</span>
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleFormChange}
                    placeholder="Describe your project, its features, and the technologies used..."
                    rows={5}
                    maxLength={2000}
                    required
                    className="w-full resize-y rounded-xl border border-[#55585B] bg-[#3A3D40] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#929596] focus:border-[#D95B53]"
                  />

                  <p className="mt-1 text-right text-xs text-[#929596]">
                    {formData.description.length}/2000
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="projectUrl"
                    className="mb-2 block text-sm font-medium text-[#F3F1ED]"
                  >
                    Project URL
                  </label>

                  <input
                    id="projectUrl"
                    name="projectUrl"
                    type="url"
                    value={formData.projectUrl}
                    onChange={handleFormChange}
                    placeholder="https://example.com"
                    maxLength={500}
                    className="w-full rounded-xl border border-[#55585B] bg-[#3A3D40] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#929596] focus:border-[#D95B53]"
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-[#4A4D50] pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={handleCloseForm}
                    disabled={saving}
                    className="rounded-xl border border-[#55585B] px-5 py-3 text-sm font-semibold text-[#F3F1ED] transition hover:bg-[#3A3D40] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C94E47] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        {editingProject ? "Saving..." : "Creating..."}
                      </>
                    ) : (
                      <>
                        {editingProject ? (
                          <Pencil size={17} />
                        ) : (
                          <Plus size={17} />
                        )}

                        {editingProject ? "Save Changes" : "Create Project"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">Total Projects</p>
                <h2 className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                  {totalProjects}
                </h2>
              </div>

              <div className="rounded-xl bg-[#D95B53]/15 p-3 text-[#D95B53]">
                <FolderOpen size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">Published</p>
                <h2 className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                  {publishedProjects}
                </h2>
              </div>

              <div className="rounded-xl bg-green-500/10 p-3 text-green-400">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#4A4D50] bg-[#3A3D40] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#B7B8B8]">Drafts</p>
                <h2 className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                  {draftProjects}
                </h2>
              </div>

              <div className="rounded-xl bg-yellow-500/10 p-3 text-yellow-400">
                <Clock size={24} />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#55585B] border-t-[#D95B53]" />

            <p className="text-sm text-[#B7B8B8]">
              Loading your portfolio...
            </p>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#55585B] bg-[#3A3D40]/60 px-6 py-12 text-center">
            <div className="mb-5 rounded-2xl bg-[#D95B53]/10 p-5 text-[#D95B53]">
              <FolderOpen size={38} />
            </div>

            <h2 className="text-xl font-semibold text-[#F3F1ED]">
              Your Portfolio Is Empty
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-[#B7B8B8]">
              Start building your portfolio by adding projects that showcase
              your skills and experience.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {projects.map((project) => {
              const isPublished = project.isPublished;
              const files = project.files || [];
              const remainingSlots = 3 - files.length;

              return (
                <div
                  key={project.id}
                  className="overflow-hidden rounded-2xl border border-[#4A4D50] bg-[#3A3D40] transition hover:border-[#D95B53]/50"
                >
                  <div className="border-b border-[#4A4D50] bg-[#303234] p-4">
                    {files.length > 0 ? (
                      <div className="space-y-3">
                        {files.map((file) => (
                          <div
                            key={file.fileId}
                            className="flex items-center justify-between gap-3 rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-3"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="rounded-lg bg-[#D95B53]/10 p-2 text-[#D95B53]">
                                <FileImage size={21} />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-[#F3F1ED]">
                                  {file.fileName || file.name || `Image ${file.fileId}`}
                                </p>

                                <p className="text-xs text-[#929596]">
                                  {file.contentType || file.mimeType || "Image file"}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteImage(project, file)}
                              disabled={deletingFileId === file.fileId || uploadingId === project.id}
                              title="Remove image"
                              className="shrink-0 rounded-lg border border-red-500/20 p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                            >
                              {deletingFileId === file.fileId ? (
                                <RefreshCw size={16} className="animate-spin" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 py-6 text-[#929596]">
                        <Image size={38} strokeWidth={1.5} />

                        <span className="text-xs">
                          No project images yet
                        </span>
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="text-xs text-[#929596]">
                        {files.length} / 3 images
                      </span>

                      <input
                        ref={(element) => {
                          fileInputRefs.current[project.id] = element;
                        }}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(event) =>
                          handleUploadImages(project, event)
                        }
                      />

                      <button
                        type="button"
                        onClick={() =>
                          fileInputRefs.current[project.id]?.click()
                        }
                        disabled={
                          remainingSlots <= 0 ||
                          uploadingId === project.id ||
                          deletingFileId !== null
                        }
                        className="flex items-center gap-2 rounded-lg border border-[#55585B] px-3 py-2 text-xs font-semibold text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {uploadingId === project.id ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <Upload size={15} />
                        )}

                        {uploadingId === project.id
                          ? "Uploading..."
                          : "Add Images"}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-5 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="rounded-lg bg-[#303234] px-3 py-2 text-xs font-semibold text-[#B7B8B8]">
                        Project #{project.id}
                      </span>

                      <span
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
                          isPublished
                            ? "border-green-500/20 bg-green-500/10 text-green-400"
                            : "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
                        }`}
                      >
                        {isPublished ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <Clock size={15} />
                        )}

                        {isPublished ? "Published" : "Draft"}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-[#F3F1ED] sm:text-xl">
                        {project.title}
                      </h2>

                      <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#B7B8B8]">
                        {project.description ||
                          "No project description available."}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 border-y border-[#4A4D50] py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2 text-xs text-[#929596]">
                        <CalendarDays size={16} />
                        Created {formatDate(project.createdAt)}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#929596]">
                        <Image size={16} />
                        {files.length} / 3 images
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {project.projectUrl && (
                        <a
                          href={project.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#55585B] px-3 py-2.5 text-sm font-semibold text-[#F3F1ED] transition hover:border-[#D95B53] hover:text-[#D95B53]"
                        >
                          <ExternalLink size={16} />
                          Visit Project
                        </a>
                      )}

                      <button
                        onClick={() => handlePublishToggle(project)}
                        disabled={updatingId === project.id}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C94E47] disabled:opacity-50"
                      >
                        <Globe size={16} />

                        {updatingId === project.id
                          ? "Updating..."
                          : isPublished
                            ? "Unpublish"
                            : "Publish"}
                      </button>

                      <button
                        onClick={() => openEditForm(project)}
                        title="Edit project"
                        className="rounded-xl border border-[#55585B] p-2.5 text-[#B7B8B8] transition hover:border-[#D95B53] hover:text-[#D95B53]"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(project)}
                        disabled={deletingId === project.id}
                        title="Delete project"
                        className="rounded-xl border border-red-500/20 p-2.5 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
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

export default PortfolioPage;
