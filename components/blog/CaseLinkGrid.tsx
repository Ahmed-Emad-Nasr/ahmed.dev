/*
 * ═══ components/blog/CaseLinkGrid.tsx — a grid of cases that open their page ═══
 *
 * Used by the collection pages (/attack/<T-id>, /writeups/<platform>): each
 * card is a link to /blog/<case-id> with its cover, date, category, title,
 * a two-line blurb and the platform / difficulty. Long lists show 9 at a
 * time behind the site's "Show more" button.
 *
 * Server component: it gets the cases ready-made from the page.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Link from "@/components/ui/SiteLink";
import FadeIn from "@/components/ui/FadeIn";
import ShowMore from "@/components/ui/ShowMore";
import { chipNeutral, chipTertiary } from "@/components/ui/kit";
import { blurbOf, parseCaseSummary } from "@/lib/case-summary";
import { stillEnglish } from "@/lib/i18n";
import { getLang, getT, localized } from "@/lib/lang-server";
import { formatDate, getThumbnail, normalizePublicHref, type CaseEvidence } from "@/lib/shared";

/* The small cover (npm run thumbs) when it exists, else the full image */
const cover = (image: string) => {
  const thumb = getThumbnail(image);
  return normalizePublicHref(existsSync(join(process.cwd(), "public", thumb)) ? thumb : image);
};

export default function CaseLinkGrid({ cases, label }: { cases: readonly CaseEvidence[]; label?: string }) {
  const tr = getT();
  return (
    <ShowMore as="ul" first={9} step={9} label={label ?? tr("Show more cases", "عرض قضايا أكثر")} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {cases.map((c, i) => {
        const blurb = blurbOf(localized(parseCaseSummary(c.description)));
        return (
        <FadeIn as="li" key={c.id} y={24} duration={0.65} delay={(i % 3) * 0.08} className="flex">
          <Link
            href={`/blog/${c.id}`}
            className="group spotlight relative flex w-full flex-col bg-surface/60 border border-foreground/5 hover:border-primary/40 transition-colors duration-300 overflow-hidden"
          >
            {c.image && (
              <span className="group/shot relative block aspect-video overflow-hidden bg-surface">
                <Image
                  src={cover(c.image)}
                  alt=""
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-top grayscale group-hover/shot:grayscale-0 group-hover/shot:scale-105 transition duration-500"
                />
              </span>
            )}
            <span className="flex flex-1 flex-col p-6">
              <span className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.625rem] uppercase tracking-[0.25em] text-tertiary">
                <span>{localized(c.category)}</span>
                <time dateTime={c.date}>{formatDate(c.date, getLang())}</time>
              </span>
              <span className="mt-3 font-display text-lg font-black uppercase tracking-tight leading-tight text-foreground group-hover:text-primary-ink transition-colors duration-300">
                {localized(c.title)}
              </span>
              <span className="mt-3 text-sm text-foreground/60 font-light leading-relaxed line-clamp-3" {...stillEnglish(getLang(), blurb)}>
                {blurb}
              </span>
              <span className="mt-auto pt-5 flex flex-wrap gap-2">
                <span className={chipTertiary}>{c.platform}</span>
                <span className={chipNeutral}>{localized(c.difficulty)}</span>
              </span>
            </span>
          </Link>
        </FadeIn>
        );
      })}
    </ShowMore>
  );
}
