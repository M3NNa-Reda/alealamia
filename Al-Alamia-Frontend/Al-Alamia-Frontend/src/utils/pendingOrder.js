// A visitor who picks a solution before having an account: remember it through sign-up.
const KEY = "pendingOrder";
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function rememberOrder(slug, customize = false) {
  if (!SLUG.test(slug) || slug.length > 60) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ slug, customize: !!customize }));
  } catch {
    // storage unavailable: the visitor can simply pick the solution again
  }
}

export function readOrder() {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (value && typeof value.slug === "string" && SLUG.test(value.slug)) {
      return { slug: value.slug, customize: !!value.customize };
    }
  } catch {
    // ignore corrupt data
  }
  return null;
}

export function clearOrder() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

export const orderPath = ({ slug, customize }) =>
  `/client/projects/create?solution=${encodeURIComponent(slug)}${customize ? "&customize=1" : ""}`;
