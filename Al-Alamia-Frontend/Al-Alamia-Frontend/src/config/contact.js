// Public contact details of Al-Alamia. Edit here only.
export const CONTACT = {
  email: "alalamia.platform@gmail.com",
  whatsapp: "01062002729", // Egyptian mobile, 11 digits
};

const EG_MOBILE = /^01[0125]\d{8}$/;

/** wa.me link with an optional prefilled message, or null while the number is not valid. */
export function waLink(message) {
  if (!EG_MOBILE.test(CONTACT.whatsapp)) return null;
  const base = `https://wa.me/20${CONTACT.whatsapp.slice(1)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
