/* The case library's data in Arabic → the file out/ar/library.json
   (the English one: app/library.json/route.ts) */

import { libraryDataAr } from "@/lib/library-data";

/* Required by the static export: build this file once, at build time */
export const dynamic = "force-static";

export function GET() {
  return Response.json(libraryDataAr);
}
