/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fill, lookupArabic } from "./translate.js";
import { startDomTranslation, stopDomTranslation } from "./domTranslate.js";

const KEY = "alalamia.lang";

function initial() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "ar") return saved;
  } catch { /* storage unavailable */ }
  return "en";
}

let current = initial();
const apply = (lang) => {
  current = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
};
apply(current);

/** Translate an English string used in code (toasts, labels built in JS). Falls back to English. */
export function tr(text, vars) {
  const out = current === "ar" ? lookupArabic(text) ?? text : text;
  return fill(out, vars);
}

export const isRtl = () => current === "ar";

/** Pick `<field>Ar` from an API record when the UI is Arabic and the field has a value. */
export function localized(record, field) {
  if (!record) return "";
  if (current === "ar") {
    const ar = record[`${field}Ar`];
    if (ar) return ar;
  }
  return record[field] ?? "";
}

const LangContext = createContext({ lang: "en", setLang: () => {} });
export const useLang = () => useContext(LangContext);

export function LangProvider({ children }) {
  const [lang, set] = useState(current);
  const setLang = useCallback((next) => {
    try { localStorage.setItem(KEY, next); } catch { /* ignore */ }
    apply(next);
    set(next);
  }, []);

  useEffect(() => {
    if (lang === "ar") startDomTranslation(document.body);
    else stopDomTranslation(document.body);
    return () => stopDomTranslation(document.body);
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function LangSwitch({ className = "" }) {
  const { lang, setLang } = useLang();
  return (
    <button
      type="button"
      data-no-translate
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      lang={lang === "ar" ? "en" : "ar"}
      className={`inline-flex h-9 items-center justify-center rounded-full border border-current/20 px-3 text-xs font-semibold transition hover:bg-white/10 ${className}`}
    >
      {lang === "ar" ? "English" : "العربية"}
    </button>
  );
}
