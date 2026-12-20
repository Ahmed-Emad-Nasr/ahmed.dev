/*
 * ═══ app/ar/donate/page.tsx — /donate in Arabic  ( URL: /ar/donate ) ═══
 *
 * The same page as app/donate/page.tsx with its own words in Arabic, right to
 * left. The donation methods are the same list (data/donations.ts); the words
 * are in data/donate-copy.ts (DONATE_AR). The two pages name each other
 * (hreflang), so Google shows each one to its language.
 */

import Link from "next/link";
import { Bug, BookOpen, GraduationCap, HandHeart, Mail, Play, Share2, Star } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import PageEffects from "@/lib/perf/PageEffects";
import DonationsCard from "@/components/layout/DonationsCard";
import FreeWays, { type FreeWay } from "@/components/donate/FreeWays";
import CopyPageLink from "@/components/donate/CopyPageLink";
import SectionHeader from "@/components/ui/SectionHeader";
import { DONATE_AR } from "@/data/donate-copy";
import { pageShareImage } from "@/lib/og";
import { pageMetadata } from "@/lib/page-meta";
import { PERSON_REF, WEBSITE_ID, breadcrumbs, jsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { DONATE_AR_URL, DONATE_LANGUAGES, DONATE_URL } from "@/lib/page-ids";
import { GITHUB_USERNAME, YOUTUBE_CHANNEL_URL } from "@/lib/shared";
import { shareLinks } from "@/lib/share-links";
import { arabicFont } from "@/app/ar/fonts";

const C = DONATE_AR;

const base = pageMetadata({
  title: C.title,
  description: C.description,
  path: "/ar/donate",
  keywords: ["التبرع", "ادعم أحمد عماد نصر", "اشتري لي قهوة", "إنستا باي", "فودافون كاش", "Ko-fi", "PayPal"],
  share: pageShareImage("donate", "اشتري لي قهوة — أحمد عماد نصر"),
});

export const metadata = {
  ...base,
  alternates: { canonical: "/ar/donate", languages: DONATE_LANGUAGES },
  openGraph: { ...base.openGraph, locale: "ar_EG", alternateLocale: ["en_US"] },
};

const STRUCTURED_DATA = jsonLd({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${DONATE_AR_URL}#donate`,
      url: DONATE_AR_URL,
      name: C.title,
      description: C.description,
      inLanguage: "ar",
      about: PERSON_REF,
      isPartOf: { "@id": WEBSITE_ID },
      translationOfWork: { "@id": `${DONATE_URL}#donate` },
    },
    breadcrumbs([
      [C.home, absoluteUrl("/")],
      [C.breadcrumb, DONATE_AR_URL],
    ]),
  ],
});

const W = C.ways;
const SHARE = shareLinks(absoluteUrl("/"), W.shareText);
const FREE_WAYS: readonly FreeWay[] = [
  { icon: Star, ...W.star, href: `https://github.com/${GITHUB_USERNAME}?tab=repositories`, external: true },
  { icon: Share2, ...W.share, href: SHARE.linkedin, external: true, extra: [{ label: W.whatsapp, href: SHARE.whatsapp }] },
  { icon: Play, ...W.youtube, href: YOUTUBE_CHANNEL_URL, external: true },
  { icon: Mail, ...W.note, href: "/#contact", external: false },
  { icon: Bug, ...W.mistake, href: "/#contact", external: false },
  { icon: BookOpen, ...W.topic, href: "/#contact", external: false },
  { icon: GraduationCap, ...W.student, href: "/ar/teaching", external: false },
  { icon: HandHeart, ...W.dua, href: "/sadaqa", external: false },
];

export default function ArabicDonatePage() {
  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />
      {/* No UI: #anchor jumps (lib/perf/PageEffects.tsx) */}
      <PageEffects />
      {/* lang + dir: Arabic, right to left; the Cairo font (app/ar/fonts.ts) and .lang-ar in globals.css */}
      <div id="donate" lang="ar" dir="rtl" className={`lang-ar ${arabicFont.variable} pt-12 md:pt-16`}>
        <section className="px-6 md:px-20 pt-10 md:pt-12" aria-labelledby="donate-title">
          <div className="max-w-7xl mx-auto">
            <SectionHeader as="h1" id="donate-title" eyebrow={C.eyebrow} titleA={C.titleA} titleB={C.titleB} size="lg" description={C.intro} />
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <CopyPageLink url={DONATE_AR_URL} labels={C.copyLink} />
              <Link
                href="/donate"
                prefetch={false}
                hrefLang="en"
                lang="en"
                dir="ltr"
                className="inline-flex min-h-11 items-center text-sm text-foreground/70 transition-colors hover:text-primary-ink"
              >
                {C.readEnglish} →
              </Link>
            </div>
          </div>
        </section>

        <section className="px-6 md:px-20 pb-8" aria-label="طرق التبرع">
          <div className="max-w-7xl mx-auto">
            <DonationsCard lang="ar" />
          </div>
        </section>

        <section className="px-6 md:px-20 pt-8 pb-24" aria-labelledby="free-ways-title">
          <div className="max-w-7xl mx-auto">
            <FreeWays heading={C.freeHeading} items={FREE_WAYS} />
          </div>
        </section>
      </div>
    </PageShell>
  );
}
