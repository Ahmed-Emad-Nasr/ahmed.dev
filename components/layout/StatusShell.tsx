"use client";

/* The page frame (navbar, footer) for the 404 and error pages, as its own
   chunk: Next keeps those pages' code ready on every page, and a plain import
   made a second copy of the navbar and intro loader in the JavaScript every
   page downloads up front. Still rendered into the HTML (ssr). */

import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { LangLock } from "@/lib/use-lang";

const Shell = dynamic(() => import("@/components/layout/PageShell"));

/* locked: the 404 page is one English file shown at any address, /ar/… too */
export default function StatusShell({ locked = false, children }: { locked?: boolean; children: ReactNode }) {
  const shell = <Shell>{children}</Shell>;
  return locked ? <LangLock lang="en">{shell}</LangLock> : shell;
}
