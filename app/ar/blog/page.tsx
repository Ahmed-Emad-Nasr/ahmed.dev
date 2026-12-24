/* ═══ app/blog/page.tsx in Arabic  ( URL: /ar/blog ) — see components/layout/ArabicPage.tsx ═══ */

import BlogPage from "@/app/blog/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabicShareImage } from "@/lib/og";
import { libraryCounts } from "@/lib/library-data";

const PAGE: ArabicPageInfo = {
  path: "/blog",
  title: "مدونة أحمد عماد نصر — قضايا أمن سيبراني مشروحة بالعربية",
  description: `${libraryCounts.total} قضية أمن سيبراني مكتوبة بالعربية خطوة بخطوة: تحقيقات SOC، والاستجابة للحوادث، والتحليل الجنائي الرقمي، وتحليل البرمجيات الخبيثة، وقواعد كشف Wazuh، والربط مع MITRE ATT&CK`,
  name: "المدونة",
};

export const metadata = arabicMetadata({ ...PAGE, keywords: ["تحقيقات SOC", "تحليل برمجيات خبيثة", "قواعد كشف Wazuh", "شرح MITRE ATT&CK"], share: arabicShareImage("blog", "مدونة أحمد عماد نصر — قضايا أمن سيبراني") });

export default function ArabicBlogPage() {
  return (
    <ArabicPage {...PAGE}>
      <BlogPage />
    </ArabicPage>
  );
}
