import { PROFILE } from "@/data/profile";
import { CountUp } from "@/components/ui/CountUp";
import type { ContributionStats } from "@/lib/api/contributions";
import FadeIn from "@/components/ui/FadeIn";
import { useLang } from "@/lib/use-lang";

/* ═══ components/home/ContributionGraph.tsx — the year of GitHub squares ═══
   Draws what lib/api/contributions.ts read at build time. Each day is a small square;
   its colour depends on the day's level (0 = none … 4 = most), picked from
   LEVEL_BG below — change those classes to recolour the graph. */
const LEVEL_BG = [
  "bg-foreground/[0.06]",
  "bg-accent/25",
  "bg-accent/50",
  "bg-accent/75",
  "bg-accent",
];

/**
 * Year contribution graph (presentational — the data is read at build time
 * and shared with the section header's total).
 * Graph | empty notice | error notice with a profile link.
 */
export function ContributionGraph({ stats }: { stats: ContributionStats }) {
  const { tr } = useLang();
  const { status, days, total, asOf } = stats;
  const username = PROFILE.contact.github;

  if (status === "error" || status === "empty") {
    return (
      <div className="flex items-center border border-foreground/10 bg-surface/60 px-6 py-5 font-mono text-xs text-foreground/60">
        <p>
          {status === "error" ? tr("Contribution graph unavailable — ", "تعذّر عرض رسم المساهمات — ") : tr("No recent activity to draw — ", "لا يوجد نشاط حديث لعرضه — ")}
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-ink underline underline-offset-4 decoration-primary/50 hover:decoration-primary"
          >
            {tr("see the profile on GitHub", "افتح الحساب على GitHub")}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <FadeIn y={24} duration={0.65}
      className="border border-foreground/10 bg-surface/60 p-6"
    >
      <div className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="font-mono text-2xl font-black text-accent tabular-nums">
          <CountUp target={total} />
        </span>
        <span className="font-mono text-[0.625rem] uppercase tracking-[0.3em] text-foreground/60">
          {tr("contributions in the last year", "مساهمة خلال آخر سنة")}
        </span>
        <span className="ms-auto font-mono text-[0.5625rem] uppercase tracking-[0.25em] text-foreground/60">
          {tr("as of", "حتى")} <time dateTime={asOf}>{asOf}</time>
        </span>
      </div>
      <div
        className="overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch]"
        tabIndex={0}
        aria-label={tr("GitHub contribution activity", "نشاط المساهمات على GitHub")}
      >
        <div className="relative">
          <div
            className="grid min-w-[560px] grid-flow-col grid-rows-7 gap-1"
            role="img"
            aria-label={tr(`${total} contributions in the last year`, `${total} مساهمة خلال آخر سنة`)}
          >
            {days.map((d, i) => (
              <div
                key={d.date}
                title={tr(`${d.date}: ${d.count} contribution${d.count === 1 ? "" : "s"}`, `${d.date}: ${d.count} مساهمة`)}
                className={`h-3 w-3 ${LEVEL_BG[Math.min(4, Math.max(0, d.level))] ?? LEVEL_BG[0]}`}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[0.5625rem] text-foreground/60">
        <span>{tr("Less", "أقل")}</span>
        {LEVEL_BG.map((bg, i) => (
          <span key={i} className={`h-2.5 w-2.5 ${bg}`} />
        ))}
        <span>{tr("More", "أكثر")}</span>
      </div>
    </FadeIn>
  );
}
