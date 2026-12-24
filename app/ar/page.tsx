/* ═══ app/page.tsx in Arabic  ( URL: /ar ) — see components/layout/ArabicPage.tsx ═══ */

import Home from "@/app/page";
import ArabicPage, { arabicMetadata, type ArabicPageInfo } from "@/components/layout/ArabicPage";
import { arabicShareImage } from "@/lib/og";
import { withAudience } from "@/lib/seo";
import { AUDIENCE_LINE_AR } from "@/lib/shared";

const PAGE: ArabicPageInfo = {
  path: "/",
  title: "أحمد عماد نصر | مسؤول أمن معلومات | GRC و SOC و DFIR و IAM",
  description: withAudience("مسؤول أمن معلومات: GRC و SOC والاستجابة للحوادث والتحليل الجنائي الرقمي وتحليل البرمجيات الخبيثة وإدارة الهويات وأمن البيانات", 300, AUDIENCE_LINE_AR),
};

export const metadata = arabicMetadata({ ...PAGE, keywords: ["بورتفوليو أمن سيبراني", "مدرب أمن سيبراني", "ISO 27001", "PCI DSS", "Wazuh SIEM"], share: arabicShareImage("home", "أحمد عماد نصر — بورتفوليو أمن المعلومات") });

export default function ArabicHome() {
  return (
    <ArabicPage {...PAGE}>
      <Home />
    </ArabicPage>
  );
}
