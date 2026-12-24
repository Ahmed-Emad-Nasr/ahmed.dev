/* ═══ app/attack/page.tsx in Arabic  ( URL: /ar/attack ) — see components/layout/ArabicPage.tsx ═══ */

import AttackPage from "@/app/attack/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabicShareImage } from "@/lib/og";
import { ATTACK_TECHNIQUES } from "@/lib/collections";

const PAGE: ArabicPageInfo = {
  path: "/attack",
  title: "أساليب MITRE ATT&CK من تحقيقات حقيقية — أحمد عماد نصر",
  description: `${ATTACK_TECHNIQUES.length} أسلوبًا من MITRE ATT&CK ظهرت في تحقيقاتي ومختبراتي، لكل أسلوب صفحة بالقضايا التي ظهر فيها وكيف اكتُشف`,
  name: "MITRE ATT&CK",
  trail: [["المدونة", "/blog"]],
};

export const metadata = arabicMetadata({ ...PAGE, keywords: ["MITRE ATT&CK بالعربي", "أساليب الهجوم"], share: arabicShareImage("attack", "أحمد عماد نصر — أساليب MITRE ATT&CK") });

export default function ArabicAttackPage() {
  return (
    <ArabicPage {...PAGE}>
      <AttackPage />
    </ArabicPage>
  );
}
