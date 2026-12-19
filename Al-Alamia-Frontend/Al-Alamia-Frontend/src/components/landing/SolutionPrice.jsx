import { MAINTENANCE_INCLUDES, formatMoney } from "../../data/solutionCategories";

/** Price breakdown of a solution. Renders nothing when the solution has no prices yet. */
function SolutionPrice({ solution }) {
  const { price, customizationPrice, monthlyFee } = solution;

  if (!(price > 0) && customizationPrice == null && !(monthlyFee > 0)) return null;

  const row = "flex items-baseline justify-between gap-4 text-sm";

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      {price > 0 && (
        <div className={row}>
          <span className="text-neutral-400">Ready to use</span>
          <strong className="text-white">{formatMoney(price)}</strong>
        </div>
      )}

      {customizationPrice != null && (
        <div className={row}>
          <span className="text-neutral-400">Changes to fit your business</span>
          <strong className="text-white">+ {formatMoney(customizationPrice)}</strong>
        </div>
      )}

      {price > 0 && customizationPrice != null && (
        <div className={`${row} border-t border-white/10 pt-3`}>
          <span className="text-neutral-300">With changes</span>
          <strong className="text-[#FF593D]">{formatMoney(price + customizationPrice)}</strong>
        </div>
      )}

      {monthlyFee > 0 && (
        <div className="space-y-2 border-t border-white/10 pt-3">
          <div className={row}>
            <span className="text-neutral-400">Monthly maintenance</span>
            <strong className="text-white">{formatMoney(monthlyFee)} / month</strong>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-xs text-neutral-500">
            {MAINTENANCE_INCLUDES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-xs leading-5 text-neutral-500">
        If it already suits you, order it as it is. If you want changes, book a meeting and we
        agree the details together.
      </p>
    </div>
  );
}

export default SolutionPrice;
