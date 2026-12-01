/*
 * lib/palette-index.ts — /palette-index.json, fetched once and shared
 *
 * The command palette (Ctrl+K) and the terminal list and search the cases and
 * the certificates from this small file (built in lib/library-data.ts)
 * instead of carrying the data files in their code. Fetched the first time
 * either opens; both get the same promise.
 */

import type { PaletteIndex } from "@/lib/library-data";
import { normalizePublicHref } from "@/lib/shared";

const EMPTY: PaletteIndex = { cases: [], certs: [], work: [], platforms: [], thm: { topPercentage: 0, rooms: 0 } };
let request: Promise<PaletteIndex> | null = null;

export function loadPaletteIndex(): Promise<PaletteIndex> {
  request ??= fetch(normalizePublicHref("/palette-index.json"))
    .then((r) => (r.ok ? r.json() : EMPTY))
    /* An older copy (cached by the service worker) was the case list alone */
    .then((data: PaletteIndex | PaletteIndex["cases"]) => (Array.isArray(data) ? { ...EMPTY, cases: data } : { ...EMPTY, ...data }))
    .catch(() => {
      request = null; // try again next time
      return EMPTY;
    });
  return request;
}
