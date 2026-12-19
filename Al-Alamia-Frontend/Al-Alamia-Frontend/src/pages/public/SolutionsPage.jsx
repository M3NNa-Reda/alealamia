import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import PublicLayout from "../../components/landing/PublicLayout";
import SolutionCard from "../../components/landing/SolutionCard";
import { getSolutions } from "../../services/solutionServices";
import { SOLUTION_CATEGORIES } from "../../data/solutionCategories";

function SolutionsPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get("c");

  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getSolutions()
      .then((data) => {
        if (active) setSolutions(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setError("We could not load the solutions right now. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const counts = {};
  for (const s of solutions) counts[s.category] = (counts[s.category] ?? 0) + 1;

  const shown = category ? solutions.filter((s) => s.category === category) : solutions;

  const pick = (key) => setParams(category === key ? {} : { c: key }, { replace: true });

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
        <p className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#FF593D]">
          <span className="h-px w-8 bg-[#FF593D]" />
          Solutions
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">What do you need?</h1>
        <p className="mt-4 max-w-2xl text-neutral-400">
          Choose what fits your business. Open any solution to see it, order it as it is, or ask us
          for changes.
        </p>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" role="list">
          {SOLUTION_CATEGORIES.map((c) => {
            const on = category === c.key;
            return (
              <button
                key={c.key}
                type="button"
                role="listitem"
                aria-pressed={on}
                onClick={() => pick(c.key)}
                className={`rounded-2xl border p-4 text-left transition ${
                  on
                    ? "border-[#FF593D] bg-[#FF593D]/10"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <strong className="text-sm">{c.title}</strong>
                  {counts[c.key] != null && (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">{counts[c.key]}</span>
                  )}
                </span>
                <span className="mt-2 block text-xs leading-5 text-neutral-500">{c.blurb}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-10">
          {loading ? (
            <p className="text-neutral-400">Loading solutions...</p>
          ) : error ? (
            <p role="alert" className="text-red-400">
              {error}
            </p>
          ) : shown.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
              <h2 className="text-lg font-semibold">Nothing here yet</h2>
              <p className="mt-2 text-sm text-neutral-400">
                Tell us what you need and we will build it for you.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((solution) => (
                <SolutionCard key={solution.id} solution={solution} />
              ))}
            </div>
          )}
        </div>

        <div className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-8">
          <h2 className="text-xl font-semibold">Need something different?</h2>
          <p className="mt-2 text-sm text-neutral-400">
            Describe it in your own words. We reply with a price and a plan.
          </p>
          <Link
            to="/register?role=Client"
            className="mt-5 inline-flex rounded-xl bg-[#FF593D] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Describe what you need
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}

export default SolutionsPage;
