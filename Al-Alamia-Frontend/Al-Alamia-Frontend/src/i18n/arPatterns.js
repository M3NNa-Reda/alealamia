/** Rules for strings that carry a changing noun or number. Each entry: [regex, (match, lookup) => arabic | null]. */
const word = (lookup, s) => lookup(s) ?? null;

export const arPatterns = [
  [/^Welcome back, (.+)$/i, (m) => `مرحبًا بعودتك، ${m[1]}`],
  [/^Loading (.+?)(?:\.\.\.|…)?$/i, (m, l) => { const n = word(l, m[1]); return n ? `جارٍ تحميل ${n}…` : null; }],
  [/^Failed to load (.+?)\.?$/i, (m, l) => { const n = word(l, m[1].toLowerCase()) ?? word(l, m[1]); return n ? `تعذّر تحميل ${n}.` : null; }],
  [/^Total (.+)$/i, (m, l) => { const n = word(l, m[1]); return n ? `إجمالي ${n}` : null; }],
  [/^No (.+?) (?:found|yet)\.?$/i, (m, l) => { const n = word(l, m[1]); return n ? `لا توجد ${n}.` : null; }],
  [/^Page (\d+) of (\d+)$/i, (m) => `صفحة ${m[1]} من ${m[2]}`],
  [/^(\d+) results?$/i, (m) => `${m[1]} نتيجة`],
  [/^Task #(\d+)$/i, (m) => `المهمة #${m[1]}`],
  [/^Project #(\d+)$/i, (m) => `المشروع #${m[1]}`],
  [/^Offer #(\d+)$/i, (m) => `العرض #${m[1]}`],
  [/^© (\d{4}) Al-Alamia\.? All rights reserved\.?$/i, (m) => `© ${m[1]} العالمية. جميع الحقوق محفوظة.`],
];
