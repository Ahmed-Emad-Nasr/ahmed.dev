/*
 * The home page's dynamic imports — as on Sensei-Dev, this file is NOT a
 * client module: the sections stay Server Components, rendered into the
 * page's HTML on the server, so their code and the data they read (cases,
 * experience …) never ship to the browser as JavaScript. Only the
 * sections that are client components themselves ("use client" at their
 * top: hero, projects, contact …) send code, each in its own chunk.
 *
 * `dynamic(() => import(path), { loading })`:
 *   • import(path)  → that component becomes a separate JS file (chunk).
 *   • loading       → the grey skeleton shown while that file downloads
 *                     (components/ui/SectionSkeleton.tsx; `lines` = how many
 *                     grey bars, `tall` = taller placeholder).
 *   • ssr: false is not allowed here (server module): browser-only parts go
 *     in components/home/client-only.tsx.
 *
 * ONE FILE PER PAGE: a page's server code imports every dynamic() in the
 * file it imports from, and the build then ships ALL their client code to
 * that page — /teaching downloaded the hero and the experience timeline,
 * the home page the whole case-page article (~100 KB together) because they
 * shared these files. So each file lists what one page draws, nothing more.
 *
 * HOW TO ADD a home section: add one line here, e.g.
 *   export const MySection = dynamic(() => import("@/components/home/MySection"),
 *     { loading: () => <SectionSkeleton lines={3} /> });
 * then import { MySection } from "@/components/home/dynamic" in app/page.tsx
 * and put <MySection /> where it should appear.
 */

import dynamic from "next/dynamic";
import SectionSkeleton from "@/components/ui/SectionSkeleton";

/* ── Split per section ── */
export const HeroSection = dynamic(() => import("@/components/home/HeroSection"));
export const WorkShowcase = dynamic(() => import("@/components/home/WorkShowcase"), { loading: () => <SectionSkeleton lines={2} /> });
export const ExperienceTimeline = dynamic(() => import("@/components/home/ExperienceTimeline"), { loading: () => <SectionSkeleton lines={3} tall /> });
/* The sections from Sensei-Dev's layout (data/about.ts) */
export const ToolsSection = dynamic(() => import("@/components/home/ToolsSection"), { loading: () => <SectionSkeleton lines={2} /> });
export const ContactFooter = dynamic(() => import("@/components/layout/ContactFooter"), { loading: () => <SectionSkeleton lines={2} /> });
export const ContributionsGrid = dynamic(() => import("@/components/home/ContributionsGrid"), { loading: () => <SectionSkeleton lines={3} /> });
