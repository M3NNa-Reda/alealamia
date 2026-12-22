import { useState } from "react";
import { BrandMark, Wordmark } from "../../components/brand/BrandMark.jsx";
import { LangSwitch } from "../../i18n/index.jsx";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion, useReducedMotion } from "motion/react";

import { login as loginService } from "../../services/authServices";
import { getFreelancerStatus } from "../../services/freelancerProfileServices";
import { useAuth } from "../../context/useAuth";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const reduceMotion = useReducedMotion();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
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

  const validateForm = () => {
    const validationErrors = {};

    if (!formData.email.trim()) {
      validationErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      validationErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      validationErrors.password = "Password is required";
    }

    return validationErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setIsLoading(true);

      const result = await loginService(formData);

      if (!result.succeeded) {
        toast.error(result.errors?.join(", ") || "Login failed");
        return;
      }

      login(result.data);

      const roles = result.data.user.roles || [];

      if (roles.includes("Admin")) {
        toast.success("Logged in successfully!");
        navigate("/admin/freelancers");
        return;
      }

      if (roles.includes("Client")) {
        toast.success("Logged in successfully!");
        navigate("/client/dashboard");
        return;
      }

      if (roles.includes("Freelancer")) {
        try {
          const status = await getFreelancerStatus();

          toast.success("Logged in successfully!");

          switch (status.approvalStatus) {
            case 0:
              navigate("/freelancer/complete-profile");
              break;

            case 1:
              navigate("/freelancer/dashboard");
              break;

            case 2:
              navigate("/freelancer/complete-profile");
              break;

            default:
              toast.error("Unable to determine your profile status.");
              navigate("/");
          }
        } catch (error) {
          if (error.response?.status === 404) {
            navigate("/freelancer/complete-profile");
            return;
          }

          toast.error(
            error.response?.data?.message ||
              "Unable to retrieve your freelancer profile status."
          );

          navigate("/");
        }

        return;
      }

      toast.success("Logged in successfully!");
      navigate("/");
    } catch (error) {
      const errorMessages = error.response?.data?.errors;

      if (errorMessages?.length) {
        toast.error(errorMessages.join(", "));
      } else {
        toast.error(
          error.response?.data?.message || "Invalid email or password"
        );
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

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#171513] px-5 py-6 text-white sm:px-8 sm:py-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(180,83,9,0.13),transparent_38%),radial-gradient(ellipse_at_85%_75%,rgba(8,145,178,0.12),transparent_38%),linear-gradient(135deg,#211d19_0%,#171513_48%,#191b1b_100%)]" />

      <div className="pointer-events-none absolute -start-40 top-10 h-[420px] w-[420px] rounded-full bg-orange-500/10 blur-[130px]" />
      <div className="pointer-events-none absolute -end-40 bottom-0 h-[420px] w-[420px] rounded-full bg-cyan-500/10 blur-[130px]" />

      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={entrance}
        className="relative z-10 w-full max-w-[460px]"
      >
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

        <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.12] bg-[#24211f]/85 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:p-8">
          <div className="pointer-events-none absolute -end-24 -top-24 h-64 w-64 rounded-full bg-orange-400/[0.09] blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-28 -start-24 h-64 w-64 rounded-full bg-cyan-400/[0.07] blur-[90px]" />

          <div className="relative">
            <div className="mb-6">
              <p className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-orange-400">
                <span className="h-px w-8 bg-orange-400" />
                Welcome Back
              </p>

              <h1 className="text-[36px] font-semibold leading-tight tracking-[-0.04em] sm:text-[42px]">
                Good to see
                <span className="block text-neutral-400">you again.</span>
              </h1>

              <p className="mt-3 max-w-sm text-sm leading-6 text-neutral-400">
                Sign in to continue building something exceptional with
                Al-Alamia.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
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
                  className={`w-full rounded-xl border bg-[#171615]/80 px-4 py-3.5 text-sm text-white outline-none transition duration-300 placeholder:text-neutral-600 focus:bg-[#191816] focus:ring-2 focus:ring-orange-400/10 ${
                    errors.email
                      ? "border-red-400/70"
                      : "border-white/[0.12] focus:border-orange-400/60"
                  }`}
                />

                {errors.email && (
                  <p className="mt-2 text-xs text-red-400">
                    {errors.email}
                  </p>
                )}
              </div>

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
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className={`w-full rounded-xl border bg-[#171615]/80 px-4 py-3.5 pe-14 text-sm text-white outline-none transition duration-300 placeholder:text-neutral-600 focus:bg-[#191816] focus:ring-2 focus:ring-orange-400/10 ${
                      errors.password
                        ? "border-red-400/70"
                        : "border-white/[0.12] focus:border-orange-400/60"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute end-4 top-1/2 -translate-y-1/2 text-neutral-500 transition hover:text-orange-400"
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.7 10.7 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.5 3.4M6.2 6.2C4.3 7.5 3.1 9.5 2.5 12c.5 1.2 2 3.4 4.5 4.8A10.5 10.5 0 0012 19"
                        />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"
                        />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-2 text-xs text-red-400">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="-mt-2 text-end">
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-orange-400 transition hover:text-orange-300"
                >
                  Forgot your password?
                </Link>
              </div>

              <motion.button
                whileHover={reduceMotion ? {} : { scale: 1.015 }}
                whileTap={reduceMotion ? {} : { scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-400 to-orange-500 py-3.5 text-sm font-bold text-[#17110c] shadow-[0_8px_30px_rgba(249,115,22,0.16)] transition duration-300 hover:from-orange-300 hover:to-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Signing In..." : "Sign In"}

                {!isLoading && (
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                )}
              </motion.button>
            </form>

            <p className="mt-5 text-center text-sm text-neutral-400">
              Don't have an account?
              <Link
                to="/register"
                className="ms-2 font-semibold text-orange-400 transition hover:text-orange-300"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] tracking-wide text-neutral-500">
          One platform. Different expertise. One organized journey.
        </p>
      </motion.div>
    </main>
  );
}

export default LoginPage;
