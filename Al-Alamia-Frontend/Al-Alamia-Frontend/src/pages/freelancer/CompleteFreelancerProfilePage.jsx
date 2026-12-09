import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  BriefcaseBusiness,
  Code2,
  FileText,
  ArrowRight,
  Check,
  LoaderCircle,
  Sparkles,
  GraduationCap,
  Clock,
  XCircle,
} from "lucide-react";

import api from "../../services/api";
import FreelancerLayout from "../../layouts/FreelancerLayout";

function CompleteFreelancerProfilePage() {
  const navigate = useNavigate();

  const [tracks, setTracks] = useState([]);
  const [skills, setSkills] = useState([]);

  const [formData, setFormData] = useState({
    trackId: "",
    title: "",
    about: "",
    skillIds: [],
  });

  const [profileStatus, setProfileStatus] = useState(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [statusError, setStatusError] = useState(false);

  const [isLoadingTracks, setIsLoadingTracks] = useState(false);
  const [isLoadingSkills, setIsLoadingSkills] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchTracks = async () => {
      setIsLoadingTracks(true);

      try {
        const response = await api.get("/Track/active");

        if (isMounted) {
          setTracks(response.data);
        }
      } catch (error) {
        if (isMounted) {
          toast.error(
            error.response?.data?.message ||
              "Unable to load available tracks."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingTracks(false);
        }
      }
    };

    const checkProfileStatus = async () => {
      try {
        const response = await api.get("/FreelancerProfile/status");

        if (!isMounted) return;

        const status = response.data.approvalStatus;

        setProfileStatus(status);

        if (status === 1) {
          navigate("/freelancer/dashboard", { replace: true });
        }
      } catch (error) {
        if (!isMounted) return;

        if (error.response?.status === 404) {
          setProfileStatus(null);
          await fetchTracks();
        } else {
          setStatusError(true);
          toast.error(
            error.response?.data?.message ||
              "Unable to check your profile status."
          );
        }
      } finally {
        if (isMounted) {
          setIsCheckingStatus(false);
        }
      }
    };

    checkProfileStatus();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleTrackChange = async (event) => {
    const trackId = event.target.value;

    setFormData((prev) => ({
      ...prev,
      trackId,
      skillIds: [],
    }));

    setSkills([]);

    if (!trackId) return;

    setIsLoadingSkills(true);

    try {
      const response = await api.get(
        `/Skill/track/${trackId}/active`
      );

      setSkills(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load skills for this track."
      );
    } finally {
      setIsLoadingSkills(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSkillToggle = (skillId) => {
    setFormData((prev) => {
      const isSelected = prev.skillIds.includes(skillId);

      return {
        ...prev,
        skillIds: isSelected
          ? prev.skillIds.filter((id) => id !== skillId)
          : [...prev.skillIds, skillId],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.trackId) {
      toast.error("Please select your professional track.");
      return;
    }

    if (!formData.title.trim()) {
      toast.error("Please enter your professional title.");
      return;
    }

    if (!formData.about.trim()) {
      toast.error("Please write something about yourself.");
      return;
    }

    if (formData.skillIds.length === 0) {
      toast.error("Please select at least one skill.");
      return;
    }

    const payload = {
      trackId: Number(formData.trackId),
      title: formData.title.trim(),
      about: formData.about.trim(),
      skillIds: formData.skillIds,
    };

    setIsSubmitting(true);

    try {
      await api.post("/FreelancerProfile", payload);

      setProfileStatus(0);

      toast.success("Your profile has been submitted successfully.");
    } catch (error) {
      const responseData = error.response?.data;

      const errorMessage = Array.isArray(responseData?.errors)
        ? responseData.errors.join("\n")
        : responseData?.message ||
          "Something went wrong. Please try again.";

      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCheckingStatus) {
    return (
      <FreelancerLayout showSidebar={false}>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="text-center">
            <LoaderCircle
              size={42}
              className="mx-auto mb-4 animate-spin text-[#D95B53]"
            />
            <p className="text-[#B7B8B8]">
              Checking your profile status...
            </p>
          </div>
        </div>
      </FreelancerLayout>
    );
  }

  if (statusError) {
    return (
      <FreelancerLayout showSidebar={false}>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="w-full max-w-xl rounded-3xl border border-[#45494C] bg-[#3A3D40] p-8 text-center">
            <XCircle
              size={42}
              className="mx-auto mb-5 text-[#D95B53]"
            />

            <h1 className="mb-3 text-2xl font-bold text-[#F3F1ED]">
              Unable to Check Profile
            </h1>

            <p className="mb-6 leading-7 text-[#B7B8B8]">
              We couldn't retrieve your profile status. Please try again.
            </p>

            <button
              onClick={() => window.location.reload()}
              className="rounded-xl bg-[#D95B53] px-6 py-3 font-semibold text-white transition hover:bg-[#C94D46]"
            >
              Try Again
            </button>
          </div>
        </div>
      </FreelancerLayout>
    );
  }

  if (profileStatus === 0) {
    return (
      <FreelancerLayout showSidebar={false}>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="w-full max-w-xl rounded-3xl border border-[#45494C] bg-[#3A3D40] p-8 text-center shadow-xl sm:p-12">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#D95B53]/15">
              <Clock size={38} className="text-[#D95B53]" />
            </div>

            <h1 className="mb-3 text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
              Profile Under Review
            </h1>

            <p className="mb-6 leading-7 text-[#B7B8B8]">
              Your professional profile has been submitted successfully.
              Your account is currently waiting for admin approval.
            </p>

            <div className="rounded-2xl border border-[#D95B53]/20 bg-[#D95B53]/10 p-5">
              <p className="font-semibold text-[#F3F1ED]">
                Approval Status: Pending
              </p>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                You will be able to access freelancer opportunities after
                your profile is approved.
              </p>
            </div>

            <p className="mt-6 text-sm text-[#B7B8B8]">
              Thank you for joining Al-Alamia. Please wait while our
              administration reviews your profile.
            </p>
          </div>
        </div>
      </FreelancerLayout>
    );
  }

  if (profileStatus === 2) {
    return (
      <FreelancerLayout showSidebar={false}>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="w-full max-w-xl rounded-3xl border border-[#45494C] bg-[#3A3D40] p-8 text-center shadow-xl sm:p-12">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10">
              <XCircle size={38} className="text-red-400" />
            </div>

            <h1 className="mb-3 text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
              Profile Not Approved
            </h1>

            <p className="leading-7 text-[#B7B8B8]">
              Unfortunately, your freelancer profile was not approved.
              Please contact the administration for more information.
            </p>

            <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/10 p-5">
              <p className="font-semibold text-[#F3F1ED]">
                Approval Status: Rejected
              </p>

              <p className="mt-2 text-sm text-[#B7B8B8]">
                Contact the administration if you need assistance with
                your application.
              </p>
            </div>
          </div>
        </div>
      </FreelancerLayout>
    );
  }

  return (
    <FreelancerLayout showSidebar={false}>
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#D95B53]">
            <Sparkles size={17} />
            <span>Welcome to Al-Alamia</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#F3F1ED] sm:text-4xl">
            Complete Your Profile
          </h1>

          <p className="mt-3 max-w-2xl leading-7 text-[#B7B8B8]">
            Tell us about your professional background, choose your
            specialization, and highlight the skills you can bring to
            upcoming projects.
          </p>
        </div>

        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          {[
            {
              number: "01",
              title: "Your Track",
              description: "Choose your specialization",
              icon: BriefcaseBusiness,
            },
            {
              number: "02",
              title: "Your Skills",
              description: "Highlight your expertise",
              icon: Code2,
            },
            {
              number: "03",
              title: "About You",
              description: "Introduce yourself",
              icon: UserRound,
            },
          ].map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="flex items-center gap-3 rounded-2xl border border-[#45494C] bg-[#3A3D40] p-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D95B53]/15 text-[#D95B53]">
                  <Icon size={21} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#F3F1ED]">
                    {step.number}. {step.title}
                  </p>

                  <p className="mt-1 text-xs text-[#B7B8B8]">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-3xl border border-[#45494C] bg-[#3A3D40] p-5 shadow-xl sm:p-8"
        >
          <section>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D95B53]/15 text-[#D95B53]">
                <GraduationCap size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-[#F3F1ED]">
                  Professional Track
                </h2>

                <p className="text-sm text-[#B7B8B8]">
                  Select the field you want to work in.
                </p>
              </div>
            </div>

            <label className="mb-2 block text-sm font-medium text-[#F3F1ED]">
              Choose your track <span className="text-[#D95B53]">*</span>
            </label>

            <select
              name="trackId"
              value={formData.trackId}
              onChange={handleTrackChange}
              disabled={isLoadingTracks || isSubmitting}
              className="w-full rounded-xl border border-[#55595C] bg-[#303234] px-4 py-3.5 text-[#F3F1ED] outline-none transition focus:border-[#D95B53] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                {isLoadingTracks
                  ? "Loading tracks..."
                  : "Select your professional track"}
              </option>

              {tracks.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.name}
                </option>
              ))}
            </select>

            {formData.trackId && (
              <p className="mt-3 text-sm text-[#B7B8B8]">
                {
                  tracks.find(
                    (track) => track.id === Number(formData.trackId)
                  )?.description
                }
              </p>
            )}
          </section>

          <div className="h-px bg-[#45494C]" />

          <section>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D95B53]/15 text-[#D95B53]">
                <Code2 size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-[#F3F1ED]">
                  Your Skills
                </h2>

                <p className="text-sm text-[#B7B8B8]">
                  Choose at least one skill related to your track.
                </p>
              </div>
            </div>

            {!formData.trackId ? (
              <div className="rounded-2xl border border-dashed border-[#55595C] p-8 text-center">
                <BriefcaseBusiness
                  size={28}
                  className="mx-auto mb-3 text-[#777B7D]"
                />

                <p className="text-sm text-[#B7B8B8]">
                  Select a track first to see its available skills.
                </p>
              </div>
            ) : isLoadingSkills ? (
              <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#45494C] p-8 text-[#B7B8B8]">
                <LoaderCircle className="animate-spin text-[#D95B53]" />
                Loading skills...
              </div>
            ) : skills.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#55595C] p-8 text-center">
                <p className="text-sm text-[#B7B8B8]">
                  No active skills are currently available for this track.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-3">
                  {skills.map((skill) => {
                    const selected = formData.skillIds.includes(skill.id);

                    return (
                      <button
                        key={skill.id}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleSkillToggle(skill.id)}
                        className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                          selected
                            ? "border-[#D95B53] bg-[#D95B53]/15 text-[#F3F1ED]"
                            : "border-[#55595C] bg-[#303234] text-[#B7B8B8] hover:border-[#D95B53] hover:text-[#F3F1ED]"
                        }`}
                      >
                        {selected && (
                          <Check size={16} className="text-[#D95B53]" />
                        )}

                        {skill.name}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 text-sm text-[#B7B8B8]">
                  {formData.skillIds.length} skill
                  {formData.skillIds.length !== 1 ? "s" : ""} selected
                </p>
              </>
            )}
          </section>

          <div className="h-px bg-[#45494C]" />

          <section>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D95B53]/15 text-[#D95B53]">
                <FileText size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-[#F3F1ED]">
                  Professional Introduction
                </h2>

                <p className="text-sm text-[#B7B8B8]">
                  Help the team understand who you are.
                </p>
              </div>
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-[#F3F1ED]">
                Professional Title{" "}
                <span className="text-[#D95B53]">*</span>
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                maxLength={200}
                placeholder="e.g. Frontend Developer"
                disabled={isSubmitting}
                className="w-full rounded-xl border border-[#55595C] bg-[#303234] px-4 py-3.5 text-[#F3F1ED] outline-none transition placeholder:text-[#777B7D] focus:border-[#D95B53] disabled:opacity-60"
              />

              <p className="mt-2 text-right text-xs text-[#777B7D]">
                {formData.title.length}/200
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#F3F1ED]">
                About You <span className="text-[#D95B53]">*</span>
              </label>

              <textarea
                name="about"
                value={formData.about}
                onChange={handleChange}
                maxLength={2000}
                rows={6}
                placeholder="Write a short introduction about your experience, interests, and professional goals..."
                disabled={isSubmitting}
                className="w-full resize-y rounded-xl border border-[#55595C] bg-[#303234] px-4 py-3.5 leading-7 text-[#F3F1ED] outline-none transition placeholder:text-[#777B7D] focus:border-[#D95B53] disabled:opacity-60"
              />

              <p className="mt-2 text-right text-xs text-[#777B7D]">
                {formData.about.length}/2000
              </p>
            </div>
          </section>

          <div className="rounded-2xl border border-[#D95B53]/20 bg-[#D95B53]/10 p-4">
            <div className="flex items-start gap-3">
              <Sparkles
                size={19}
                className="mt-0.5 shrink-0 text-[#D95B53]"
              />

              <p className="text-sm leading-6 text-[#D8D0CC]">
                After submitting your profile, it will be sent to the
                administration for review. You will be able to access
                freelancer opportunities after approval.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={
              isSubmitting ||
              isLoadingTracks ||
              isLoadingSkills ||
              !tracks.length
            }
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#D95B53] px-6 py-4 font-semibold text-white transition hover:bg-[#C94D46] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={20} className="animate-spin" />
                Submitting Profile...
              </>
            ) : (
              <>
                Submit Profile
                <ArrowRight size={19} />
              </>
            )}
          </button>
        </form>
      </div>
    </FreelancerLayout>
  );
}

export default CompleteFreelancerProfilePage;