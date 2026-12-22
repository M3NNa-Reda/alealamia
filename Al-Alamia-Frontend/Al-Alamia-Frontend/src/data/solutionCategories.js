// Catalogue groups. Keys match alealamia.Domain.Constants.SolutionCategories.
export const SOLUTION_CATEGORIES = [
  { key: "store", title: "Online store", blurb: "A ready shop for clothes, shoes, medicine or anything you sell." },
  { key: "restaurant", title: "Restaurants and cafés", blurb: "Brand identity, digital menu, cashier, kitchen and online ordering." },
  { key: "website", title: "Business website", blurb: "A professional website for your company, clinic or service." },
  { key: "app", title: "Mobile app", blurb: "Your own app on Android and iPhone." },
  { key: "other", title: "Something else", blurb: "Systems for attendance, management or anything specific to you." },
];

export const categoryTitle = (key) =>
  SOLUTION_CATEGORIES.find((c) => c.key === key)?.title ?? "Something else";

export const MAINTENANCE_INCLUDES = [
  "Hosting and domain",
  "Technical support and fixing faults",
  "Small edits every month",
];

export const formatMoney = (value, currency = "EGP") => {
  if (value === null || value === undefined) return "—";
  const unit = currency === "EGP" && document.documentElement.lang === "ar" ? "ج.م" : currency;
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value)} ${unit}`;
};
