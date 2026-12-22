import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import PublicLayout from "../../components/landing/PublicLayout";
import SolutionPrice from "../../components/landing/SolutionPrice";
import { getSolutionBySlug } from "../../services/solutionServices";
import { categoryTitle } from "../../data/solutionCategories";
import { useAuth } from "../../context/useAuth";
import { rememberOrder, orderPath } from "../../utils/pendingOrder";
import { CONTACT, waLink } from "../../config/contact";
import { isRtl, localized } from "../../i18n/index.jsx";
import { SolutionCover, SolutionGallery } from "../../components/landing/SolutionImage.jsx";

function SolutionDetails({ slug }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [solution, setSolution] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getSolutionBySlug(slug)
      .then((data) => {
        if (active) setSolution(data);
      })
      .catch((e) => {
        if (!active) return;
        if (e.response?.status === 404) setNotFound(true);
        else setError("We could not load this solution right now. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const isClient = !!user?.roles?.includes("Client");

  const order = (customize) => {
    if (isClient) {
      navigate(orderPath({ slug, customize }));
      return;
    }
    // Visitors keep their choice through sign-up.
    rememberOrder(slug, customize);
    navigate("/register?role=Client");
  };

  const whatsapp = solution
    ? waLink(`Hello Al-Alamia, I have a question about: ${localized(solution, "name")}`)
    : null;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-10">
        <Link to="/solutions" className="text-sm text-neutral-400 transition hover:text-white">
          {isRtl() ? "→" : "←"} All solutions
        </Link>

        {loading ? (
          <p className="mt-10 text-neutral-400">Loading...</p>
        ) : notFound ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-8">
            <h1 className="text-xl font-semibold">Solution not found</h1>
            <p className="mt-2 text-sm text-neutral-400">
              It may have been removed.{" "}
              <Link to="/solutions" className="text-[#FF593D] hover:underline">
                See all solutions
              </Link>
              .
            </p>
          </div>
        ) : error ? (
          <p role="alert" className="mt-10 text-red-400">
            {error}
          </p>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <span className="inline-flex rounded-full bg-[#FF593D]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF593D]">
                {categoryTitle(solution.category)}
              </span>
              <h1 className="mt-4 break-words text-4xl font-semibold tracking-tight">
                {localized(solution, "name")}
              </h1>
              <p className="mt-3 break-words text-lg text-neutral-400">
                {localized(solution, "tagline")}
              </p>

              <div className="mt-8">
                <SolutionCover slug={solution.slug} alt={localized(solution, "name")} />
                <SolutionGallery slug={solution.slug} alt={localized(solution, "name")} />
              </div>

              <p className="mt-8 whitespace-pre-line break-words leading-7 text-neutral-300">
                {localized(solution, "description")}
              </p>

              {(isRtl() && solution.featuresAr?.length ? solution.featuresAr : solution.features)?.length > 0 && (
                <ul className="mt-8 space-y-3">
                  {(isRtl() && solution.featuresAr?.length ? solution.featuresAr : solution.features).map((feature) => (
                    <li key={feature} className="flex gap-3 break-words text-sm text-neutral-300">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF593D]" />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}

              {solution.demoUrl && /^https:\/\//i.test(solution.demoUrl) && (
                <a
                  href={solution.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex text-sm font-semibold text-[#FF593D] hover:underline"
                >
                  Open the live demo ↗
                </a>
              )}
            </div>

            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
              <SolutionPrice solution={solution} />

              {isAuthenticated && !isClient ? (
                <p className="text-sm text-neutral-500">
                  Sign in with a business account to request this solution.
                </p>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => order(false)}
                    className="w-full rounded-xl bg-[#FF593D] px-5 py-3.5 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    Order it as it is
                  </button>
                  <button
                    type="button"
                    onClick={() => order(true)}
                    className="w-full rounded-xl border border-white/15 px-5 py-3.5 text-sm font-semibold transition hover:bg-white/5"
                  >
                    I want changes. Book a meeting
                  </button>
                </div>
              )}

              {!isAuthenticated && (
                <p className="text-sm text-neutral-500">
                  Already registered?{" "}
                  <Link to="/login" className="text-white hover:underline">
                    Sign in
                  </Link>
                </p>
              )}

              <p className="text-sm text-neutral-500">
                Questions?{" "}
                {whatsapp && (
                  <>
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-white hover:underline">
                      WhatsApp
                    </a>{" "}
                    or{" "}
                  </>
                )}
                <a href={`mailto:${CONTACT.email}`} className="text-white hover:underline">
                  {CONTACT.email}
                </a>
              </p>
            </aside>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

// Re-mount per slug so state starts fresh when the visitor moves between solutions.
function SolutionDetailsPage() {
  const { slug = "" } = useParams();
  return <SolutionDetails key={slug} slug={slug} />;
}

export default SolutionDetailsPage;
