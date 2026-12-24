/*
 * ═══ lib/arabic.ts — the site's data in Arabic (SERVER ONLY) ═══
 *
 * arabic(DATA) returns a copy of any data object with every sentence that
 * data/ar/*.json translates swapped for its Arabic. Each file there is a
 * plain list:  { "the English sentence, exactly as in data/*": "الترجمة" }
 *
 *   • A sentence with no translation stays English — a new case, video or
 *     job shows up on the Arabic pages at once, and changing an English
 *     sentence drops its old (now wrong) translation by itself.
 *   • `npm run ar:missing` lists what is still English on the Arabic pages,
 *     ready to paste into a file of data/ar.
 *   • Names, tools, commands, IOCs, quotes and certificate titles are left
 *     out on purpose: they are not in the lists, so they stay as they are.
 */

import { appendFileSync } from "node:fs";
import { arabicDates } from "@/lib/dates";
import about from "@/data/ar/about.json";
import caseFiles from "@/data/ar/case-files.json";
import cases from "@/data/ar/cases.json";
import certificates from "@/data/ar/certificates.json";
import home from "@/data/ar/home.json";
import labs from "@/data/ar/labs.json";
import terms from "@/data/ar/terms.json";
import same from "@/data/ar/same.json";
import videos from "@/data/ar/videos.json";

const WORDS = new Map<string, string>(
  [terms, home, about, cases, caseFiles, certificates, labs, videos].flatMap((list) => Object.entries(list as Record<string, string>)),
);

/* Names, tools and commands that stay as they are: listed only so that
   npm run ar:missing does not ask for them */
const SAME = new Set<string>(same);

/* Fields that hold a key, an address or code, never a sentence to read */
const KEEP = new Set(["id", "slug", "href", "url", "sourceUrl", "link", "src", "image", "code", "lang", "severity", "technique", "kindId", "icon", "date", "publishedAt", "tags", "tools", "keywords", "techniques", "japanese", "stack", "install", "command", "sampleOutput", "gpa", "pdf", "cover", "thumb", "pagePath", "playlistId", "videoId", "thumbnailVideoId", "handle", "quote", "author", "covers", "skillsGained", "q", "a", "nameOnDocument", "credentialId"]);

/* Code spans of a case summary (lib/case-summary.ts) are written {0}, {1} … in the lists */
const toKey = (s: string) => s.replace(/\u0000(\d+)\u0000/g, "{$1}");
const fromKey = (s: string) => s.replace(/\{(\d+)\}/g, "\u0000$1\u0000");

/* npm run ar:missing (scripts/ar-missing.mjs) sets AR_REPORT to a file */
const report = (s: string) => {
  if (process.env.AR_REPORT && /[a-z]{2,}/.test(s)) appendFileSync(process.env.AR_REPORT, `${JSON.stringify(s)}\n`);
};

/* A sentence whose numbers change by themselves (followers, years, counts) is
   listed once with # for each number: "# YouTube subscribers" */
const NUMBER = /\d[\d,.]*\d|\d/g;
function withNumbers(key: string): string | undefined {
  const numbers = key.match(NUMBER);
  const found = numbers && WORDS.get(key.replace(NUMBER, "#"));
  return found ? found.replace(/#/g, () => numbers.shift() ?? "") : undefined;
}

const lookUp = (key: string): string | undefined => WORDS.get(key) ?? arabicDates(key) ?? withNumbers(key) ?? (SAME.has(key) || !/[A-Za-z]/.test(key) || /^(?:https?:\/\/|\/|[^\s@]+@)\S*$/.test(key) ? key : undefined);

/* "Aug 2025 — Banque Misr", "Bullet one • Bullet two": put together from
   parts that are each in the lists */
const SEPARATORS = [" • ", " — ", " · "];
function fromParts(key: string): string | undefined {
  for (const separator of SEPARATORS) {
    if (!key.includes(separator)) continue;
    const parts = key.split(separator).map((part) => lookUp(part) ?? fromParts(part));
    if (parts.every((part) => part !== undefined)) return parts.join(separator);
  }
  return undefined;
}

/** One sentence */
export function arabicText(text: string): string {
  const key = toKey(text);
  const found = lookUp(key) ?? fromParts(key);
  if (found === undefined) {
    report(key);
    return text;
  }
  return key === text ? found : fromKey(found);
}

/** Any data: strings, lists and objects, all the way down */
export function arabic<V>(value: V): V {
  if (typeof value === "string") return arabicText(value) as V;
  if (Array.isArray(value)) return value.map((v) => arabic(v)) as V;
  /* Plain data only: a component, a Date or a Map passes through */
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, KEEP.has(k) ? v : arabic(v)])) as V;
  }
  return value;
}
