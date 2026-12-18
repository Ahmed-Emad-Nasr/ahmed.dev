/*
 * ═══ app/donate/page.tsx — the DONATE page  ( URL: /donate ) ═══
 *
 * The whole page for supporting the work: why, every way to donate (the same
 * list as the card under the contact form, from data/donations.ts, so one edit
 * changes both) and the free ways to help. The "Buy me a coffee" button in the
 * navbar comes here. The card under the contact form on the home page stays.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { Bug, BookOpen, GraduationCap, HandHeart, Mail, Play, Share2, Star } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import PageEffects from "@/lib/perf/PageEffects";
import DonationsCard from "@/components/layout/DonationsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import IconTile from "@/components/ui/IconTile";
import CornerMarks from "@/components/ui/CornerMarks";
import FadeIn from "@/components/ui/FadeIn";
import { OG_IMAGE, absoluteUrl } from "@/lib/site";
import { WEBSITE_ID, breadcrumbs, jsonLd } from "@/lib/seo";
import { GITHUB_USERNAME, LINKEDIN_URL, YOUTUBE_CHANNEL_URL } from "@/lib/shared";

const URL = absoluteUrl("/donate");
const TITLE = "Buy me a coffee — support Ahmed Emad Nasr's work";
const DESCRIPTION =
  "Support the open cybersecurity cases, labs and teaching material by Ahmed Emad Nasr: InstaPay, Vodafone Cash, PayPal and Ko-fi. Entirely optional.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/donate" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", siteName: "Ahmed Emad Nasr", locale: "en_US", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE.url] },
};

const STRUCTURED_DATA = jsonLd({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${URL}#donate`,
      url: URL,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": WEBSITE_ID },
    },
    breadcrumbs([
      ["Ahmed Emad Nasr", absoluteUrl("/")],
      ["Donate", URL],
    ]),
  ],
});

/* The free ways to help: no money, just a minute */
const FREE_WAYS = [
  {
    icon: Star,
    title: "Star the projects",
    text: "A star on GitHub helps other people find the work.",
    href: `https://github.com/${GITHUB_USERNAME}?tab=repositories`,
    external: true,
    cta: "Open GitHub",
  },
  {
    icon: Share2,
    title: "Share it",
    text: "Send the site to a colleague or a student who would use it.",
    href: LINKEDIN_URL,
    external: true,
    cta: "Open LinkedIn",
  },
  {
    icon: Play,
    title: "Subscribe on YouTube",
    text: "The walkthroughs are there. A subscribe and a like tell the algorithm they are worth showing.",
    href: YOUTUBE_CHANNEL_URL,
    external: true,
    cta: "Open the channel",
  },
  {
    icon: Mail,
    title: "Write a note",
    text: "A kind message means just as much as a donation.",
    href: "/#contact",
    external: false,
    cta: "Open the contact form",
  },
  {
    icon: Bug,
    title: "Report a mistake",
    text: "A typo, a broken link or a wrong detail in a case? Tell me and I will fix it.",
    href: "/#contact",
    external: false,
    cta: "Tell me what is wrong",
  },
  {
    icon: BookOpen,
    title: "Suggest a topic",
    text: "Which investigation, lab or write-up would help you next? Ask for it.",
    href: "/#contact",
    external: false,
    cta: "Suggest it",
  },
  {
    icon: GraduationCap,
    title: "Tell a student",
    text: "Know someone starting in SOC or GRC? Point them to the course page.",
    href: "/teaching",
    external: false,
    cta: "Open the teaching page",
  },
  {
    icon: HandHeart,
    title: "A short dua",
    text: "A dua for me and for everyone who worked on this means a lot.",
    href: "/sadaqa",
    external: false,
    cta: "Open Sadaqa Jariya",
  },
] as const;

const linkClass =
  "mt-auto inline-flex min-h-11 items-center font-mono text-[0.6875rem] font-bold uppercase tracking-[0.15em] text-primary-ink underline-offset-4 hover:underline";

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
            <h2 id="free-ways-title" className="mb-6 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-foreground/70">
              Prefer not to donate? These help too
            </h2>
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-4">
              {FREE_WAYS.map((w, i) => (
                <li key={w.title} className="relative">
                  <FadeIn y={24} duration={0.6} delay={(i % 3) * 0.08} className="relative flex h-full flex-col gap-4 border border-foreground/10 bg-surface/60 p-6">
                    <CornerMarks />
                    <IconTile icon={w.icon} />
                    <h3 className="font-display text-xl font-black uppercase tracking-tight text-foreground">{w.title}</h3>
                    <p className="font-mono text-[0.6875rem] leading-relaxed tracking-wider text-foreground/70">{w.text}</p>
                    {w.external ? (
                      <a href={w.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        {w.cta} ↗
                      </a>
                    ) : (
                      <Link href={w.href} className={linkClass}>
                        {w.cta} →
                      </Link>
                    )}
                  </FadeIn>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
