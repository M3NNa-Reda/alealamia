// The API stores every time in UTC but sends it without a "Z" (for example 2026-12-20T18:35:00),
// which browsers read as local time and so show two hours early in Cairo. Mark such values as UTC
// once, when the response arrives, so every screen shows the viewer's local time.
const NAIVE_ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/;

export function markUtc(value) {
  if (typeof value === "string") return NAIVE_ISO.test(value) ? `${value}Z` : value;
  if (Array.isArray(value)) return value.map(markUtc);
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    const out = {};
    for (const key of Object.keys(value)) out[key] = markUtc(value[key]);
    return out;
  }
  return value;
}
