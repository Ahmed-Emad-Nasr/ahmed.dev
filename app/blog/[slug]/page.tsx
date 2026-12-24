/*
 * ═══ app/blog/[slug]/page.tsx — ONE CASE REPORT PAGE  ( URL: /blog/<case-id> ) ═══
 *
 * The folder name [slug] means "a variable part of the URL". At build time
 * generateStaticParams() returns every case id from data/cases.ts, and Next
 * writes one HTML file per case (out/blog/<id>.html). You never create these
 * pages by hand: add a case to data/cases.ts and its page exists.
 *
 * What this file does:
 *   • generateMetadata → the page's <title>, description and share card.
 *   • CasePage         → collects everything about the case (screenshots,
 *                        videos, prev/next, ATT&CK techniques, related cases,
 *                        long-form text) and hands it to <CaseArticle>,
 *                        which draws the page (components/blog/CaseArticle.tsx).
 *   • TechArticle JSON-LD for search engines.
 *
 * HOW TO EDIT
 *   • The case's text, tags, tools, PDF  → data/cases.ts
 *   • The long write-up (goal, what happened, what I did, prevention…)
 *                                         → data/case-details.ts (keyed by case id)
 *   • Screenshots                         → data/cases.ts (screenshot lists)
 *   • ATT&CK techniques for a case        → data/attack.ts (caseAttackMapping)
 *   • A video under a case                → data/youtube.ts (set caseId on the video)
 *   • The share image                     → `npm run og:cases` makes
 *                                           public/og/cases/<id>.jpg
 *   • Page layout / look                  → components/blog/CaseArticle.tsx
 */

import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { caseEvidenceLibrary, caseScreenshotsByEvidenceId } from "@/data/cases";
import { CaseArticle } from "@/components/blog/case-dynamic";
import PageShell from "@/components/layout/PageShell";
import { absoluteUrl, caseUrl, summarize } from "@/lib/site";
import { caseAttackMapping, parentTechnique, techniquesForCase } from "@/data/attack";
import { caseDetails, type CaseDetail } from "@/data/case-details";
import { caseNumbers } from "@/lib/case-numbers";
import { caseKindOf, CASE_KINDS, X_HANDLE } from "@/lib/shared";
import { jsonLd, PERSON_ID, PERSON_NAME, SITE_URL } from "@/lib/seo";
import { blogYoutubeVideos } from "@/data/youtube";
import { videoById, videoPath } from "@/lib/videos";
import { BLOG_ID, BLOG_URL } from "@/lib/page-ids";
import { PLATFORM_PAGES } from "@/lib/collections";
import { parseCaseSummary } from "@/lib/case-summary";
import { languagesOf } from "@/lib/i18n";
import { getLang, getT, localized } from "@/lib/lang-server";

/* slug = the <case-id> part of the URL → the matching entry in data/cases.ts */
const findCase = (slug: string) => caseEvidenceLibrary.find((item) => item.id === slug);

/* The entry without its long description: CaseArticle gets that one parsed */
const shownFields = ({ description, ...item }: (typeof caseEvidenceLibrary)[number]) => (void description, item);

/* The case file in the page's language; an indicator's value (an address, a
   hash, a path) is evidence and is never translated */
const shownDetail = (detail?: CaseDetail): CaseDetail | undefined => {
  if (!detail || getLang() === "en") return detail;
  const { iocs, ...rest } = detail;
  return { ...localized(rest), iocs: iocs?.map((i) => ({ ...i, note: localized(i.note) })) };
};

/* Any other slug is a 404 */
export const dynamicParams = false;

/* Related reports: shared ATT&CK techniques weigh most, then shared tools,
   then the same category; no overlap at all → not suggested */
const relatedTo = (item: (typeof caseEvidenceLibrary)[number], limit = 3) => {
  const myTechniques = new Set((caseAttackMapping[item.id] ?? []).map(parentTechnique));
  const myTools = new Set(item.tools ?? []);

  return caseEvidenceLibrary
    .filter((other) => other.id !== item.id)
    .map((other) => {
      const sharedTechniques = [...new Set((caseAttackMapping[other.id] ?? []).map(parentTechnique))]
        .filter((t) => myTechniques.has(t)).length;
      const sharedTools = (other.tools ?? []).filter((t) => myTools.has(t)).length;
      const sameCategory = other.category === item.category ? 1 : 0;
      return {
        id: other.id,
        title: other.title,
        category: other.category,
        readTime: other.readTime,
        // Weights: a shared technique counts far more than a shared tool
        score: sharedTechniques * 5 + sharedTools * 2 + sameCategory,
        sharedTechniques,
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, limit);
};

const AUTHOR = { "@type": "Person", "@id": PERSON_ID, name: PERSON_NAME, url: SITE_URL } as const;

/* Build time: the list of every case page to generate (one per case id) */
export function generateStaticParams() {
  return caseEvidenceLibrary.map((item) => ({ slug: item.id }));
}

/* Build time, per case: <title>, description, keywords and share-card tags */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = findCase(slug);

  if (!item) return { title: "Case not found" };

  /* The generated share card (npm run og:cases), else a screenshot, else the portrait */
  const shots = caseScreenshotsByEvidenceId[item.id] ?? [];
  const card = `og/cases/${item.id}.jpg`;
  const hasCard = existsSync(join(process.cwd(), "public", card));
  const ogImage = absoluteUrl(hasCard ? card : item.image ?? shots[0] ?? "Assets/art-gallery/Images/logo/3omda.webp");
  /* Share titles carry the name themselves (no title template there) */
  const shareTitle = `${item.title} | Ahmed Emad Nasr`;
  const description = summarize(item.description ?? "");
  const shareDescription = summarize(item.description ?? "", 200);

  return {
    title: item.title,
    description,
    keywords: [...new Set([...item.tags, ...item.tools, item.category, item.platform, `${item.platform} write-up`, `${item.category} report`, ...techniquesForCase(item.id).map((t) => `${t.id} ${t.name}`), "Ahmed Emad Nasr"])],
    authors: [{ name: PERSON_NAME, url: SITE_URL }],
    alternates: { canonical: `/blog/${item.id}`, languages: languagesOf(`/blog/${item.id}`) },
    openGraph: {
      title: shareTitle,
      description: shareDescription,
      siteName: "Ahmed Emad Nasr",
      locale: "en_US",
      url: caseUrl(item.id),
      type: "article",
      publishedTime: item.date,
      modifiedTime: item.date,
      authors: [SITE_URL],
      section: item.category,
      tags: [...item.tags, ...item.tools],
      images: [{ url: ogImage, ...(hasCard ? { width: 1200, height: 630 } : {}), alt: `${item.title} — Ahmed Emad Nasr` }],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: shareDescription,
      site: X_HANDLE,
      creator: X_HANDLE,
      images: [ogImage],
    },
  };
}

/* The page itself. Runs at build time; the result is static HTML. */
export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = findCase(slug);

  if (!item) notFound();
  const tr = getT();

  const screenshots = [...(caseScreenshotsByEvidenceId[item.id] ?? [])];
  /* Videos from data/youtube.ts whose caseId is this case */
  const relatedVideos = blogYoutubeVideos
    .filter((video) => video.caseId === item.id)
    .map((video) => ({
      videoId: video.videoId,
      title: video.title,
      description: video.description,
      sourceUrl: `https://youtu.be/${video.videoId}`,
      /* The video's own page on this site (lib/videos.ts) */
      pagePath: videoPath(videoById(video.videoId) ?? { slug: "" }),
    }));

  /* Previous / next follow the library order */
  const index = caseEvidenceLibrary.findIndex((c) => c.id === item.id);
  const previous = index > 0 ? caseEvidenceLibrary[index - 1] : null;
  const next = index < caseEvidenceLibrary.length - 1 ? caseEvidenceLibrary[index + 1] : null;

  const kindOfWork = CASE_KINDS.find((k) => k.id === caseKindOf(item));
  const kindLabel = kindOfWork ? tr(kindOfWork.short, kindOfWork.shortAr) : tr("Case", "قضية");

  /* JSON-LD for search engines (invisible): article + breadcrumb trail */
  const structuredData = jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${caseUrl(item.id)}#article`,
        headline: item.title,
        description: item.description,
        datePublished: item.date,
        dateModified: item.date,
        inLanguage: "en",
        articleSection: item.category,
        keywords: [...item.tags, ...item.tools].join(", "),
        timeRequired: `PT${item.readTime}M`,
        author: AUTHOR,
        publisher: AUTHOR,
        copyrightHolder: AUTHOR,
        isPartOf: { "@id": BLOG_ID },
        mainEntityOfPage: { "@type": "WebPage", "@id": caseUrl(item.id) },
        about: [
          ...[...new Set([item.category, ...item.tags])].map((name) => ({ "@type": "Thing", name })),
          /* The ATT&CK techniques as defined terms in MITRE's own term set */
          ...techniquesForCase(item.id).map((t) => ({
            "@type": "DefinedTerm",
            termCode: t.id,
            name: t.name,
            url: `https://attack.mitre.org/techniques/${t.id.replace(".", "/")}/`,
            inDefinedTermSet: { "@type": "DefinedTermSet", name: "MITRE ATT&CK", url: "https://attack.mitre.org/" },
          })),
        ],
        mentions: item.tools.map((name) => ({ "@type": "SoftwareApplication", name, applicationCategory: "SecurityApplication" })),
        isAccessibleForFree: true,
        proficiencyLevel: item.difficulty,
        image: screenshots.slice(0, 3).map((shot) => absoluteUrl(shot)),
        /* Only when there is a PDF */
        ...(item.href
          ? {
              associatedMedia: {
                "@type": "DigitalDocument",
                name: item.title,
                encodingFormat: "application/pdf",
                contentUrl: absoluteUrl(item.href),
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ahmed Emad Nasr", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Blog", item: BLOG_URL },
          { "@type": "ListItem", position: 3, name: item.title, item: caseUrl(item.id) },
        ],
      },
    ],
  });

  return (
    <>
      {/* The Arabic page (app/ar/blog/[slug]) has its own */}
      {getLang() === "en" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />}
      {/* PageShell = navbar + <main> + footer bar (no intro loader here) */}
      <PageShell>
        {/* Everything visible on the case page is drawn by CaseArticle.
            The props below are all it gets — add a prop here + in
            CaseArticle's Props type to pass something new. */}
        <CaseArticle
        item={localized(shownFields(item))}
        summary={localized(parseCaseSummary(item.description))}
        screenshots={screenshots}
        previous={previous ? localized({ id: previous.id, title: previous.title }) : null}
        next={next ? localized({ id: next.id, title: next.title }) : null}
        techniques={techniquesForCase(item.id).map((t) => ({ id: t.id, name: t.name, tactic: localized(t.tactic.replace(/-/g, " ")) }))}
        numbers={caseNumbers({
          detail: caseDetails[item.id],
          techniques: techniquesForCase(item.id),
          screenshots: screenshots.length,
          tools: item.tools,
          lang: getLang(),
        })}
        related={relatedTo(item).map(({ title, category, ...rest }) => ({ ...rest, title: localized(title), category: localized(category) }))}
        relatedVideos={localized(relatedVideos)}
        detail={shownDetail(caseDetails[item.id])}
        kindLabel={kindLabel}
        kind={caseKindOf(item)}
        /* A case from a platform with its own page (lib/collections.ts) links to it */
        collection={(() => {
          const page = PLATFORM_PAGES.find((p) => p.platform === item.platform);
          return page ? { href: `/writeups/${page.slug}`, title: tr(`${page.platform} write-ups`, `تقارير ${page.platform}`) } : undefined;
        })()}
        />
      </PageShell>
    </>
  );
}
