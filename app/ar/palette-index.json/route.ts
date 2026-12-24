/* What the command palette searches on the Arabic pages → the file
   out/ar/palette-index.json (the English one: app/palette-index.json/route.ts) */

import { paletteIndexAr } from "@/lib/library-data";

/* Required by the static export: build this file once, at build time */
export const dynamic = "force-static";

export function GET() {
  return Response.json(paletteIndexAr);
}
