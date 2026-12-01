/*
 * ═══ components/blog/dynamic.tsx — the blog's CODE-SPLITTING list ═══
 *
 * The blog's dynamic imports. As on Sensei-Dev this is NOT a client module:
 * sections stay Server Components, rendered into the HTML on the server, so
 * their code and data never ship as JavaScript (only the ones that are
 * "use client" themselves send code, each in its own chunk).
 *
 * The one exception is the case library: its data (the cases, /library.json)
 * is too big for the HTML, so it is fetched in the browser right after the
 * page loads — components/blog/CaseLibraryLoader.tsx (a client module, since
 * it renders in the browser only). Until it arrives, a skeleton holds #cases
 * so links to it work.
 *
 * HOW TO ADD a blog section:
 *   export const MyThing = dynamic(() => import("@/components/blog/MyThing"),
 *     { loading: () => <SectionSkeleton lines={3} /> });
 * then use <MyThing /> in app/blog/page.tsx.
 *
 * ONE FILE PER PAGE: a page's server code imports every dynamic() in the
 * file it imports from, and the build then ships ALL their client code to
 * that page — /teaching downloaded the hero and the experience timeline,
 * the home page the whole case-page article (~100 KB together) because they
 * shared these files. So each file lists what one page draws, nothing more.
 *
 * (The case page's article is in components/blog/case-dynamic.tsx.)
 */

import dynamic from "next/dynamic";
import SectionSkeleton from "@/components/ui/SectionSkeleton";

export const AreaIntro = dynamic(() => import("@/components/ui/AreaIntro"));
export const LabsTeaser = dynamic(() => import("@/components/blog/LabsTeaser"), {
  loading: () => <SectionSkeleton lines={2} />,
});
export const AttackCoverage = dynamic(() => import("@/components/blog/AttackCoverage"), {
  loading: () => <SectionSkeleton lines={3} tall />,
});
export const DetectionLibrary = dynamic(() => import("@/components/blog/DetectionLibrary"), {
  loading: () => <SectionSkeleton lines={3} />,
});
export const TriageChallenge = dynamic(() => import("@/components/blog/TriageChallenge"), {
  loading: () => <SectionSkeleton lines={2} />,
});
