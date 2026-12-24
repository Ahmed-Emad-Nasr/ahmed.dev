/*
 * ═══ app/ar/certificates/page.tsx — /certificates in Arabic  ( URL: /ar/certificates ) ═══
 *
 * The same certificates as app/certificates/page.tsx, with the page's own
 * words in Arabic, right to left. The certificate titles stay as written in
 * data/certificates.ts (they are the names printed on the documents); each
 * card links to the certificate's own (English) page. The two pages name
 * each other (hreflang).
 *
 * The words: data/certificates-copy.ts (CERTS_AR).
 */

import Link from "@/components/ui/SiteLink";
import PageShell from "@/components/layout/PageShell";
import PageEffects from "@/lib/perf/PageEffects";
import { CertificateList } from "@/components/certificates/dynamic";
import { CERTIFICATES, certificateGroupCount } from "@/data/certificates";
import { CERTS_AR } from "@/data/certificates-copy";
import { absoluteUrl } from "@/lib/site";
import { arabicShareImage } from "@/lib/og";
import { pageMetadata } from "@/lib/page-meta";
import { KEYWORDS, PERSON_REF, WEBSITE_ID, breadcrumbs, jsonLd, pageKeywords, withAudience } from "@/lib/seo";
import { AUDIENCE_LINE_AR } from "@/lib/shared";
import { CERTIFICATES_AR_URL, CERTIFICATES_ID } from "@/lib/page-ids";
import { CERTIFICATE_SIZES, certificateItems, certificatePageUrl } from "@/lib/certificates-ld";
import ArabicFrame from "@/components/layout/ArabicFrame";

const TITLE = "شهادات أحمد عماد نصر — أمن سيبراني وأمن معلومات";
const DESCRIPTION = withAudience(
  `كل شهادات أحمد عماد نصر (${CERTIFICATES.length} وثيقة): ${certificateGroupCount("certifications")} شهادات احترافية بامتحان (CGRCP و eJPT و CCEP و arcX)، والشهادة الجامعية، وبرامج DEPI وبنك مصر، و CCNA من سيسكو، و TryHackMe و Red Hat وغيرها — بالتواريخ وأرقام الشهادات وروابط التحقق`,
  400,
  AUDIENCE_LINE_AR,
);

export const metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/ar/certificates",
  keywords: pageKeywords(KEYWORDS.certificatesAr, KEYWORDS.certificates),
  share: arabicShareImage("certificates", "أحمد عماد نصر — الشهادات"),
});

const STRUCTURED_DATA = jsonLd({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${CERTIFICATES_AR_URL}#certificates`,
      url: CERTIFICATES_AR_URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "ar",
      about: PERSON_REF,
      author: PERSON_REF,
      isPartOf: { "@id": WEBSITE_ID },
      translationOfWork: { "@id": CERTIFICATES_ID },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: CERTIFICATES.length,
        itemListElement: CERTIFICATES.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: certificatePageUrl(c),
          name: `${c.title} — ${c.issuer}`,
        })),
      },
    },
    breadcrumbs([
      ["أحمد عماد نصر", absoluteUrl("/ar")],
      ["الشهادات", CERTIFICATES_AR_URL],
    ]),
  ],
});

export default function ArabicCertificatesPage() {
  return (
    <ArabicFrame>
      <PageShell>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />
        <PageEffects />
        <div className="pt-28 md:pt-32">
          <p className="relative z-10 px-6 md:px-20 -mb-2">
            <span className="flex max-w-7xl mx-auto flex-wrap gap-x-6 gap-y-2">
              <span className="inline-flex min-h-6 items-center gap-1.5 text-sm text-foreground/60">
                {CERTS_AR.galleryLink}{" "}
                <Link href="/ar/gallery" className="text-primary-ink hover:text-foreground underline underline-offset-4">
                  {CERTS_AR.galleryLinkText}
                </Link>
                .
              </span>
            </span>
          </p>
          <CertificateList items={certificateItems("ar")} copy={CERTS_AR} sizes={CERTIFICATE_SIZES} />
        </div>
      </PageShell>
    </ArabicFrame>
  );
}
