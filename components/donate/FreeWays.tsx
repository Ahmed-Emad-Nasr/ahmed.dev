/* The "free ways to help" cards of the donate pages (EN and AR): one list in, one grid out. */

import Link from "@/components/ui/SiteLink";
import type { LucideIcon } from "lucide-react";
import FadeIn from "@/components/ui/FadeIn";
import CornerMarks from "@/components/ui/CornerMarks";
import IconTile from "@/components/ui/IconTile";

export type FreeWay = {
  icon: LucideIcon; title: string; text: string; href: string; external: boolean; cta: string;
  /** More links of the same card (e.g. a second share network) */
  extra?: readonly { label: string; href: string }[];
};

const linkClass =
  "inline-flex min-h-11 items-center font-mono text-[0.6875rem] font-bold uppercase tracking-[0.15em] text-primary-ink underline-offset-4 hover:underline";

export default function FreeWays({ heading, items }: { heading: string; items: readonly FreeWay[] }) {
  return (
    <>
      <h2 id="free-ways-title" className="mb-6 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-foreground/70">
        {heading}
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(16rem,100%),1fr))] gap-4">
        {items.map((w, i) => (
          <li key={w.title} className="relative">
            <FadeIn y={24} duration={0.6} delay={(i % 3) * 0.08} className="relative flex h-full flex-col gap-4 border border-foreground/10 bg-surface/60 p-6">
              <CornerMarks />
              <IconTile icon={w.icon} />
              <h3 className="font-display text-xl font-black uppercase tracking-tight text-foreground">{w.title}</h3>
              <p className="font-mono text-[0.6875rem] leading-relaxed tracking-wider text-foreground/70">{w.text}</p>
              <div className="mt-auto flex flex-col">
                {w.external ? (
                  <a href={w.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {w.cta}
                  </a>
                ) : (
                  <Link href={w.href} className={linkClass}>
                    {w.cta}
                  </Link>
                )}
                {w.extra?.map((x) => (
                  <a key={x.href} href={x.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {x.label}
                  </a>
                ))}
              </div>
            </FadeIn>
          </li>
        ))}
      </ul>
    </>
  );
}
