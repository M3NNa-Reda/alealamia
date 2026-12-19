export const inputClass =
  "w-full rounded-lg border border-[#4A4D50] bg-[#303336] px-4 py-3 text-sm text-[#F3F1ED] outline-none focus:border-[#D95B53]";
export const labelClass = "mb-2 block text-sm text-[#B7B8B8]";
export const primaryBtn =
  "rounded-lg bg-[#D95B53] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
export const ghostBtn =
  "rounded-lg border border-[#4A4D50] px-4 py-2 text-sm font-medium transition hover:bg-[#414447] disabled:cursor-not-allowed disabled:opacity-50";
export const cardClass = "rounded-xl border border-[#4A4D50] bg-[#3A3D40] p-5";

export const apiMessage = (error, fallback) =>
  error?.response?.data?.detail ||
  error?.response?.data?.title ||
  error?.response?.data?.errors?.join?.(", ") ||
  error?.response?.data?.message ||
  fallback;
