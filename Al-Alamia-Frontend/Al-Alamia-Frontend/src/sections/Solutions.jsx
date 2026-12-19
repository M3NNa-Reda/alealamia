import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { getSolutions } from "../services/solutionServices";
import SolutionCard from "../components/landing/SolutionCard";

const FEATURED_COUNT = 6;

/** Home-page showcase of the ready solutions. Hidden while loading, on error, or when empty. */
function Solutions() {
  const [solutions, setSolutions] = useState([]);

  useEffect(() => {
    let active = true;

    getSolutions()
      .then((data) => {
        if (active && Array.isArray(data)) setSolutions(data.slice(0, FEATURED_COUNT));
      })
      .catch(() => {
        // The section simply stays hidden if the catalogue cannot be loaded.
      });

    return () => {
      active = false;
    };
  }, []);

  if (solutions.length === 0) return null;

  return (
    <section id="solutions" className="bg-[#080808] px-5 py-24 text-white sm:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#FF593D]">
              <span className="h-px w-8 bg-[#FF593D]" />
              Ready-made solutions
            </p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Pick what fits your business
            </h2>
            <p className="mt-3 max-w-xl text-neutral-400">
              Order a ready system as it is, or ask us for changes. We agree the details together.
            </p>
          </div>

          <Link
            to="/solutions"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-[#FF593D]"
          >
            View all solutions
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {solutions.map((solution) => (
            <SolutionCard key={solution.id} solution={solution} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Solutions;
