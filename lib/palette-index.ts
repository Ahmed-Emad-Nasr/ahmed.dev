/*
 * lib/palette-index.ts — /palette-index.json, fetched once and shared
 *
 * The command palette (Ctrl+K) and the terminal list and search the cases and
 * the certificates from this small file (built in lib/library-data.ts)
 * instead of carrying the data files in their code. Fetched the first time
 * either opens; both get the same promise.
 */

import type { PaletteIndex } from "@/lib/library-data";
import type { Lang } from "@/lib/i18n";
import { normalizePublicHref } from "@/lib/shared";

const EMPTY: PaletteIndex = { cases: [], certs: [], work: [], platforms: [], thm: { topPercentage: 0, rooms: 0 } };
const requests: Partial<Record<Lang, Promise<PaletteIndex>>> = {};

export function loadPaletteIndex(lang: Lang = "en"): Promise<PaletteIndex> {
  requests[lang] ??= fetch(normalizePublicHref(lang === "ar" ? "/ar/palette-index.json" : "/palette-index.json"))
    .then((r) => (r.ok ? r.json() : EMPTY))
    /* An older copy (cached by the service worker) was the case list alone */
    .then((data: PaletteIndex | PaletteIndex["cases"]) => (Array.isArray(data) ? { ...EMPTY, cases: data } : { ...EMPTY, ...data }))
    .catch(() => {
      delete requests[lang]; // try again next time
      return EMPTY;
    });
  return requests[lang];
}
