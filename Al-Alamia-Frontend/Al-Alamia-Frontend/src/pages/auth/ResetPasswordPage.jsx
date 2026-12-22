import { useState } from "react";
import { BrandMark, Wordmark } from "../../components/brand/BrandMark.jsx";
import { LangSwitch } from "../../i18n/index.jsx";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import { resetPassword } from "../../services/authServices";

const passwordProblem = (value) => {
  if (value.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Z]/.test(value)) return "Password must contain an uppercase letter.";
  if (!/[a-z]/.test(value)) return "Password must contain a lowercase letter.";
  if (!/[0-9]/.test(value)) return "Password must contain a digit.";
  return "";
};

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email") || "";
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const linkIsBroken = !email || !token;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const problem = passwordProblem(password);
    if (problem) return toast.error(problem);
    if (password !== confirm) return toast.error("Passwords do not match.");

    try {
      setIsLoading(true);
      const result = await resetPassword({ email, token, newPassword: password });

      if (!result.succeeded) {
        toast.error(result.errors?.join(", ") || "Could not reset the password.");
        return;
      }

      toast.success("Password updated. You can sign in now.");
      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.errors?.join(", ") ||
          "This reset link is invalid or has expired. Please request a new one."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#171513] px-5 py-6 text-white sm:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(180,83,9,0.13),transparent_38%),radial-gradient(ellipse_at_85%_75%,rgba(8,145,178,0.12),transparent_38%)]" />
      <div className="relative z-10 w-full max-w-[460px]">
        <div className="mb-5 flex flex-col items-center gap-3">
          <Link to="/" className="flex items-center justify-center gap-2.5 text-xl font-bold tracking-tight">
            <BrandMark size={34} />
            <Wordmark variant="capsAccent" accent="text-orange-400" />
          </Link>
          <LangSwitch className="text-neutral-300" />
        </div>
        <div className="rounded-[2rem] border border-white/[0.12] bg-[#24211f]/85 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.35)] sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight">Choose a new password</h1>
          {linkIsBroken ? (
            <div className="mt-4 space-y-5">
              <p className="text-sm text-neutral-300">This reset link is incomplete. Please request a new one.</p>
              <Link to="/forgot-password" className="block text-center text-sm font-medium text-orange-400 hover:text-orange-300">
                Request a new link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-5">
              <div>
                <label htmlFor="password" className="mb-2 block text-[13px] font-medium text-neutral-200">New password</label>
                <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" className="w-full rounded-xl border border-white/[0.12] bg-[#171615]/80 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-orange-400/60 focus:ring-2 focus:ring-orange-400/10" />
              </div>
              <div>
                <label htmlFor="confirm" className="mb-2 block text-[13px] font-medium text-neutral-200">Confirm password</label>
                <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" placeholder="Repeat the password" className="w-full rounded-xl border border-white/[0.12] bg-[#171615]/80 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-orange-400/60 focus:ring-2 focus:ring-orange-400/10" />
              </div>
              <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-orange-500 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60">
                {isLoading ? "Saving..." : "Update password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default ResetPasswordPage;
