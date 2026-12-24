"use client";

/*
 * The blog's case library, loaded in the browser only: its code and its data
 * (/library.json, or /ar/library.json on the Arabic blog) are fetched together,
 * once, right after the page loads. Used by app/blog/page.tsx.
 */

import dynamic from "next/dynamic";
import { useEffect } from "react";
import SectionSkeleton from "@/components/ui/SectionSkeleton";
import type { LibraryData } from "@/lib/library-data";
import { normalizePublicHref } from "@/lib/shared";
import { SECTION_ADDED } from "@/lib/perf/schedule";
import { useLang } from "@/lib/use-lang";

const load = (file: string) => dynamic(
  async () => {
    const [{ default: CaseLibrarySection }, data] = await Promise.all([
      import("@/components/blog/CaseLibrarySection"),
      fetch(normalizePublicHref(file)).then((response) => {
        if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
        return response.json() as Promise<LibraryData>;
      }),
    ]);
    return function LoadedCaseLibrary() {
      /* Tells the navbar and OffscreenAnimations that #cases is now the real section */
      useEffect(() => {
        window.dispatchEvent(new Event(SECTION_ADDED));
      }, []);
      return <CaseLibrarySection data={data} />;
    };
  },
  {
    ssr: false,
    /* id="cases" on the skeleton: /#cases links land here before the data arrives */
    loading: () => (
      <div id="cases">
        <SectionSkeleton lines={6} tall />
      </div>
    ),
  },
);

const English = load("/library.json");
const Arabic = load("/ar/library.json");

export function CaseLibrary() {
  const { ar } = useLang();
  return ar ? <Arabic /> : <English />;
}
