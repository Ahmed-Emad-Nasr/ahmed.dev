/*
 * ═══ lib/i18n.ts — the site's two languages ═══
 *
 * Every page has two addresses: /blog (English) and /ar/blog (Arabic, right
 * to left). Both draw the SAME components; only the words differ:
 *
 *   words written in a component  → tr("Show more", "عرض المزيد")
 *       server component:  const tr = getT();         (lib/lang-server.ts)
 *       client component:  const { tr } = useLang();   (lib/use-lang.ts)
 *   words that come from data/*   → localized(DATA) — looks each sentence up
 *       in data/ar/*.json (lib/arabic.ts). No translation yet = the English
 *       sentence is shown, so new content never breaks the Arabic page.
 *   links                         → <Link> from components/ui/SiteLink.tsx
 *       keeps the reader in their language by itself.
 *
 * To see what still needs a translation: npm run ar:missing
 */

export type Lang = "en" | "ar";

/** "/ar/blog" → "ar", anything else → "en" */
export const langOf = (pathname: string | null | undefined): Lang => (/^\/ar(?:\/|$)/.test(pathname ?? "") ? "ar" : "en");

/** tr("English", "العربية") for one language */
export const translator =
  (lang: Lang) =>
  <V>(en: V, ar: V): V =>
    lang === "ar" ? ar : en;
export type Tr = ReturnType<typeof translator>;

/* The pages that exist in both languages (first part of the address).
   /sadaqa is not here: it is one page, in Arabic, for everyone. */
const PAGES = "blog|attack|writeups|videos|labs|teaching|training|certificates|gallery|journey|projects|cv|donate";
const TWO_LANGUAGES = new RegExp(`^/(?:(?:${PAGES})(?=[/?#]|$)|(?=[?#]|$))`);
/* Files under a page's address, not pages: /blog/feed.xml */
const FILE = /\.(?:xml|json|webp|jpe?g|png|pdf|txt|svg)(?:[?#]|$)/i;

/** A link on this site in the reader's language: "/blog#cases" → "/ar/blog#cases" */
export function localPath(lang: Lang, href: string): string {
  if (lang === "en" || !TWO_LANGUAGES.test(href) || FILE.test(href)) return href;
  return `/ar${href.replace(/^\/(?=[?#]|$)/, "")}`;
}

/** The same page in the other language, or null when it has only one */
export function twinPath(pathname: string): string | null {
  const path = pathname.replace(/(.)\/+$/, "$1");
  if (langOf(path) === "ar") return path.slice(3) || "/";
  return TWO_LANGUAGES.test(path) ? localPath("ar", path) : null;
}

/** <link rel="alternate" hreflang> of a page, from its English address */
export const languagesOf = (path: string) => ({ en: path, ar: localPath("ar", path), "x-default": path });

/**
 * A sentence that has no Arabic yet, on an Arabic page: draw it left to right
 *   <p {...stillEnglish(lang, text)}>{text}</p>
 * Short names and commands ("VirusTotal") stay in the line as they are.
 */
export const stillEnglish = (lang: Lang, text: string): { dir?: "ltr"; lang?: "en" } =>
  lang === "ar" && !/[\u0600-\u06FF]/.test(text) && (text.match(/[A-Za-z]{2,}/g)?.length ?? 0) > 4 ? { dir: "ltr", lang: "en" } : {};

/**
 * A count in correct Arabic: 1 → "تقرير واحد", 2 → "تقريران", 5 → "5 تقارير", 24 → "24 تقريرًا"
 *   arCount(n, "تقرير واحد", "تقريران", "تقارير", "تقريرًا")
 */
export function arCount(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  const rest = n % 100;
  return `${n} ${rest >= 3 && rest <= 10 ? few : many}`;
}
