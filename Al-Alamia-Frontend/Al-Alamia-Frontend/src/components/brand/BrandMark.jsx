import { useLang } from "../../i18n/index.jsx";

/** The Al-Alamia mark. `tone="dark"` is for light backgrounds, `tone="color"` works on both. */
export function BrandMark({ size = 40, tone = "color", className = "" }) {
  return (
    <img
      src={`/brand/alamia-mark-${tone}.svg`}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}

/** The name next to the mark: Latin in English, "العالمية" in Arabic. */
export function Wordmark({ variant = "mixed", accent = "text-[#FF593D]" }) {
  const { lang } = useLang();
  if (lang === "ar") return <span data-no-translate>العالمية</span>;
  if (variant === "caps") return <span data-no-translate>AL-ALAMIA</span>;
  if (variant === "capsAccent") {
    return (
      <span data-no-translate>
        AL-<span className={accent}>ALAMIA</span>
      </span>
    );
  }
  return (
    <span data-no-translate>
      Al<span className={accent}>-</span>Alamia
    </span>
  );
}
