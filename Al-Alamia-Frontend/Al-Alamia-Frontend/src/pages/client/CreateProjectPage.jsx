import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  Plus,
  RefreshCw,
  BriefcaseBusiness,
} from "lucide-react";

import ClientLayout from "../../layouts/ClientLayout";
import {
  createProject,
  getAvailableServices,
} from "../../services/projectServices";
import { getSolutionBySlug } from "../../services/solutionServices";
import { clearOrder } from "../../utils/pendingOrder";
import { formatMoney } from "../../data/solutionCategories";

function CreateProjectPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const solutionSlug = searchParams.get("solution");
  const wantsChanges = searchParams.get("customize") === "1";
  const [solution, setSolution] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    currency: "EGP",
    hasCustomization: false,
  });

  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [servicesError, setServicesError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchServices = async () => {
    try {
      setLoadingServices(true);
      setServicesError("");

      const data = await getAvailableServices();

      if (!Array.isArray(data)) {
        throw new Error("Invalid services response.");
      }

      setServices(data.filter((service) => service.isActive));
    } catch (error) {
      setServicesError(
        error.response?.data?.message ||
          "Unable to load available services."
      );
    } finally {
      setLoadingServices(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Arriving from a solution page: pre-fill the title, description and service.
  useEffect(() => {
    if (!solutionSlug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(solutionSlug)) return;

    let active = true;

    getSolutionBySlug(solutionSlug)
      .then((found) => {
        if (!active) return;
        setSolution(found);
        setFormData((previous) => ({
          ...previous,
          title: previous.title || found.name,
          description:
            previous.description || `I would like to order: ${found.name}.`,
          hasCustomization: wantsChanges || previous.hasCustomization,
        }));
        if (found.serviceId) {
          setSelectedServices((previous) =>
            previous.length > 0
              ? previous
              : [{ serviceId: found.serviceId, customizationDetails: "" }]
          );
        }
      })
      .catch(() => {
        toast.info("That solution is no longer available. You can describe your project instead.");
      });

    return () => {
      active = false;
    };
  }, [solutionSlug, wantsChanges]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleServiceToggle = (serviceId) => {
    setSelectedServices((previous) => {
      const exists = previous.some(
        (service) => service.serviceId === serviceId
      );

      if (exists) {
        return previous.filter(
          (service) => service.serviceId !== serviceId
        );
      }

      return [
        ...previous,
        {
          serviceId,
          customizationDetails: "",
        },
      ];
    });
  };

  const handleCustomizationChange = (serviceId, value) => {
    setSelectedServices((previous) =>
      previous.map((service) =>
        service.serviceId === serviceId
          ? { ...service, customizationDetails: value }
          : service
      )
    );
  };

  const isServiceSelected = (serviceId) =>
    selectedServices.some(
      (service) => service.serviceId === serviceId
    );

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Please enter a project title.");
      return;
    }

    if (!formData.description.trim()) {
      toast.error("Please enter a project description.");
      return;
    }

    if (selectedServices.length === 0) {
      toast.error("Please select at least one service.");
      return;
    }

    const projectData = {
      title: formData.title.trim(),
      description: (
        formData.description.trim() +
        (solution && solution.price > 0
          ? `\n\nPrice shown for ${solution.name}: ${formatMoney(solution.price)}${
              formData.hasCustomization && solution.customizationPrice != null
                ? ` + ${formatMoney(solution.customizationPrice)} for changes`
                : ""
            }.`
          : "")
      ).slice(0, 4000),
      hasCustomization: formData.hasCustomization,
      currency: formData.currency,
      services: selectedServices.map((service) => ({
        serviceId: service.serviceId,
        customizationDetails: formData.hasCustomization
          ? service.customizationDetails.trim() || null
          : null,
      })),
    };

    try {
      setSubmitting(true);

      await createProject(projectData);
      clearOrder();

      toast.success("Your project has been submitted successfully.");

      navigate("/client/projects");
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        "Unable to create your project. Please try again.";

      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ClientLayout>
      <div className="mx-auto max-w-4xl space-y-8">
        <div>
          <Link
            to="/client/projects"
            className="mb-5 inline-flex items-center gap-2 text-sm text-[#B7B8B8] transition hover:text-[#F08077]"
          >
            <ArrowLeft size={17} />
            Back to My Projects
          </Link>

          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-[#D95B53]">
            CLIENT WORKSPACE
          </p>

          <h1 className="text-3xl font-bold text-[#F3F1ED]">
            Create New Project
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#B7B8B8]">
            Tell us about your project and choose the services you need.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          <section className="space-y-6 rounded-2xl border border-white/10 bg-[#3A3D40] p-6 sm:p-8">
            <div>
              <h2 className="text-lg font-bold text-[#F3F1ED]">
                Project Information
              </h2>

              <p className="mt-1 text-sm text-[#B7B8B8]">
                Provide the basic details of your project.
              </p>
            </div>

            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-medium text-[#F3F1ED]"
              >
                Project Title <span className="text-[#F08077]">*</span>
              </label>

              <input
                id="title"
                name="title"
                type="text"
                maxLength={200}
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter your project title"
                required
                className="w-full rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#85898B] focus:border-[#D95B53]"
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
                Project Description{" "}
                <span className="text-[#F08077]">*</span>
              </label>

              <textarea
                id="description"
                name="description"
                rows={6}
                maxLength={4000}
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your project, its goals, and what you need..."
                required
                className="w-full resize-y rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm leading-6 text-[#F3F1ED] outline-none transition placeholder:text-[#85898B] focus:border-[#D95B53]"
              />

              <p className="mt-1 text-right text-xs text-[#929596]">
                {formData.description.length}/4000
              </p>
            </div>

            <div>
              <label
                htmlFor="currency"
                className="mb-2 block text-sm font-medium text-[#F3F1ED]"
              >
                Preferred Currency
              </label>

              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition focus:border-[#D95B53]"
              >
                <option value="USD">USD - US Dollar</option>
                <option value="EGP">EGP - Egyptian Pound</option>
                <option value="EUR">EUR - Euro</option>
                <option value="SAR">SAR - Saudi Riyal</option>
              </select>
            </div>
          </section>

          <section className="space-y-6 rounded-2xl border border-white/10 bg-[#3A3D40] p-6 sm:p-8">
            <div>
              <h2 className="text-lg font-bold text-[#F3F1ED]">
                Choose Services
              </h2>

              <p className="mt-1 text-sm text-[#B7B8B8]">
                Select at least one service for your project.
              </p>
            </div>

            {loadingServices && (
              <div className="flex items-center justify-center gap-3 rounded-xl bg-[#303234] p-10 text-sm text-[#B7B8B8]">
                <LoaderCircle
                  size={21}
                  className="animate-spin text-[#D95B53]"
                />
                Loading available services...
              </div>
            )}

            {!loadingServices && servicesError && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-center">
                <p className="text-sm text-red-300">
                  {servicesError}
                </p>

                <button
                  type="button"
                  onClick={fetchServices}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#D95B53] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#C94D46]"
                >
                  <RefreshCw size={15} />
                  Try Again
                </button>
              </div>
            )}

            {!loadingServices &&
              !servicesError &&
              services.length === 0 && (
                <div className="rounded-xl bg-[#303234] p-8 text-center">
                  <BriefcaseBusiness
                    size={30}
                    className="mx-auto mb-3 text-[#D95B53]"
                  />

                  <p className="font-semibold text-[#F3F1ED]">
                    No Services Available
                  </p>

                  <p className="mt-2 text-sm text-[#B7B8B8]">
                    There are currently no active services to select.
                  </p>
                </div>
              )}

            {!loadingServices &&
              !servicesError &&
              services.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {services.map((service) => {
                    const selected = isServiceSelected(service.id);

                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => handleServiceToggle(service.id)}
                        aria-pressed={selected}
                        className={`rounded-xl border p-5 text-left transition ${
                          selected
                            ? "border-[#D95B53] bg-[#D95B53]/10"
                            : "border-white/10 bg-[#303234] hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-[#F3F1ED]">
                              {service.name}
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-[#B7B8B8]">
                              {service.description ||
                                "No description available."}
                            </p>
                          </div>

                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? "border-[#D95B53] bg-[#D95B53] text-white"
                                : "border-white/20 text-transparent"
                            }`}
                          >
                            <Check size={14} />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

            {selectedServices.length > 0 && (
              <p className="text-sm text-[#F08077]">
                {selectedServices.length} service
                {selectedServices.length > 1 ? "s" : ""} selected
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#3A3D40] p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <input
                id="hasCustomization"
                name="hasCustomization"
                type="checkbox"
                checked={formData.hasCustomization}
                onChange={handleChange}
                className="mt-1 h-4 w-4 accent-[#D95B53]"
              />

              <div>
                <label
                  htmlFor="hasCustomization"
                  className="cursor-pointer font-semibold text-[#F3F1ED]"
                >
                  I need customizations
                </label>

                <p className="mt-1 text-sm leading-6 text-[#B7B8B8]">
                  Enable this if you have specific requirements for the
                  selected services.
                </p>
              </div>
            </div>

            {formData.hasCustomization && selectedServices.length > 0 && (
              <div className="mt-6 space-y-4 border-t border-white/10 pt-6">
                <h3 className="text-sm font-semibold text-[#F3F1ED]">
                  Customization Details
                </h3>

                {selectedServices.map((selectedService) => {
                  const service = services.find(
                    (item) => item.id === selectedService.serviceId
                  );

                  return (
                    <div key={selectedService.serviceId}>
                      <label
                        htmlFor={`custom-${selectedService.serviceId}`}
                        className="mb-2 block text-sm font-medium text-[#B7B8B8]"
                      >
                        {service?.name || "Selected Service"}
                      </label>

                      <textarea
                        id={`custom-${selectedService.serviceId}`}
                        rows={3}
                        maxLength={2000}
                        value={selectedService.customizationDetails}
                        onChange={(event) =>
                          handleCustomizationChange(
                            selectedService.serviceId,
                            event.target.value
                          )
                        }
                        placeholder="Describe your customization requirements..."
                        className="w-full resize-y rounded-xl border border-white/10 bg-[#303234] px-4 py-3 text-sm text-[#F3F1ED] outline-none transition placeholder:text-[#85898B] focus:border-[#D95B53]"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Link
              to="/client/projects"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-[#B7B8B8] transition hover:bg-white/5 hover:text-[#F3F1ED]"
            >
              <ArrowLeft size={17} />
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                submitting ||
                loadingServices ||
                !!servicesError ||
                services.length === 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95B53] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#C94D46] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Project
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </ClientLayout>
  );
}

export default CreateProjectPage;
