/* ═══ app/blog/[slug]/page.tsx in Arabic  ( URL: /ar/blog/<slug> ) — see components/layout/ArabicPage.tsx ═══ */

import CasePage from "@/app/blog/[slug]/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabic } from "@/lib/arabic";
import { caseEvidenceLibrary, caseScreenshotsByEvidenceId } from "@/data/cases";
import { blurbOf, parseCaseSummary } from "@/lib/case-summary";
import { OG_IMAGE, absoluteUrl, summarize } from "@/lib/site";
import { existsSync } from "node:fs";
import { join } from "node:path";

export { generateStaticParams } from "@/app/blog/[slug]/page";
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => caseEvidenceLibrary.find((c) => c.id === slug);

function info(slug: string): ArabicPageInfo | null {
  const c = find(slug);
  if (!c) return null;
  const title = arabic(c.title);
  return {
    path: `/blog/${c.id}`,
    title: `${title} | أحمد عماد نصر`,
    description: summarize(blurbOf(arabic(parseCaseSummary(c.description))), 200),
    name: title,
    trail: [["المدونة", "/blog"]],
  };
}

export async function generateMetadata({ params }: Props) {
  const c = find((await params).slug);
  const page = c && info(c.id);
  if (!c || !page) return { title: "القضية غير موجودة" };
  /* The same share card as the English page (npm run og:cases) */
  const card = `og/cases/${c.id}.jpg`;
  const own = existsSync(join(process.cwd(), "public", card));
  const shot = caseScreenshotsByEvidenceId[c.id]?.[0];
  return arabicMetadata({
    ...page,
    keywords: [arabic(c.category), ...c.tags, ...c.tools, c.platform],
    share: own ? { ...OG_IMAGE, url: absoluteUrl(card), alt: page.title } : { ...OG_IMAGE, ...(shot ? { url: absoluteUrl(shot), type: "image/webp" } : {}), alt: page.title },
    type: "article",
  });
}

export default async function ArabicCasePage({ params }: Props) {
  const page = info((await params).slug);
  if (!page) return null;
  return (
    <ArabicPage {...page}>
      <CasePage params={params} />
    </ArabicPage>
  );
}
