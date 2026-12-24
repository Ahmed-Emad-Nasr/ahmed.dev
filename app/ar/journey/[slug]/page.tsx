/* ═══ app/journey/[slug]/page.tsx in Arabic  ( URL: /ar/journey/<slug> ) — see components/layout/ArabicPage.tsx ═══ */

import JourneyItemPage from "@/app/journey/[slug]/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabic } from "@/lib/arabic";
import { journeyItem, kindOf } from "@/data/journey";
import { journeyPath } from "@/data/journey-index";
import { arabicShareImage } from "@/lib/og";
import { summarize } from "@/lib/site";

export { generateStaticParams } from "@/app/journey/[slug]/page";
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

function info(slug: string): ArabicPageInfo | null {
  const i = journeyItem(slug);
  if (!i) return null;
  const title = arabic(i.title);
  return {
    path: journeyPath(i.slug),
    title: `${title} — ${kindOf(i).nounAr} | أحمد عماد نصر`,
    description: i.kind === "recommendation" ? `توصية ${title} لأحمد عماد نصر على لينكدإن، منقولة حرفيًا كما كُتبت` : summarize(arabic(i.summary), 200),
    name: title,
    trail: [["المسيرة", "/journey"]],
  };
}

export async function generateMetadata({ params }: Props) {
  const page = info((await params).slug);
  return page ? arabicMetadata({ ...page, share: arabicShareImage("journey", page.title), type: "article" }) : {};
}

export default async function ArabicJourneyItemPage({ params }: Props) {
  const page = info((await params).slug);
  if (!page) return null;
  return (
    <ArabicPage {...page}>
      <JourneyItemPage params={params} />
    </ArabicPage>
  );
}
