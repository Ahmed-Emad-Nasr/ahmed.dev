/* ═══ app/videos/[slug]/page.tsx in Arabic  ( URL: /ar/videos/<slug> ) — see components/layout/ArabicPage.tsx ═══ */

import VideoPage from "@/app/videos/[slug]/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabic } from "@/lib/arabic";
import { youtubeThumb } from "@/lib/seo";
import { summarize } from "@/lib/site";
import { videoBySlug, videoPath } from "@/lib/videos";

export { generateStaticParams } from "@/app/videos/[slug]/page";
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

function info(slug: string): ArabicPageInfo | null {
  const v = videoBySlug(slug);
  if (!v) return null;
  return {
    path: videoPath(v),
    title: `${v.title} | أحمد عماد نصر`,
    description: summarize(arabic(v.description ?? v.title), 200),
    name: v.title,
    trail: [["الفيديوهات", "/videos"]],
  };
}

export async function generateMetadata({ params }: Props) {
  const v = videoBySlug((await params).slug);
  const page = v && info(v.slug);
  return page ? arabicMetadata({ ...page, keywords: [...(v.tags ?? [])], share: { url: youtubeThumb(v.videoId), width: 480, height: 360, type: "image/jpeg", alt: v.title }, type: "article" }) : {};
}

export default async function ArabicVideoPage({ params }: Props) {
  const page = info((await params).slug);
  if (!page) return null;
  return (
    <ArabicPage {...page}>
      <VideoPage params={params} />
    </ArabicPage>
  );
}
