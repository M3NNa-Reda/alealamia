import { useState } from "react";
import { BrandMark, Wordmark } from "../../components/brand/BrandMark.jsx";
import { LangSwitch } from "../../i18n/index.jsx";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { motion, useReducedMotion } from "motion/react";

import { validateRegister } from "../../utils/registerValidation";
import { register } from "../../services/authServices";
import { useAuth } from "../../context/useAuth";

function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const reduceMotion = useReducedMotion();

  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get("role");
  const initialRole = ["Client", "Freelancer"].includes(requestedRole) ? requestedRole : "";

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: initialRole,
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateRegister(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setIsLoading(true);

      const result = await register(formData);

      if (!result.succeeded) {
        toast.error(result.errors?.join(", ") || "Registration failed");
        return;
      }

      login(result.data);

      toast.success("Account created successfully!");

      navigate(
        formData.role === "Client"
          ? "/client/profile"
          : "/freelancer/complete-profile"
      );
    } catch (error) {
      const errorMessages = error.response?.data?.errors;

      if (errorMessages?.length) {
        toast.error(errorMessages.join(", "));
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const entrance = reduceMotion
    ? {}
    : {
        hidden: { opacity: 0, y: 24 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
          },
        },
      };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-[#171615]/80 px-4 py-3 text-sm text-white outline-none transition duration-300 placeholder:text-neutral-600 focus:bg-[#191816] focus:ring-2 focus:ring-orange-400/10 ${
      errors[field]
        ? "border-red-400/70"
        : "border-white/[0.12] focus:border-orange-400/60"
    }`;

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#171513] px-5 py-5 text-white sm:px-8 sm:py-4">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(180,83,9,0.13),transparent_38%),radial-gradient(ellipse_at_85%_75%,rgba(8,145,178,0.12),transparent_38%),linear-gradient(135deg,#211d19_0%,#171513_48%,#191b1b_100%)]" />

      <div className="pointer-events-none absolute -start-40 top-10 h-[420px] w-[420px] rounded-full bg-orange-500/10 blur-[130px]" />
      <div className="pointer-events-none absolute -end-40 bottom-0 h-[420px] w-[420px] rounded-full bg-cyan-500/10 blur-[130px]" />

      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={entrance}
        className="relative z-10 w-full max-w-[540px]"
      >
        {/* Brand */}
        <div className="mb-5 flex flex-col items-center gap-3">
          <Link
            to="/"
            className="flex items-center justify-center gap-2.5 text-xl font-bold tracking-tight"
          >
            <BrandMark size={34} />
            <Wordmark variant="capsAccent" accent="text-orange-400" />
          </Link>
          <LangSwitch className="text-neutral-300" />
        </div>

        {/* Register Card */}
        <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.12] bg-[#24211f]/85 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:p-8">
          <div className="pointer-events-none absolute -end-24 -top-24 h-64 w-64 rounded-full bg-orange-400/[0.09] blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-28 -start-24 h-64 w-64 rounded-full bg-cyan-400/[0.07] blur-[90px]" />

          <div className="relative">
            {/* Heading */}
            <div className="mb-6">
              <p className="mb-3 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-orange-400">
                <span className="h-px w-8 bg-orange-400" />
                Start Your Journey
              </p>

              <h1 className="text-[34px] font-semibold leading-tight tracking-[-0.04em] sm:text-[40px]">
                Create your
                <span className="ms-2 text-neutral-400">account.</span>
              </h1>

              <p className="mt-2 text-sm leading-6 text-neutral-400">
                Join Al-Alamia and connect with the right opportunities.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* First and Last Name */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="firstName"
                    className="mb-2 block text-[13px] font-medium text-neutral-200"
                  >
                    First Name
                  </label>

                  <input
                    id="firstName"
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    autoComplete="given-name"
                    placeholder="First name"
                    className={inputClass("firstName")}
                  />

                  {errors.firstName && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="mb-2 block text-[13px] font-medium text-neutral-200"
                  >
                    Last Name
                  </label>

                  <input
                    id="lastName"
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    autoComplete="family-name"
                    placeholder="Last name"
                    className={inputClass("lastName")}
                  />

                  {errors.lastName && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[13px] font-medium text-neutral-200"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  placeholder="Enter your email address"
                  className={inputClass("email")}
                />

                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[13px] font-medium text-neutral-200"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    className={`${inputClass("password")} pe-14`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute end-4 top-1/2 -translate-y-1/2 text-neutral-500 transition hover:text-orange-400"
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.7 10.7 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.5 3.4M6.2 6.2C4.3 7.5 3.1 9.5 2.5 12c.5 1.2 2 3.4 4.5 4.8A10.5 10.5 0 0012 19" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Account Type */}
              <div>
                <label className="mb-2 block text-[13px] font-medium text-neutral-200">
                  I want to join as
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      value: "Client",
                      title: "Client",
                      description: "Find the right talent",
                    },
                    {
                      value: "Freelancer",
                      title: "Freelancer",
                      description: "Showcase your skills",
                    },
                  ].map((option) => {
                    const selected = formData.role === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          handleChange({
                            target: {
                              name: "role",
                              value: option.value,
                            },
                          })
                        }
                        className={`rounded-xl border p-3 text-start transition duration-300 ${
                          selected
                            ? "border-orange-400/70 bg-orange-400/[0.09] shadow-[0_0_22px_rgba(251,146,60,0.08)]"
                            : "border-white/[0.12] bg-[#171615]/70 hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-white">
                            {option.title}
                          </span>

                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                              selected
                                ? "border-orange-400 bg-orange-400"
                                : "border-neutral-500"
                            }`}
                          >
                            {selected && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#21160e]" />
                            )}
                          </span>
                        </div>

                        <p className="mt-1 text-[11px] text-neutral-500">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {errors.role && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.role}
                  </p>
                )}
              </div>

              {/* Submit */}
              <motion.button
                whileHover={reduceMotion ? {} : { scale: 1.015 }}
                whileTap={reduceMotion ? {} : { scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-400 to-orange-500 py-3.5 text-sm font-bold text-[#17110c] shadow-[0_8px_30px_rgba(249,115,22,0.16)] transition duration-300 hover:from-orange-300 hover:to-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Creating Account..." : "Create Account"}

                {!isLoading && (
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                )}
              </motion.button>
            </form>

            {/* Login Link */}
            <p className="mt-5 text-center text-sm text-neutral-400">
              Already have an account?
              <Link
                to="/login"
                className="ms-2 font-semibold text-orange-400 transition hover:text-orange-300"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-3 text-center text-[11px] tracking-wide text-neutral-500">
          One platform. Different expertise. One organized journey.
        </p>
      </motion.div>
    </main>
  );
}

export default RegisterPage;