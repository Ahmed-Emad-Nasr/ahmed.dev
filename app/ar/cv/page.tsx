/* ═══ app/cv/page.tsx in Arabic  ( URL: /ar/cv ) — see components/layout/ArabicPage.tsx ═══ */

import CvPage from "@/app/cv/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabicShareImage } from "@/lib/og";

const PAGE: ArabicPageInfo = {
  path: "/cv",
  title: "السيرة الذاتية لأحمد عماد نصر | مسؤول أمن معلومات",
  description: "السيرة الذاتية لأحمد عماد نصر، مسؤول أمن معلومات ومدرب أمن سيبراني في مصر: الخبرات والمشاريع والمهارات والشهادات، مع نسخة PDF للتحميل",
  name: "السيرة الذاتية",
};

export const metadata = arabicMetadata({ ...PAGE, keywords: ["سيرة ذاتية أمن سيبراني"], share: arabicShareImage("cv", "السيرة الذاتية — أحمد عماد نصر") });

export default function ArabicCvPage() {
  return (
    <ArabicPage {...PAGE}>
      <CvPage />
    </ArabicPage>
  );
}
