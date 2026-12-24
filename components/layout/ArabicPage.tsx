/*
 * ═══ components/layout/ArabicPage.tsx — one Arabic page: the frame + its search data ═══
 *
 * Every page in app/ar is three short parts:
 *   import BlogPage from "@/app/blog/page";                  the English page itself
 *   export const metadata = arabicMetadata({ … });           its Arabic title, description …
 *   export default () => <ArabicPage {...PAGE}><BlogPage /></ArabicPage>;
 *
 * The visible words are not here: they sit beside the English ones in each
 * component (tr("English", "العربية")) and in data/ar/*.json (lib/i18n.ts
 * explains the whole system). The structured data stays small on purpose:
 * the full description of a case, a course or a certificate is on the
 * English page, and this one says it is its translation.
 */

import type { Metadata } from "next";
import type { ReactNode } from "react";
import ArabicFrame from "@/components/layout/ArabicFrame";
import { localPath } from "@/lib/i18n";
import type { ShareImage } from "@/lib/og";
import { pageMetadata } from "@/lib/page-meta";
import { KEYWORDS, PERSON_REF, WEBSITE_ID, breadcrumbs, jsonLd, pageKeywords } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export type ArabicPageInfo = {
  /** The ENGLISH address: "/blog" (the Arabic one is worked out from it) */
  path: string;
  title: string;
  description: string;
  /** Between the home page and this one: [["المدونة", "/blog"], …] */
  trail?: readonly (readonly [name: string, path: string])[];
  /** This page's name at the end of the breadcrumb (default: the title) */
  name?: string;
};

export function arabicMetadata({ path, title, description, keywords = [], share, type }: ArabicPageInfo & { keywords?: string[]; share: ShareImage; type?: "website" | "article" }): Metadata {
  return pageMetadata({
    title,
    description,
    path: localPath("ar", path),
    keywords: pageKeywords(keywords, KEYWORDS.siteAr),
    share,
    type,
  });
}

export default function ArabicPage({ path, title, description, trail = [], name = title, children }: ArabicPageInfo & { children: ReactNode }) {
  const url = absoluteUrl(localPath("ar", path));
  const ld = jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: "ar",
        isPartOf: { "@id": WEBSITE_ID },
        about: PERSON_REF,
        author: PERSON_REF,
        translationOfWork: { "@type": "WebPage", "@id": absoluteUrl(path), inLanguage: "en" },
      },
      ...(path === "/"
        ? []
        : [breadcrumbs([["أحمد عماد نصر", absoluteUrl("/ar")], ...trail.map(([n, p]) => [n, absoluteUrl(localPath("ar", p))] as const), [name, url]])]),
    ],
  });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <ArabicFrame>{children}</ArabicFrame>
    </>
  );
}
