/*
 * ═══ components/layout/PageShell.tsx — the FRAME of every page except home ═══
 *
 * The floating navbar, <main>, and the footer bar. (The intro loader is on
 * the home page only — app/page.tsx.)
 *   <PageShell> …page content… </PageShell>
 */

import type { ReactNode } from "react";
import SiteNav from "@/components/layout/SiteNav";
import { INTRO_ELSEWHERE_SCRIPT } from "@/lib/intro";
import FooterBar from "@/components/layout/FooterBar";

/* Page frame for every route except the home page: the floating nav, the
   page itself, and the footer bar.
   Usage:  <PageShell> …page content… </PageShell> */
export default function PageShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <>
      {/* No loader here (home page only). The script notes that the site is
          open in this tab, so going home later does not play the intro */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_ELSEWHERE_SCRIPT }} />
      <SiteNav />
      <main id="main-content" className={`relative w-full bg-background text-foreground overflow-x-clip ${className}`}>
        {children}
      </main>
      {/* Full width: the footer line runs edge to edge, on one row from lg up */}
      <footer className="relative bg-background px-6 xl:px-10 pb-12">
        <FooterBar />
      </footer>
    </>
  );
}
