/*
 * ═══ components/labs/LabSection.tsx — one lab on /labs ═══
 * Title + numbers, "How it works" in four steps, the diagram (LabDiagram),
 * the toolbox and the links. Everything comes from one entry of data/labs.ts.
 * A server component: only the diagram's packet wrapper and the counters
 * send any script.
 */

import Link from "@/components/ui/SiteLink";
import { ArrowUpRight } from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";
import CounterChip from "@/components/ui/CounterChip";
import FadeIn from "@/components/ui/FadeIn";
import { PlainNotes } from "@/components/ui/kit";
import { Github, Youtube } from "@/components/ui/BrandIcons";
import LabDiagram, { LAB_TONE } from "@/components/labs/LabDiagram";
import type { Lab } from "@/data/labs";
import { labInLang } from "@/lib/labs";
import { getT, localized } from "@/lib/lang-server";

const LINK_CLASS =
  "inline-flex items-center gap-2 px-4 py-2.5 border border-foreground/15 text-foreground/70 font-mono text-[0.625rem] uppercase tracking-[0.2em] hover:border-primary hover:text-foreground transition-colors";

export default function LabSection({ lab: english }: { lab: Lab }) {
  const tr = getT();
  const lab = labInLang(english);
  const headingId = `lab-${lab.id}-heading`;
  return (
    <section id={`lab-${lab.id}`} aria-labelledby={headingId} className="lab-section relative py-20 md:py-28 px-6 md:px-20 bg-background overflow-hidden border-t border-foreground/10">
      <div className="max-w-7xl mx-auto relative z-10">
        <SectionHeader
          id={headingId}
          eyebrow={lab.eyebrow}
          titleA={lab.titleA}
          titleB={lab.titleB}
          description={lab.summary}
          aside={lab.stats.length ? <CounterChip stats={[...lab.stats]} /> : undefined}
        />

        <PlainNotes title={tr("How it works", "كيف يعمل")} items={lab.steps} />

        {/* Scrolls sideways on narrow screens — focusable so keyboard users
            can scroll it too (arrow keys) */}
        <FadeIn
          as="figure"
          y={30}
          duration={0.8}
          className="relative border border-foreground/10 bg-surface/40 p-4 md:p-8 overflow-x-auto"
          tabIndex={0}
          /* The diagram reads left to right in both languages, so its scroll
             starts at its left end; the words around it are Arabic again */
          dir="ltr"
          aria-labelledby={`lab-${lab.id}-title`}
        >
          <LabDiagram lab={lab} />
          <p dir={tr("ltr", "rtl")} className="md:hidden mt-3 font-mono text-[0.5625rem] uppercase tracking-[0.25em] text-primary-ink flex items-center gap-2" aria-hidden="true">
            {tr("Swipe for the full lab", "اسحب لترى المختبر كاملًا")} <span className="inline-block soft-pulse">→</span>
          </p>
          <figcaption dir={tr("ltr", "rtl")} className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[0.5625rem] uppercase tracking-[0.25em] text-foreground/60">
            {lab.diagram.legend.map((item) => (
              <span key={item.label} className="flex items-center gap-2">
                <span className="h-[2px] w-5" style={{ background: LAB_TONE[item.tone] }} /> {item.label}
              </span>
            ))}
          </figcaption>
        </FadeIn>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-10">
          {/* The toolbox, by job */}
          <FadeIn y={20}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-2 h-2 bg-primary" aria-hidden="true" />
              <h3 className="font-mono text-[0.5625rem] uppercase tracking-[0.3em] text-foreground/60">{tr("Toolbox", "الأدوات")}</h3>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              {lab.tools.map((g) => (
                <div key={g.group}>
                  <dt className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.2em] text-primary-ink">{localized(g.group)}</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {g.items.map((t) => (
                      <span key={t} className="px-2 py-1 border border-foreground/10 bg-surface/40 font-mono text-[0.625rem] text-foreground/70">
                        {t}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </FadeIn>

          {lab.links.length > 0 && (
            <FadeIn y={20} className="flex flex-col gap-2 lg:min-w-56">
              {lab.links.map((l) =>
                l.kind === "case" ? (
                  <Link key={l.href} href={l.href} className={LINK_CLASS}>
                    <ArrowUpRight size={13} aria-hidden="true" /> {l.label}
                  </Link>
                ) : (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                    {l.kind === "github" ? <Github size={13} aria-hidden="true" /> : <Youtube size={13} aria-hidden="true" />} {l.label}
                  </a>
                ),
              )}
            </FadeIn>
          )}
        </div>
      </div>
    </section>
  );
}
