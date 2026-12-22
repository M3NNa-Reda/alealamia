import { useState } from "react";
import { BrandMark, Wordmark } from "../../components/brand/BrandMark.jsx";
import { LangSwitch } from "../../i18n/index.jsx";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import { forgotPassword } from "../../services/authServices";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }

    try {
      setIsLoading(true);
      await forgotPassword(email.trim());
      // The API answers the same way whether or not the account exists.
      setSent(true);
    } catch (error) {
      toast.error(
        error.response?.data?.errors?.join(", ") ||
          "Something went wrong. Please try again."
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
          <h1 className="text-3xl font-semibold tracking-tight">Reset your password</h1>
          {sent ? (
            <div className="mt-4 space-y-5">
              <p className="text-sm leading-6 text-neutral-300">
                If an account exists for <span className="font-medium text-white">{email}</span>,
                we have sent a link to reset the password. The link expires soon, so
                please use it promptly.
              </p>
              <Link to="/login" className="block text-center text-sm font-medium text-orange-400 hover:text-orange-300">
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-5">
              <p className="text-sm leading-6 text-neutral-400">
                Enter the email you registered with and we will send you a reset link.
              </p>
              <div>
                <label htmlFor="email" className="mb-2 block text-[13px] font-medium text-neutral-200">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="Enter your email address"
                  className="w-full rounded-xl border border-white/[0.12] bg-[#171615]/80 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-orange-400/60 focus:ring-2 focus:ring-orange-400/10"
                />
              </div>
              <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-orange-500 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60">
                {isLoading ? "Sending..." : "Send reset link"}
              </button>
              <Link to="/login" className="block text-center text-sm text-neutral-400 hover:text-white">
                Back to sign in
              </Link>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default ForgotPasswordPage;
