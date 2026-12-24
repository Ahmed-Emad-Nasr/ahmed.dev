/*
 * ═══ app/ar/teaching/page.tsx — the TEACHING page in Arabic  ( URL: /ar/teaching ) ═══
 *
 * The same page as /teaching, in Arabic, for the students and training
 * centres that search in Arabic ("مدرب أمن سيبراني", "كورس سايبر سيكيورتي",
 * "دبلومة SOC"). Same sections and components as the English page; the
 * words come from data/teaching-ar.ts. The students' notes stay in the
 * language they were written in.
 *
 * The two pages point at each other (hreflang alternates below and in
 * app/teaching/page.tsx, and the عربي / EN switch in the navbar), so
 * Google shows each language to its own searchers instead of treating them
 * as duplicates.
 */

import type { Metadata } from "next";
import { languagesOf } from "@/lib/i18n";
import PageShell from "@/components/layout/PageShell";
import PageEffects from "@/lib/perf/PageEffects";
import { StudentFeedback, TeachingSection } from "@/components/home/teaching-dynamic";
import { TEACHING_AR, TEACHING_AR_PAGE } from "@/data/teaching-ar";
import { absoluteUrl } from "@/lib/site";
import { arabicShareImage } from "@/lib/og";
import { KEYWORDS, PERSON_REF, WEBSITE_ID, breadcrumbs, jsonLd, pageKeywords, withAudience } from "@/lib/seo";
import { AUDIENCE_LINE_AR, X_HANDLE } from "@/lib/shared";
import { TEACHING_AR_ID, TEACHING_AR_URL, TEACHING_URL } from "@/lib/page-ids";
import ArabicFrame from "@/components/layout/ArabicFrame";

const { title: TITLE } = TEACHING_AR_PAGE;
/* The audience line (AUDIENCE in lib/shared.ts) is added to the description */
const DESCRIPTION = withAudience(TEACHING_AR_PAGE.description, 400, AUDIENCE_LINE_AR);

/* The teaching page's share card (npm run og:cases), else the site card */
const SHARE_IMAGE = arabicShareImage("teaching", "أحمد عماد نصر — مدرب أمن سيبراني");

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: pageKeywords(KEYWORDS.teachingAr, KEYWORDS.teaching),
  alternates: { canonical: "/ar/teaching", languages: languagesOf("/teaching") },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: TEACHING_AR_URL,
    type: "website",
    siteName: "Ahmed Emad Nasr",
    locale: "ar_EG",
    alternateLocale: ["en_US"],
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    site: X_HANDLE,
    creator: X_HANDLE,
    images: [{ url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt }],
  },
};

/* JSON-LD: the Arabic page, about the same course as the English one */
function structuredData() {
  return jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": TEACHING_AR_ID,
        url: TEACHING_AR_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "ar",
        keywords: KEYWORDS.teachingAr.join("، "),
        about: PERSON_REF,
        author: PERSON_REF,
        isPartOf: { "@id": WEBSITE_ID },
        /* The course itself is described once, on the English page */
        mainEntity: { "@id": `${TEACHING_URL}#course` },
        translationOfWork: { "@id": `${TEACHING_URL}#teaching` },
      },
      breadcrumbs([
        ["أحمد عماد نصر", absoluteUrl("/ar")],
        ["التدريس", TEACHING_AR_URL],
      ]),
    ],
  });
}

export default function ArabicTeachingPage() {
  return (
    <ArabicFrame>
      <PageShell>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData() }} />
        {/* No UI: #anchor jumps (lib/perf/PageEffects.tsx) */}
        <PageEffects />

        {/* pt: room for the fixed navbar */}
        <div className="pt-12 md:pt-16">
          <TeachingSection content={TEACHING_AR} />
        </div>

        <div className="tone-blue">
          <StudentFeedback copy={TEACHING_AR_PAGE.feedback} />
        </div>
      </PageShell>
    </ArabicFrame>
  );
}
