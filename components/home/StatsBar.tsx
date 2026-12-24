import Link from "@/components/ui/SiteLink";
import { CountUp } from "@/components/ui/CountUp";
import type { Stat } from "@/data/types";
import FadeIn from "@/components/ui/FadeIn";
import { getT } from "@/lib/lang-server";

/* Every number comes from the data (cases.ts, certifications.ts) or the CV —
   computed on the server (live-copy.ts) and passed in, so the case data
   itself never ships to the browser. */

/* ═══ components/home/StatsBar.tsx — the 4 big numbers under the hero ═══
   Each tile counts up from 0 (CountUp) and links somewhere. The numbers,
   labels, Japanese words and links are LIVE_COPY.stats in data/live-copy.ts —
   edit them there. 4 tiles = 2 columns on phones, 4 on desktop
   (grid-cols-2 lg:grid-cols-4 below). */
/* Sits right under the hero and tucks 8px into it (-mt-2), as in Sensei-Dev. */
export default function StatsBar({ stats }: { stats: Stat[] }) {
  const tr = getT();
  return (
    <section aria-label={tr("Highlights", "أبرز الأرقام")} className="relative px-6 md:px-20 bg-background">
      <div className="max-w-7xl mx-auto -mt-2 grid grid-cols-2 lg:grid-cols-4 border border-foreground/10 bg-surface/50 divide-x divide-foreground/5 divide-y lg:divide-y-0">
        {stats.map((s, i) => (
          /* A next/link inside the fade (FadeIn renders a plain tag): the
             tile opens its page inside the site, not as a fresh page load */
          <FadeIn y={16} duration={0.55} delay={i * 0.07} key={s.label} className="flex">
          <Link
            href={s.href ?? "/"}
            className="group relative w-full px-6 py-5 flex items-center gap-4 overflow-hidden hover:bg-foreground/[0.03] transition-colors duration-300"
          >
            <span className="absolute bottom-0 start-0 h-[2px] w-full origin-left rtl:origin-right scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />
            <span className="font-mono text-xl md:text-2xl font-black text-accent tabular-nums">
              <CountUp target={s.target} suffix={s.suffix} />
            </span>
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.25em] text-foreground/60">{s.label}</span>
            <span className="ms-auto font-mono text-xs text-foreground/20 group-hover:text-accent transition duration-300 group-hover:translate-x-[1.7px]" aria-hidden="true">→</span>
          </Link>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
