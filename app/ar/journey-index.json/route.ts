/* The /journey pages for the command palette on the Arabic pages → the file
   out/ar/journey-index.json (the English one: app/journey-index.json/route.ts) */

import { JOURNEY_INDEX, JOURNEY_KINDS } from "@/data/journey-index";
import { arabic } from "@/lib/arabic";

/* Required by the static export: build this file once, at build time */
export const dynamic = "force-static";

export function GET() {
  return Response.json(JOURNEY_INDEX.map((i) => ({ slug: i.slug, title: arabic(i.title), kind: JOURNEY_KINDS[i.kind].labelAr })));
}
