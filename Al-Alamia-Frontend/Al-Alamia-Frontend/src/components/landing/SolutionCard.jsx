import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { categoryTitle, formatMoney } from "../../data/solutionCategories";
import { localized, tr } from "../../i18n/index.jsx";
import { SolutionCover } from "./SolutionImage.jsx";

function SolutionCard({ solution }) {
  return (
    <article className="group flex flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#FF593D]/50 hover:bg-white/[0.05]">
      <SolutionCover slug={solution.slug} alt={localized(solution, "name")} className="-mx-1 -mt-1 mb-5" />

      <span className="mb-4 inline-flex w-fit rounded-full bg-[#FF593D]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF593D]">
        {categoryTitle(solution.category)}
      </span>

      <h3 className="break-words text-xl font-semibold tracking-tight">{localized(solution, "name")}</h3>

      <p className="mt-3 flex-1 break-words text-sm leading-6 text-neutral-400">
        {localized(solution, "tagline")}
      </p>

      {solution.price > 0 && (
        <p className="mt-5 text-sm">
          <strong className="text-white">{formatMoney(solution.price)}</strong>
          {solution.monthlyFee > 0 && (
            <span className="text-neutral-500"> + {formatMoney(solution.monthlyFee)} {tr("/ month")}</span>
          )}
        </p>
      )}

      <Link
        to={`/solutions/${solution.slug}`}
        className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white transition group-hover:text-[#FF593D]"
      >
        See details
        <ArrowRight size={16} className="rtl:rotate-180" />
      </Link>
    </article>
  );
}

export default SolutionCard;
