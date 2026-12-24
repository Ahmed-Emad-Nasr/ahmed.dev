/* ═══ app/writeups/[platform]/page.tsx in Arabic  ( URL: /ar/writeups/<platform> ) — see components/layout/ArabicPage.tsx ═══ */

import PlatformWriteupsPage from "@/app/writeups/[platform]/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabic } from "@/lib/arabic";
import { arCount } from "@/lib/i18n";
import { casesForPlatform, platformPageBySlug } from "@/lib/collections";
import { arabicShareImage } from "@/lib/og";

export { generateStaticParams } from "@/app/writeups/[platform]/page";
export const dynamicParams = false;

type Props = { params: Promise<{ platform: string }> };

function info(slug: string): ArabicPageInfo | null {
  const p = platformPageBySlug(slug);
  if (!p) return null;
  const n = arCount(casesForPlatform(p.platform).length, "تقرير واحد", "تقريران", "تقارير", "تقريرًا");
  return {
    path: `/writeups/${p.slug}`,
    title: `تقارير ${p.name} (${n}) — أحمد عماد نصر`,
    description: `${n} من ${p.name} كتبها أحمد عماد نصر، محلولة خطوة بخطوة مع الصور`,
    name: `تقارير ${p.name}`,
    trail: [["المدونة", "/blog"]],
  };
}

export async function generateMetadata({ params }: Props) {
  const page = info((await params).platform);
  return page ? arabicMetadata({ ...page, keywords: [`حل ${page.name}`], share: arabicShareImage("writeups", page.title) }) : {};
}

export default async function ArabicPlatformWriteupsPage({ params }: Props) {
  const page = info((await params).platform);
  if (!page) return null;
  return (
    <ArabicPage {...page}>
      <PlatformWriteupsPage params={params} />
    </ArabicPage>
  );
}
