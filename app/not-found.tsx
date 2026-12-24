/* The 404 page (GitHub Pages serves it for any unknown path): ways to continue, no dead end

   ═══ app/not-found.tsx — the 404 PAGE ═══
   Built into out/404.html; GitHub Pages shows it for any URL that doesn't
   exist. HOW TO EDIT:
     • the buttons → the <nav> below (home / case library / CV PDF),
     • the 3 suggested cases → the first three of the case library's
       "Recommended" order (lib/library-data.ts),
     • the wording → the <h1> and <p> below.
   */

import Link from "@/components/ui/SiteLink";
import type { Metadata } from "next";
import { libraryData } from "@/lib/library-data";
import { summarize } from "@/lib/site";
import { CV_PDF_HREF, normalizePublicHref } from "@/lib/shared";
import { BookOpen, Briefcase, Code2, Crosshair, FileText, FolderSearch, GraduationCap, Handshake, Home, Images, Mail, PlayCircle, Users } from "lucide-react";
import StatusShell from "@/components/layout/StatusShell";
import {
  ctaPrimary, ctaSecondary,
  statusActions, statusCode, statusInner, statusLede, statusPage, statusReport, statusTitle,
} from "@/components/ui/kit";

export const metadata: Metadata = {
  title: "Page not found",
  /* robots: null — Next already adds <meta name="robots" content="noindex">
     to the 404 page. Setting our own made a second tag, and leaving it out
     would inherit the layout's "index, follow"; null clears the inherited one */
  robots: null,
  /* No canonical: the layout's "/" would tell crawlers this 404 is the home page */
  alternates: { canonical: null },
};

/* Every main part of the site, one click away */
const SECTIONS = [
  { href: "/#work", label: "Projects", icon: Code2 },
  { href: "/#services", label: "Services", icon: Handshake },
  { href: "/#experience", label: "Experience", icon: Briefcase },
  { href: "/blog", label: "Blog & cases", icon: BookOpen },
  { href: "/attack", label: "MITRE ATT&CK", icon: Crosshair },
  { href: "/videos", label: "Videos", icon: PlayCircle },
  { href: "/teaching", label: "Teaching", icon: GraduationCap },
  { href: "/training", label: "Training for teams", icon: Users },
  { href: "/gallery", label: "Certificates", icon: Images },
  { href: "/#contact", label: "Contact", icon: Mail },
];

/* The first 3 cases the library recommends (featured case, then the
   strongest investigations) */
const SUGGESTIONS = libraryData.cases.slice(0, 3).map((item) => ({
  id: item.id,
  label: item.title,
  why: summarize(item.verdict ?? item.description ?? item.category ?? "", 120),
}));

export default function NotFound() {
  return (
    <StatusShell locked>
      <section className={statusPage}>
        <div className={statusInner}>
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-[2px] bg-primary" aria-hidden="true" />
            <span className="text-primary-ink text-[0.6875rem] font-mono font-bold tracking-[0.35em] uppercase">Page not found</span>
          </div>
          <p className={statusCode} aria-hidden="true">404</p>
          <p className="font-mono text-[0.6875rem] font-bold uppercase tracking-[0.3em] text-tertiary" aria-hidden="true">ERR 404 // SIGNAL LOST</p>

          <h1 className={statusTitle}>This page doesn&apos;t <span className="text-primary italic">exist.</span></h1>
          <p className={statusLede}>
            Nothing is broken on your side. The link you followed is old, or
            the address has a typo. Pick where to go next:
          </p>
          {/* One file for both languages: GitHub Pages shows it for /ar/… addresses too */}
          <p lang="ar" dir="rtl" className="mb-10 max-w-2xl border-s-2 border-primary ps-4 text-base leading-loose text-foreground/70">
            هذه الصفحة غير موجودة: الرابط قديم أو العنوان فيه خطأ.{" "}
            <Link href="/ar" className="text-primary-ink underline underline-offset-4">الصفحة الرئيسية بالعربية</Link>
            {" · "}
            <Link href="/ar/blog" className="text-primary-ink underline underline-offset-4">مكتبة القضايا</Link>
          </p>

          <nav className={statusActions} aria-label="Main destinations">
            <Link href="/" className={ctaPrimary}>
              <Home size={16} /> Go to the home page
            </Link>
            <Link href="/blog#cases" className={ctaSecondary}>
              <FolderSearch size={14} className="text-primary-ink" /> Browse the cases
            </Link>
            <a href={normalizePublicHref(CV_PDF_HREF)} target="_blank" rel="noopener noreferrer" className={ctaSecondary}>
              <FileText size={14} className="text-primary-ink" /> Read my CV (PDF)
            </a>
          </nav>

          <section aria-labelledby="nf-sections" className="mb-14">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-6 h-[2px] bg-primary" aria-hidden="true" />
              <h2 id="nf-sections" className="font-mono text-[0.625rem] text-primary-ink tracking-[0.35em] uppercase font-bold">
                Or jump to a section
              </h2>
            </div>
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {SECTIONS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex h-full items-center gap-3 border border-foreground/10 bg-surface/60 px-4 py-3 font-mono text-[0.625rem] font-bold uppercase tracking-[0.18em] text-foreground/75 hover:border-primary/50 hover:text-foreground transition-colors duration-300"
                  >
                    <Icon size={14} className="shrink-0 text-primary-ink" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {SUGGESTIONS.length > 0 && (
            <section aria-labelledby="nf-suggest">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-6 h-[2px] bg-primary" aria-hidden="true" />
                <h2 id="nf-suggest" className="font-mono text-[0.625rem] text-primary-ink tracking-[0.35em] uppercase font-bold">
                  Or read one of these first
                </h2>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {SUGGESTIONS.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      href={`/blog/${entry.id}`}
                      className="group spotlight relative flex h-full flex-col bg-surface/60 border border-foreground/5 p-6 hover:border-primary/40 transition-colors duration-300"
                    >
                      <span className="font-display text-lg font-black uppercase tracking-tight text-foreground group-hover:text-primary transition-colors duration-300 mb-3">
                        {entry.label}
                      </span>
                      <span className="text-sm text-foreground/60 font-light leading-relaxed">{entry.why}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className={statusReport}>
            Landed here from a link on this site?{" "}
            <a href="mailto:ahmed.em.nasr@gmail.com?subject=Broken%20link%20on%20portfolio">Tell me which one</a>{" "}
            and I&apos;ll fix it.
          </p>
        </div>
      </section>
    </StatusShell>
  );
}
