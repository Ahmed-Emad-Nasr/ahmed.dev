/*
 * ═══ app/blog/page.tsx — the BLOG page  ( URL: /blog ) ═══
 *
 * The evidence behind the portfolio: the case library (with the videos),
 * the ATT&CK coverage, the detection rules, the triage challenge and a
 * short list of the home labs (their diagrams are on /labs). One case = its own page (app/blog/[slug]/page.tsx).
 *
 *   Section on screen      Component                          Content / data
 *   ─────────────────────  ─────────────────────────────────  ──────────────────────────
 *   "The Blog." intro #blog components/ui/AreaIntro           BLOG_DESCRIPTION below
 *   Cases/Videos #cases    components/blog/CaseLibrarySection data/cases.ts, case-details.ts, youtube.ts
 *   ATT&CK       #attack   components/blog/AttackCoverage     data/attack.ts (computed from cases)
 *   Rules        #detections components/blog/DetectionLibrary data/detection-rules.ts
 *   Triage       #triage   components/blog/TriageChallenge    inside the component
 *   Home labs    #labs-teaser components/blog/LabsTeaser      data/labs.ts (diagrams: /labs)
 *
 * A section moved here from another page? Add its id to SECTION_PAGE in
 * lib/routes.ts, so the navbar, palette and shortcuts find it.
 */

import type { Metadata } from "next";
import { languagesOf } from "@/lib/i18n";
import PageShell from "@/components/layout/PageShell";
import PageEffects from "@/lib/perf/PageEffects";
import {
  AreaIntro,
  AttackCoverage,
  DetectionLibrary,
  LabsTeaser,
  TriageChallenge,
} from "@/components/blog/dynamic";
import { CaseLibrary } from "@/components/blog/CaseLibraryLoader";
import { attackCoverage, libraryCounts } from "@/lib/library-data";
import { blogYoutubePlaylists } from "@/data/youtube";
import { pageShareImage } from "@/lib/og";
import {
  CHANNEL_ID, KEYWORDS, PERSON_REF, WEBSITE_ID, breadcrumbs, jsonLd, pageKeywords, withAudience, youtubeThumb,
} from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { BLOG_ID, BLOG_URL } from "@/lib/page-ids";
import { SITE_VIDEOS, videoUrl } from "@/lib/videos";
import { X_HANDLE } from "@/lib/shared";
import { getLang, getT, localized } from "@/lib/lang-server";

/* The intro text under "The Blog." */
const BLOG_DESCRIPTION =
  "Real security work, written up so anyone can follow it: what was attacked, what I did about it and how to stop it next time. Each case opens with a plain summary; the technical detail — reports, detection rules, MITRE ATT&CK — is underneath for those who want it.";

/* What a search result shows: the name first, so "Ahmed Emad Nasr blog" matches */
/* The audience line (AUDIENCE in lib/shared.ts) is added to the description */
const SEARCH_DESCRIPTION = withAudience(
  "Ahmed Emad Nasr's cybersecurity blog: incident response, DFIR and malware analysis case studies, SOC investigations, Wazuh detection rules and MITRE ATT&CK mapping",
  300,
);

/* This page's own share card (npm run og:cases), else the site card */
const SHARE_IMAGE = pageShareImage("blog", "Ahmed Emad Nasr Blog — cybersecurity case studies");

export const metadata: Metadata = {
  /* absolute: the name is already in it (no " | Ahmed Emad Nasr" template) */
  title: { absolute: "Ahmed Emad Nasr Blog — Cybersecurity Case Studies" },
  description: SEARCH_DESCRIPTION,
  keywords: pageKeywords(KEYWORDS.blog, KEYWORDS.response, KEYWORDS.operations),
  alternates: {
    canonical: "/blog",
    languages: languagesOf("/blog"),
    types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: "Ahmed Emad Nasr — Case Library" }] },
  },
  openGraph: {
    title: "Ahmed Emad Nasr Blog — Cybersecurity Case Studies",
    description: SEARCH_DESCRIPTION,
    url: BLOG_URL,
    type: "website",
    siteName: "Ahmed Emad Nasr",
    locale: "en_US",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahmed Emad Nasr Blog — Cybersecurity Case Studies",
    description: SEARCH_DESCRIPTION,
    site: X_HANDLE,
    creator: X_HANDLE,
    images: [{ url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt }],
  },
};

/* JSON-LD: the blog, the videos and the playlists */
function structuredData() {
  return jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": BLOG_ID,
        url: BLOG_URL,
        name: "Ahmed Emad Nasr — Blog",
        alternateName: ["Ahmed Emad Nasr Blog", "3omda blog"],
        description: BLOG_DESCRIPTION,
        keywords: KEYWORDS.blog.join(", "),
        author: PERSON_REF,
        publisher: PERSON_REF,
        isPartOf: { "@id": WEBSITE_ID },
      },
      {
        "@type": "ItemList",
        "@id": `${BLOG_URL}#videos`,
        name: "Cybersecurity video tutorials by Ahmed Emad Nasr",
        /* A summary list: each video is described in full (VideoObject) on
           its own page, /videos/<slug> — where Google can index it */
        numberOfItems: SITE_VIDEOS.length,
        itemListElement: SITE_VIDEOS.map((video, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: videoUrl(video),
          name: video.title,
        })),
      },
      breadcrumbs([
        ["Ahmed Emad Nasr", absoluteUrl("/")],
        ["Blog", BLOG_URL],
      ]),
      ...blogYoutubePlaylists.map((playlist) => ({
        "@type": "CreativeWorkSeries",
        "@id": `${playlist.sourceUrl.split("&")[0]}#series`,
        name: playlist.title,
        description: playlist.description,
        url: playlist.sourceUrl.split("&")[0],
        ...(playlist.thumbnailVideoId ? { image: youtubeThumb(playlist.thumbnailVideoId) } : {}),
        inLanguage: "en",
        author: PERSON_REF,
        publisher: { "@id": CHANNEL_ID },
      })),
    ],
  });
}

export default function BlogPage() {
  const tr = getT();
  return (
    <PageShell>
      {getLang() === "en" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData() }} />}
      {/* No UI: #anchor jumps and filtered library links (lib/perf/PageEffects.tsx) */}
      <PageEffects />

      {/* pt: room for the fixed navbar */}
      <div className="pt-28 md:pt-32">
        <AreaIntro
          id="blog"
          as="h1"
          eyebrow={tr("Ahmed Emad Nasr // Blog", "أحمد عماد نصر // المدونة")}
          japanese="記録"
          titleA={tr("The", "المدونة")}
          titleB={tr("Blog.", "والقضايا.")}
          description={localized(BLOG_DESCRIPTION)}
          /* The pill links under the title: href = a section id below, n = count badge */
          links={[
            { href: "#cases", label: tr("Case library", "مكتبة القضايا"), n: libraryCounts.total },
            { href: "#videos", label: tr("Videos", "الفيديوهات"), n: SITE_VIDEOS.length },
            { href: "#attack", label: tr("Attack techniques covered", "أساليب هجوم مغطاة"), n: attackCoverage.techniqueCount },
            { href: "#detections", label: tr("My alarm rules", "قواعد الإنذار") },
            { href: "#triage", label: tr("Try a real alert", "جرّب تنبيهًا حقيقيًا") },
          ]}
        />
      </div>

      {/* The case library (filters, cards) and the videos. Its data
          (/library.json, built by app/library.json/route.ts) is fetched in
          the browser; a skeleton holds #cases until it arrives */}
      <CaseLibrary />

      {/* ATT&CK and the alert stay red on purpose: there the red means
          heat and severity. */}
      <AttackCoverage coverage={localized(attackCoverage)} />
      <div className="tone-blue">
        <DetectionLibrary />
      </div>
      <TriageChallenge />

      <div className="tone-blue">
        <LabsTeaser />
      </div>
    </PageShell>
  );
}
