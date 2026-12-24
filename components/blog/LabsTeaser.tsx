/*
 * ═══ components/blog/LabsTeaser.tsx — the home labs, in short, on /blog ═══
 * The SOC lab diagram moved to its own page with every other lab (/labs).
 * Here: one line per lab, each opening its diagram there.
 */

import Link from "@/components/ui/SiteLink";
import { ArrowUpRight } from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";
import FadeIn from "@/components/ui/FadeIn";
import { LABS } from "@/data/labs";
import { labInLang } from "@/lib/labs";
import { getT } from "@/lib/lang-server";

export default function LabsTeaser() {
  const tr = getT();
  return (
    <section id="labs-teaser" aria-labelledby="labs-teaser-title" className="relative py-24 md:py-32 px-6 md:px-20 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <SectionHeader
          id="labs-teaser-title"
          eyebrow={tr("Home Labs // Where it is tested", "مختبرات منزلية // أين أختبر")}
          japanese="道場"
          titleA={tr("The", "مختبراتي")}
          titleB={tr("Home Labs.", "المنزلية.")}
          description={tr("Most of the cases above were tested in labs I built at home. Each one has its own diagram on the labs page.", "معظم القضايا أعلاه اختُبرت في مختبرات بنيتها في المنزل. لكل مختبر مخططه في صفحة المختبرات.")}
        />
        <FadeIn y={20} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-foreground/10 border border-foreground/10">
          {LABS.map(labInLang).map((lab, i) => (
            <Link
              key={lab.id}
              href={`/labs#lab-${lab.id}`}
              className="group spotlight flex flex-col gap-2 bg-background px-6 py-6 hover:bg-surface/60 transition-colors"
            >
              <span className="flex items-center justify-between font-mono text-[0.625rem] font-bold tabular-nums text-primary-ink">
                {String(i + 1).padStart(2, "0")}
                <ArrowUpRight size={14} className="text-foreground/40 group-hover:text-primary-ink transition-colors" aria-hidden="true" />
              </span>
              <span className="font-display text-base font-black uppercase tracking-tight text-foreground">
                {lab.titleA} {lab.titleB.replace(/\.$/, "")}
              </span>
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.2em] text-foreground/60">{lab.eyebrow.split("// ")[1]}</span>
            </Link>
          ))}
        </FadeIn>
        <Link
          href="/labs"
          className="mt-8 inline-flex items-center gap-2 px-5 py-3 border border-primary/40 text-primary-ink font-mono text-[0.625rem] font-bold uppercase tracking-[0.25em] hover:bg-primary/10 transition-colors"
        >
          {tr("See every lab", "كل المختبرات")} <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
