/*
 * ═══ app/donate/page.tsx — the DONATE page  ( URL: /donate ) ═══
 *
 * The whole page for supporting the work: why, every way to donate (the same
 * list as the card under the contact form, from data/donations.ts, so one edit
 * changes both) and the free ways to help. The "Buy me a coffee" button in the
 * navbar comes here. The card under the contact form on the home page stays.
 * In Arabic: /ar/donate (app/ar/donate/page.tsx, words in data/donate-copy.ts).
 */

import Link from "next/link";
import { Bug, BookOpen, GraduationCap, HandHeart, Mail, Play, Share2, Star } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import PageEffects from "@/lib/perf/PageEffects";
import DonationsCard from "@/components/layout/DonationsCard";
import FreeWays, { type FreeWay } from "@/components/donate/FreeWays";
import CopyPageLink from "@/components/donate/CopyPageLink";
import SectionHeader from "@/components/ui/SectionHeader";
import { pageShareImage } from "@/lib/og";
import { pageMetadata } from "@/lib/page-meta";
import { WEBSITE_ID, breadcrumbs, jsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { DONATE_AR_URL, DONATE_LANGUAGES, DONATE_URL } from "@/lib/page-ids";
import { GITHUB_USERNAME, YOUTUBE_CHANNEL_URL } from "@/lib/shared";
import { shareLinks } from "@/lib/share-links";

const TITLE = "Buy me a coffee — support Ahmed Emad Nasr's work";
const DESCRIPTION =
  "Support the open cybersecurity cases, labs and teaching material by Ahmed Emad Nasr: InstaPay, Vodafone Cash, PayPal and Ko-fi. Entirely optional.";

const base = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/donate",
  keywords: ["donate", "support Ahmed Emad Nasr", "buy me a coffee", "Ko-fi", "PayPal", "InstaPay", "Vodafone Cash"],
  share: pageShareImage("donate", "Buy me a coffee — Ahmed Emad Nasr"),
});

export const metadata = {
  ...base,
  alternates: { canonical: "/donate", languages: DONATE_LANGUAGES },
  openGraph: { ...base.openGraph, alternateLocale: ["ar_EG"] },
};

const STRUCTURED_DATA = jsonLd({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${DONATE_URL}#donate`,
      url: DONATE_URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": WEBSITE_ID },
    },
    breadcrumbs([
      ["Ahmed Emad Nasr", absoluteUrl("/")],
      ["Donate", DONATE_URL],
    ]),
  ],
});

const SHARE = shareLinks(absoluteUrl("/"), "Ahmed Emad Nasr: cybersecurity cases, labs and teaching.");

/* The free ways to help: no money, just a minute */
const FREE_WAYS: readonly FreeWay[] = [
  { icon: Star, title: "Star the projects", text: "A star on GitHub helps other people find the work.", href: `https://github.com/${GITHUB_USERNAME}?tab=repositories`, external: true, cta: "Open GitHub ↗" },
  { icon: Share2, title: "Share it", text: "Send the site to a colleague or a student who would use it.", href: SHARE.linkedin, external: true, cta: "Share on LinkedIn ↗", extra: [{ label: "Share on WhatsApp ↗", href: SHARE.whatsapp }] },
  { icon: Play, title: "Subscribe on YouTube", text: "The walkthroughs are there. A subscribe and a like tell the algorithm they are worth showing.", href: YOUTUBE_CHANNEL_URL, external: true, cta: "Open the channel ↗" },
  { icon: Mail, title: "Write a note", text: "A kind message means just as much as a donation.", href: "/#contact", external: false, cta: "Open the contact form →" },
  { icon: Bug, title: "Report a mistake", text: "A typo, a broken link or a wrong detail in a case? Tell me and I will fix it.", href: "/#contact", external: false, cta: "Tell me what is wrong →" },
  { icon: BookOpen, title: "Suggest a topic", text: "Which investigation, lab or write-up would help you next? Ask for it.", href: "/#contact", external: false, cta: "Suggest it →" },
  { icon: GraduationCap, title: "Tell a student", text: "Know someone starting in SOC or GRC? Point them to the course page.", href: "/teaching", external: false, cta: "Open the teaching page →" },
  { icon: HandHeart, title: "A short dua", text: "A dua for me and for everyone who worked on this means a lot.", href: "/sadaqa", external: false, cta: "Open Sadaqa Jariya →" },
];

export default function DonatePage() {
  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />
      {/* No UI: #anchor jumps (lib/perf/PageEffects.tsx) */}
      <PageEffects />

      {/* pt: room for the fixed navbar. id: where the navbar button and the palette land */}
      <div id="donate" className="pt-12 md:pt-16">
        <section className="px-6 md:px-20 pt-10 md:pt-12" aria-labelledby="donate-title">
          <div className="max-w-7xl mx-auto">
            <SectionHeader
              as="h1"
              id="donate-title"
              eyebrow="Support // Donate"
              titleA="Buy me"
              titleB="a coffee"
              size="lg"
              description="The cases, labs and course material on this site are free to read. If they helped you and you want to support the work, you can do it below. It is entirely optional."
            />
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <CopyPageLink url={DONATE_URL} labels={{ copy: "Copy this page's link", done: "Copied", failed: "Copy failed" }} />
              <Link
                href="/ar/donate"
                prefetch={false}
                hrefLang="ar"
                lang="ar"
                dir="rtl"
                className="inline-flex min-h-11 items-center text-sm text-foreground/70 transition-colors hover:text-primary-ink"
              >
                اقرأ الصفحة بالعربي ←
              </Link>
            </div>
          </div>
        </section>

        {/* The same card as under the contact form on the home page */}
        <section className="px-6 md:px-20 pb-8" aria-label="Ways to donate">
          <div className="max-w-7xl mx-auto">
            <DonationsCard />
          </div>
        </section>

        <section className="px-6 md:px-20 pt-8 pb-24" aria-labelledby="free-ways-title">
          <div className="max-w-7xl mx-auto">
            <FreeWays heading="Prefer not to donate? These help too" items={FREE_WAYS} />
          </div>
        </section>
      </div>
    </PageShell>
  );
}
