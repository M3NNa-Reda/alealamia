import { Link } from "react-router-dom";
import { useState } from "react";

import { clearOrder, orderPath, readOrder } from "../../utils/pendingOrder";

/** Shown to a client who chose a solution before signing up, so the order is not lost. */
function PendingOrderBanner() {
  const [order, setOrder] = useState(() => readOrder());

  if (!order) return null;

  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D95B53]/40 bg-[#D95B53]/10 px-5 py-4 text-sm"
    >
      <span>You chose a ready solution before signing up. Continue your order when your profile is ready.</span>
      <span className="flex gap-3">
        <Link
          to={orderPath(order)}
          className="rounded-lg bg-[#D95B53] px-4 py-2 font-semibold text-white transition hover:opacity-90"
        >
          Continue order
        </Link>
        <button
          type="button"
          onClick={() => {
            clearOrder();
            setOrder(null);
          }}
          className="rounded-lg border border-[#4A4D50] px-4 py-2 transition hover:bg-[#414447]"
        >
          Dismiss
        </button>
      </span>
    </div>
  );
}

export default PendingOrderBanner;
