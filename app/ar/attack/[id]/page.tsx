/* ═══ app/attack/[id]/page.tsx in Arabic  ( URL: /ar/attack/<id> ) — see components/layout/ArabicPage.tsx ═══ */

import TechniquePage from "@/app/attack/[id]/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabic } from "@/lib/arabic";
import { arCount } from "@/lib/i18n";
import { casesForTechnique, techniqueById } from "@/lib/collections";
import { arabicShareImage } from "@/lib/og";

export { generateStaticParams } from "@/app/attack/[id]/page";
export const dynamicParams = false;

type Props = { params: Promise<{ id: string }> };

function info(id: string): ArabicPageInfo | null {
  const t = techniqueById(id);
  if (!t) return null;
  const n = arCount(casesForTechnique(t).length, "قضية واحدة", "قضيتان", "قضايا", "قضية");
  return {
    path: `/attack/${t.id}`,
    title: `${t.id} ${t.name} — ${n} حقيقية | أحمد عماد نصر`,
    description: `أسلوب MITRE ATT&CK ${t.id} (${t.name}) من مرحلة ${arabic(t.tactic.name)} كما ظهر في تحقيقاتي ومختبراتي (${n}): ماذا حدث، وكيف اكتُشف، والأدوات المستخدمة`,
    name: `${t.id} ${t.name}`,
    trail: [["المدونة", "/blog"], ["MITRE ATT&CK", "/attack"]],
  };
}

export async function generateMetadata({ params }: Props) {
  const page = info((await params).id);
  return page ? arabicMetadata({ ...page, keywords: [page.name!, "MITRE ATT&CK"], share: arabicShareImage("attack", page.title) }) : {};
}

export default async function ArabicTechniquePage({ params }: Props) {
  const page = info((await params).id);
  if (!page) return null;
  return (
    <ArabicPage {...page}>
      <TechniquePage params={params} />
    </ArabicPage>
  );
}
