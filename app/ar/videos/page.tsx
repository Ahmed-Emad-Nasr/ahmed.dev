/* ═══ app/videos/page.tsx in Arabic  ( URL: /ar/videos ) — see components/layout/ArabicPage.tsx ═══ */

import VideosPage from "@/app/videos/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabicShareImage } from "@/lib/og";
import { withAudience } from "@/lib/seo";
import { AUDIENCE_LINE_AR } from "@/lib/shared";
import { SITE_VIDEOS } from "@/lib/videos";

const PAGE: ArabicPageInfo = {
  path: "/videos",
  title: "فيديوهات أحمد عماد نصر في الأمن السيبراني (YouTube)",
  description: withAudience(`${SITE_VIDEOS.length} فيديو في الأمن السيبراني: أساسيات SOC والفريق الأزرق، و Wazuh SIEM، وتحليل البرمجيات الخبيثة، والشبكات، و GRC، مشروحة خطوة بخطوة`, 300, AUDIENCE_LINE_AR),
  name: "الفيديوهات",
};

export const metadata = arabicMetadata({ ...PAGE, keywords: ["شرح أمن سيبراني", "شرح Wazuh", "كورس SOC"], share: arabicShareImage("videos", "فيديوهات أحمد عماد نصر") });

export default function ArabicVideosPage() {
  return (
    <ArabicPage {...PAGE}>
      <VideosPage />
    </ArabicPage>
  );
}
