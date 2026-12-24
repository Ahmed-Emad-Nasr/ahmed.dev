/* ═══ app/journey/page.tsx in Arabic  ( URL: /ar/journey ) — see components/layout/ArabicPage.tsx ═══ */

import JourneyPage from "@/app/journey/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabicShareImage } from "@/lib/og";

const PAGE: ArabicPageInfo = {
  path: "/journey",
  title: "مسيرة أحمد عماد نصر: الطريق والمنصات والتوصيات والمضمار",
  description: "مسيرة أحمد عماد نصر سنة بعد سنة، ومنصات التدريب التي يتدرب عليها (TryHackMe و Hack The Box و CyberDefenders و CyberTalents)، والتوصيات كما كُتبت، والجري مع النادي الأهلي",
  name: "المسيرة",
};

export const metadata = arabicMetadata({ ...PAGE, share: arabicShareImage("journey", "مسيرة أحمد عماد نصر") });

export default function ArabicJourneyPage() {
  return (
    <ArabicPage {...PAGE}>
      <JourneyPage />
    </ArabicPage>
  );
}
