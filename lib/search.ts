/*
 * ═══ lib/search.ts — how the case library and Ctrl+K compare words ═══
 * searchKey("Phishing — تصيّد") → one plain spelling of a text to search in
 * matches(key, query)          → true when every word of the query is in it,
 *                                 in any order: "yara wannacry"
 * Arabic is spelled many ways ("الذاكره", "ذاكرة", "تصيد", "تصيّد"): marks go,
 * and the letters people swap (أ إ آ ا · ة ه · ى ي) count as one.
 */

export const searchKey = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640\u200E\u200F]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

/* "الفدية" finds "فدية" too */
const withoutThe = (word: string) => (/^ال.{3,}$/.test(word) ? word.slice(2) : word);

export function matches(key: string, query: string): boolean {
  return searchKey(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => key.includes(withoutThe(word)));
}
