/* ═══ app/labs/page.tsx in Arabic  ( URL: /ar/labs ) — see components/layout/ArabicPage.tsx ═══ */

import LabsPage from "@/app/labs/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabicShareImage } from "@/lib/og";
import { LABS } from "@/data/labs";

const PAGE: ArabicPageInfo = {
  path: "/labs",
  title: "المختبرات المنزلية لأحمد عماد نصر: SOC و Active Directory وتحليل البرمجيات الخبيثة",
  description: `${LABS.length} مختبرات أمن سيبراني منزلية مع رسم لكل مختبر: SOC على Wazuh، وكشف التهديد الداخلي بالخداع، و Active Directory، و Security Onion، ومختبر معزول لتحليل البرمجيات الخبيثة، وتقييم الثغرات`,
  name: "المختبرات المنزلية",
};

export const metadata = arabicMetadata({ ...PAGE, keywords: ["مختبر أمن سيبراني منزلي", "بناء SOC", "مختبر Active Directory"], share: arabicShareImage("labs", "المختبرات المنزلية — أحمد عماد نصر") });

export default function ArabicLabsPage() {
  return (
    <ArabicPage {...PAGE}>
      <LabsPage />
    </ArabicPage>
  );
}
