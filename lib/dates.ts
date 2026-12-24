/*
 * ═══ lib/dates.ts — dates as words, in both languages ═══
 *   monthYear("2026-02-01")        → "Feb 2026"     ("ar" → "فبراير 2026")
 *   arabicDates("Feb 2026 – Present")               → "فبراير 2026 – حتى الآن"
 */

import type { Lang } from "@/lib/i18n";

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

export const monthYear = (iso: string, lang: Lang = "en"): string => {
  const [y, m = 1] = iso.split("-").map(Number);
  return `${(lang === "ar" ? MONTHS_AR : MONTHS_EN)[m - 1]} ${y}`;
};

/** 2026, 11, 24 → "24 Nov 2026" / "24 نوفمبر 2026" */
export const dayMonthYear = (y: number, m: number, d: number, lang: Lang = "en"): string =>
  `${d} ${(lang === "ar" ? MONTHS_AR : MONTHS_EN)[m - 1]} ${y}`;

const MONTH = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
/* A string that is only dates: "Feb 2026 – Present", "8 November 2026 · 12:20" */
const ONLY_DATES = new RegExp(`^(?:\\d{1,2} )?${MONTH}(?: \\d{4})?(?:(?: ?[–—-] ?| to | · )(?:Present|(?:\\d{1,2} )?${MONTH} \\d{4}|\\d{1,2}:\\d{2}))*$`);

/** A date string in the page's language: "Mar 2026 – Present" → "مارس 2026 – حتى الآن" */
export const dateWords = <T extends string | undefined>(text: T, lang: Lang): T | string => (lang === "ar" && text ? arabicDates(text) ?? text : text);

/** The Arabic of a string that holds nothing but dates, else null */
export const arabicDates = (text: string): string | null =>
  ONLY_DATES.test(text)
    ? text
        .replace(new RegExp(MONTH, "g"), (m) => MONTHS_AR[MONTHS_EN.indexOf(m.slice(0, 3))]!)
        .replace("Present", "حتى الآن")
        .replace(" to ", " – ")
    : null;
