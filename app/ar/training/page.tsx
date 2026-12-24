/*
 * ═══ app/ar/training/page.tsx — /training in Arabic  ( URL: /ar/training ) ═══
 *
 * The same page as app/training/page.tsx, right to left, for companies and
 * training centres in Egypt that search in Arabic. The two pages name each
 * other (hreflang), so Google shows each one to its language.
 *
 * The words: data/training.ts (TRAINING_AR). The layout is shared:
 * components/training/TrainingContent.tsx.
 */

import PageShell from "@/components/layout/PageShell";
import TrainingContent from "@/components/training/TrainingContent";
import { TRAINING_AR } from "@/data/training";
import { absoluteUrl } from "@/lib/site";
import { arabicShareImage } from "@/lib/og";
import { pageMetadata } from "@/lib/page-meta";
import { KEYWORDS, PERSON_REF, WEBSITE_ID, breadcrumbs, jsonLd, pageKeywords, withAudience } from "@/lib/seo";
import { AUDIENCE_LINE_AR } from "@/lib/shared";
import { TEACHING_AR_URL, TRAINING_AR_ID, TRAINING_AR_URL, TRAINING_URL } from "@/lib/page-ids";
import ArabicFrame from "@/components/layout/ArabicFrame";

const { title: TITLE } = TRAINING_AR;
/* The audience line (AUDIENCE in lib/shared.ts) is added to the description */
const DESCRIPTION = withAudience(TRAINING_AR.description, 400, AUDIENCE_LINE_AR);

export const metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/ar/training",
  keywords: pageKeywords(KEYWORDS.trainingAr, KEYWORDS.teachingAr),
  share: arabicShareImage("training", "أحمد عماد نصر — تدريب أمن سيبراني للفرق"),
});

function structuredData() {
  return jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": TRAINING_AR_ID,
        url: TRAINING_AR_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "ar",
        isPartOf: { "@id": WEBSITE_ID },
        about: PERSON_REF,
        /* The course itself is described once, on the English page */
        mainEntity: { "@id": `${TRAINING_URL}#course` },
        translationOfWork: { "@id": `${TRAINING_URL}#training` },
      },
      breadcrumbs([
        ["أحمد عماد نصر", absoluteUrl("/ar")],
        ["التدريس", TEACHING_AR_URL],
        ["تدريب الفرق", TRAINING_AR_URL],
      ]),
    ],
  });
}

export default function ArabicTrainingPage() {
  return (
    <ArabicFrame>
      <PageShell>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData() }} />
        <TrainingContent copy={TRAINING_AR} />
      </PageShell>
    </ArabicFrame>
  );
}
