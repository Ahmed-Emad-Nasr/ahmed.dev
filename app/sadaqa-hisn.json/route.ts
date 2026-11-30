/* The chapters of Hisn al-Muslim on /sadaqa, fetched the first time a
   visitor opens one instead of being inlined into the page (200 texts:
   they more than doubled the page's HTML).

   ═══ app/sadaqa-hisn.json/route.ts → the file out/sadaqa-hisn.json ═══
   Written at build time; read by components/sadaqa/SadaqaControls.tsx.
   Its content is HISN_CHAPTERS (data/sadaqa-adhkar.ts). */

import { HISN_CHAPTERS } from "@/data/sadaqa-adhkar";

/* Required by the static export: build this file once, at build time */
export const dynamic = "force-static";

export function GET() {
  return Response.json(HISN_CHAPTERS.map((c) => c.items));
}
