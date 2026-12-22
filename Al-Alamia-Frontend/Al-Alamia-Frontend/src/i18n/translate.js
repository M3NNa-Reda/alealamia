import { arWeb } from "./arWeb.js";
import { arApp } from "./arApp.js";
import { arExtra } from "./arExtra.js";
import { arPatterns } from "./arPatterns.js";

const dictionary = { ...arWeb, ...arApp, ...arExtra };
const norm = (s) => s.replace(/\s+/g, " ").trim();
const table = new Map(Object.entries(dictionary).map(([k, v]) => [norm(k), v]));
const lower = new Map([...table].map(([k, v]) => [k.toLowerCase(), v]));

/** Arabic for one English UI string, or null when there is no translation. Keeps surrounding whitespace. */
export function lookupArabic(text) {
  if (typeof text !== "string") return null;
  const core = norm(text);
  if (!core) return null;
  let out = table.get(core) ?? lower.get(core.toLowerCase());
  if (out == null) {
    for (const [re, fn] of arPatterns) {
      const m = core.match(re);
      if (m) {
        const r = fn(m, lookupArabic);
        if (r != null) { out = r; break; }
      }
    }
  }
  if (out == null) return null;
  const lead = text.match(/^\s*/)[0];
  const trail = text.match(/\s*$/)[0];
  return lead + out + trail;
}

/** Fill `{name}` values into a translated string. */
export function fill(text, vars) {
  if (!vars) return text;
  let out = text;
  for (const k of Object.keys(vars)) out = out.split(`{${k}}`).join(String(vars[k]));
  return out;
}
