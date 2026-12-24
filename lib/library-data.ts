/*
 * lib/library-data.ts
 *
 * The case library as the blog shows it, computed once at build time (the
 * ordering, the filter facets, the counts, the ATT&CK coverage). SERVER ONLY:
 * imported by app/page.tsx and the JSON routes, which hand the finished
 * values to the client sections as props (or as a static .json file). Client
 * components may `import type` from here, never import values — a value
 * import would pull data/cases.ts, data/case-details.ts and data/attack.ts
 * (all of them, every IOC and timeline) into the browser bundle.
 *
 * Nothing to edit by hand here — it's all derived from data/cases.ts,
 * data/case-details.ts and data/attack.ts. Notable outputs:
 *   sortedCases  → the default library order ("recommended" sort rules below)
 *   kindFacets / categoryFacets / toolFacets → filter buttons + counts
 *     (toolFacets keeps only the 12 most used tools)
 *   paletteIndex → what the command palette and terminal search (/palette-index.json)
 */

import { caseEvidenceLibrary, caseScreenshotsByEvidenceId, investigationReportCount } from "@/data/cases";
import type { PdfResource } from "@/lib/shared";
import { CASE_KINDS, caseKindOf } from "@/lib/shared";
import { caseDetails } from "@/data/case-details";
import { ATTACK_TACTICS, buildCoverage, caseAttackMapping, coveredTechniqueCount } from "@/data/attack";
import { blogFeaturedYoutubeVideo, blogYoutubePlaylists, blogYoutubeVideos } from "@/data/youtube";
import { CERTIFICATES } from "@/data/certificates";
import { PORTFOLIO_DATA } from "@/data/portfolio-data";
import { STATIC_PLATFORMS, THM_SNAPSHOT, tryHackMePlatform } from "@/data/platforms";
import { videoById, videoPath } from "@/lib/videos";
import { arabic } from "@/lib/arabic";
import { blurbOf, parseCaseSummary, summaryText } from "@/lib/case-summary";

type Facet = { value: string; count: number };

/* What a card shows of its screenshots: the cover and the count. The full
   lists are served once as /case-screenshots.json and fetched only when a
   gallery is opened, instead of riding along in the home page's HTML. */
type CaseMedia = { cover?: string; count: number };
const mediaById: Record<string, CaseMedia> = Object.fromEntries(
  caseEvidenceLibrary.map((item) => {
    const shots = caseScreenshotsByEvidenceId[item.id] ?? [];
    return [item.id, { cover: shots[0], count: shots.length }];
  }),
);

/* The palette's case search needs only these three fields */
/* /palette-index.json — what the command palette and the terminal search
   and list (they fetch it when they open, instead of carrying data/cases.ts,
   data/certificates.ts and the rest — ~200 KB — in their code) */
export const paletteIndex = {
  cases: caseEvidenceLibrary.map(({ id, title, category, tools, tags }) => ({ id, title, category, tools, tags })),
  certs: CERTIFICATES.map(({ slug, title, issuer, kind, group, summary }) => ({ slug, title, issuer, kind, group, summary })),
  /* The terminal's `work` and `ranks` */
  work: PORTFOLIO_DATA.work.map(({ title, type, tagline }) => ({ title, type, tagline })),
  platforms: [tryHackMePlatform({ ...THM_SNAPSHOT, live: false }), ...STATIC_PLATFORMS].map(({ name, url }) => ({ name, url })),
  thm: { topPercentage: THM_SNAPSHOT.topPercentage, rooms: THM_SNAPSHOT.completedRoomsNumber },
};
export type PaletteIndex = typeof paletteIndex;
/** The palette on the Arabic pages: the English title is kept beside the
    Arabic one, so a search in either language finds the case */
export const paletteIndexAr: PaletteIndex = {
  ...arabic(paletteIndex),
  cases: paletteIndex.cases.map((c) => ({ ...arabic(c), tags: [...c.tags, c.title] })),
};

const FEATURED_ID = "malware-analysis-wannacry";

const DATE_MS: Record<string, number> = Object.fromEntries(
  caseEvidenceLibrary.map((item) => [item.id, item.date ? new Date(item.date).getTime() : 0]),
);

/* Featured case first, then cases with screenshots, then newest first.
   Only the fields a card and the search use are kept: the case objects also
   carry their full screenshot list, which tripled the home page's payload
   (see mediaById below). */
const toCard = ({
  id, title, description, platform, type, category, difficulty, href, tags, tools, skillsGained, readTime, date,
}: PdfResource): PdfResource => ({
  id, title, description, platform, type, category, difficulty, href, tags, tools, skillsGained, readTime, date,
  blurb: blurbOf(parseCaseSummary(description ?? "")),
  kind: caseKindOf({ id, type }),
  ...(caseDetails[id]?.verdict ? { verdict: caseDetails[id].verdict } : {}),
  ...(caseDetails[id]?.severity ? { severity: caseDetails[id].severity } : {}),
});

const KIND_ORDER = new Map(CASE_KINDS.map((k, i) => [k.id, i]));

/* "Recommended": the featured case, then investigations, projects, labs and
   learning notes in that order; inside each, cases with a full case file
   (case-details.ts) first, then screenshots, then newest. A reviewer with
   five minutes meets the real investigations before the practice labs. */
const sortedCases: PdfResource[] = [...caseEvidenceLibrary].map(toCard).sort((a, b) => {
  if (a.id === FEATURED_ID) return -1;
  if (b.id === FEATURED_ID) return 1;
  const kind = (KIND_ORDER.get(a.kind!) ?? 9) - (KIND_ORDER.get(b.kind!) ?? 9);
  if (kind) return kind;
  const aFile = caseDetails[a.id]?.chain || caseDetails[a.id]?.iocs ? 1 : 0;
  const bFile = caseDetails[b.id]?.chain || caseDetails[b.id]?.iocs ? 1 : 0;
  if (aFile !== bFile) return bFile - aFile;
  const aShots = (caseScreenshotsByEvidenceId[a.id] ?? []).length > 0;
  const bShots = (caseScreenshotsByEvidenceId[b.id] ?? []).length > 0;
  if (aShots !== bShots) return aShots ? -1 : 1;
  return (DATE_MS[b.id] ?? 0) - (DATE_MS[a.id] ?? 0);
});

/* Case counts per kind, for the library's kind tabs */
const kindFacets = CASE_KINDS.map((k) => ({
  value: k.id,
  label: k.label,
  count: sortedCases.filter((c) => c.kind === k.id).length,
})).filter((k) => k.count > 0);

const countValues = (values: (string | undefined)[]): Facet[] => {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
};

const categoryFacets = countValues(caseEvidenceLibrary.map((item) => item.category));
/* Only the most common tools — a very long chip list is noise, not filtering */
const toolFacets = countValues(caseEvidenceLibrary.flatMap((item) => [...item.tools])).slice(0, 12);

export const libraryCounts = {
  total: caseEvidenceLibrary.length,
  reports: investigationReportCount,
  withScreenshots: caseEvidenceLibrary.filter((i) => (caseScreenshotsByEvidenceId[i.id] ?? []).length > 0).length,
  screenshots: Object.values(caseScreenshotsByEvidenceId).reduce((sum, shots) => sum + shots.length, 0),
};

/* The blog's YouTube section (components/blog/MediaSections.tsx): the
   featured video, then the newest five, with only the fields a card shows —
   and the playlists. Shipped in /library.json with the cases, so the full
   video data (every video's notes, ~25 KB) never reaches the browser as code. */
const BLOG_VIDEOS = 6;
const blogMedia = {
  /* Every video (the featured one + the rest), for the counts */
  total: 1 + blogYoutubeVideos.length,
  videos: [
    blogFeaturedYoutubeVideo,
    ...[...blogYoutubeVideos].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
  ]
    .slice(0, BLOG_VIDEOS)
    .map((v) => {
      const page = videoById(v.videoId);
      return {
        videoId: v.videoId,
        title: v.title,
        publishedAt: v.publishedAt,
        description: v.description,
        tags: "tags" in v ? v.tags?.slice(0, 6) : undefined,
        caseId: "caseId" in v ? v.caseId : undefined,
        href: page ? videoPath(page) : undefined,
      };
    }),
  playlists: blogYoutubePlaylists.map((p) => ({
    playlistId: p.playlistId,
    title: p.title,
    description: p.description,
    videoCount: p.videoCount,
    tags: p.tags?.slice(0, 4),
    sourceUrl: p.sourceUrl,
    thumbnailVideoId: p.thumbnailVideoId ?? blogFeaturedYoutubeVideo.videoId,
  })),
};
export type BlogMedia = typeof blogMedia;

/** Everything the case library section renders — passed in as one prop */
export const libraryData = {
  cases: sortedCases,
  kindFacets,
  categoryFacets,
  toolFacets,
  counts: libraryCounts,
  mediaById,
  media: blogMedia,
};
export type LibraryData = typeof libraryData;

/** The same for the Arabic blog (/ar/library.json). The filters work on the
    translated words; the English title stays searchable. */
export const libraryDataAr: LibraryData = {
  ...arabic({ ...libraryData, cases: [] }),
  cases: sortedCases.map((c) => {
    const summary = arabic(parseCaseSummary(c.description ?? ""));
    return { ...arabic({ ...c, description: "", blurb: "" }), blurb: blurbOf(summary), description: `${c.title} ${summaryText(summary)}` };
  }),
};
export type LibraryCounts = typeof libraryCounts;

/*
 * The ATT&CK coverage section, ready to render: every tactic in kill-chain
 * order, each covered technique with the case
 * titles behind it. Cases that are not in the library are dropped, so a
 * stale mapping can never produce a dead link.
 */
const TITLE_BY_ID = new Map(caseEvidenceLibrary.map((item) => [item.id, item.title]));
const COVERED = new Map(buildCoverage().map((column) => [column.tactic.id, column.techniques]));

export const attackCoverage = {
  tactics: ATTACK_TACTICS.map((tactic, index) => ({
    id: tactic.id,
    ta: tactic.ta,
    name: tactic.name,
    short: tactic.short,
    order: index + 1,
    techniques: (COVERED.get(tactic.id) ?? [])
      .map(({ technique, caseIds }) => ({
        id: technique.id,
        name: technique.name,
        cases: caseIds
          .filter((id) => TITLE_BY_ID.has(id))
          .map((id) => ({ id, title: TITLE_BY_ID.get(id) as string })),
      }))
      .filter((technique) => technique.cases.length > 0),
  })),
  techniqueCount: coveredTechniqueCount(),
  mappedCaseCount: Object.keys(caseAttackMapping).filter((id) => TITLE_BY_ID.has(id)).length,
};
export type AttackCoverageData = typeof attackCoverage;
