/*
 * The case page's dynamic import (app/blog/[slug]) — its own file, so no
 * other page receives the article's code (a page gets the code of every
 * dynamic() in the file it imports from; see components/blog/dynamic.tsx).
 */

import dynamic from "next/dynamic";

export const CaseArticle = dynamic(() => import("@/components/blog/CaseArticle"));
