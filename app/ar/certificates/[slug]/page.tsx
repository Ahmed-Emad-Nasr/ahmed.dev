/* ═══ app/certificates/[slug]/page.tsx in Arabic  ( URL: /ar/certificates/<slug> ) — see components/layout/ArabicPage.tsx ═══ */

import CertificatePage from "@/app/certificates/[slug]/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabic } from "@/lib/arabic";
import { certificateBySlug, certificateImagePath, certificatePagePath, certificateWhen } from "@/data/certificates";
import { dateWords } from "@/lib/dates";
import { imageSize } from "@/lib/image-meta";
import { absoluteUrl } from "@/lib/site";

export { generateStaticParams } from "@/app/certificates/[slug]/page";
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

function info(slug: string): ArabicPageInfo | null {
  const c = certificateBySlug(slug);
  if (!c) return null;
  const when = dateWords(certificateWhen(c), "ar");
  return {
    path: certificatePagePath(c.slug),
    title: `${c.title} — ${arabic(c.issuer)} | أحمد عماد نصر`,
    description: `${c.title}: ${arabic(c.kind)} من ${arabic(c.issuer)} باسم أحمد عماد نصر${when ? ` (${when})` : ""}. ${arabic(c.summary)}`.slice(0, 300),
    name: c.title,
    trail: [["الشهادات", "/certificates"]],
  };
}

export async function generateMetadata({ params }: Props) {
  const page = info((await params).slug);
  if (!page) return { title: "الشهادة غير موجودة" };
  const file = certificateImagePath((await params).slug);
  const size = imageSize(file);
  return arabicMetadata({
    ...page,
    keywords: [page.name!, "شهادات أمن سيبراني"],
    share: { url: absoluteUrl(file), width: size?.width ?? 1200, height: size?.height ?? 630, type: "image/webp", alt: page.title },
    type: "article",
  });
}

export default async function ArabicCertificatePage({ params }: Props) {
  const page = info((await params).slug);
  if (!page) return null;
  return (
    <ArabicPage {...page}>
      <CertificatePage params={params} />
    </ArabicPage>
  );
}
