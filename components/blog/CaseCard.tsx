"use client";

/* CaseCard — one case in the library (card view)

   ═══ components/blog/CaseCard.tsx ═══
   Shows one entry of data/cases.ts: kind, platform, severity, title, a short
   blurb (lib/case-summary.ts → blurbOf), tags/tools chips and buttons
   (read the case page, open the PDF, view screenshots, copy link).
   Every field comes from the case's entry in data/cases.ts — to change what
   a card says, edit that entry. memo() = re-renders only when its props change. */

import { memo, useCallback, useState, ViewTransition } from "react";
import Image from "next/image";
import Link from "@/components/ui/SiteLink";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  ExternalLink,
  Download,
  Images,
  ShieldAlert,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { CardEffects, TiltCard } from "@/components/ui/Motion";
import { SEVERITY_AR, getThumbnail, markLoaded, normalizePublicHref } from "@/lib/shared";
import type { PdfResource } from "@/lib/shared";
import { useCopyLink } from "@/lib/use-copy-link";
import {
  btnOutline,
  btnPrimary,
  chipAccent,
  chipNeutral,
  chipTertiary,
} from "@/components/ui/kit";
import FadeIn from "@/components/ui/FadeIn";
import { useLang } from "@/lib/use-lang";

type CaseCardProps = PdfResource & {
  index: number;
  /** First screenshot, shown as the card's cover */
  cover?: string;
  shotCount: number;
  onOpenGallery: (title: string, id: string, index?: number) => void;
};

function CaseCard({
  index,
  id,
  title,
  blurb,
  platform,
  type,
  category,
  difficulty,
  href,
  tools,
  skillsGained,
  readTime,
  date,
  verdict,
  severity,
  cover,
  shotCount,
  onOpenGallery,
}: CaseCardProps) {
  const { tr, ar, path, en } = useLang();
  const detailPath = path(`/blog/${id}`);
  const router = useRouter();
  /* Fetch this one case page the moment the visitor reaches for it (mouse
     over, finger down, keyboard focus), so it opens at once — instead of
     downloading every case on every visit */
  const warm = useCallback(() => router.prefetch(detailPath), [router, detailPath]);
  const warmProps = { onMouseEnter: warm, onTouchStart: warm, onFocus: warm };
  const [coverFailed, setCoverFailed] = useState(false);
  const { state: copyState, copy } = useCopyLink();

  const copyLink = useCallback(() => {
    void copy(`${window.location.origin}${normalizePublicHref(detailPath)}`);
  }, [detailPath, copy]);

  const shownTools = (tools ?? []).slice(0, 4);
  const moreTools = Math.max(0, (tools ?? []).length - shownTools.length);

  return (
    <FadeIn
      y={32}
      duration={0.7}
      delay={(index % 2) * 0.1}
      id={`case-${id}`}
      className="scroll-mt-28"
    >
      <TiltCard className="spotlight group relative bg-surface/60 border border-foreground/5 hover:border-primary/40 transition-colors duration-300 flex flex-col h-full overflow-hidden">
        <CardEffects index={index + 1} />

        {cover && (
          <button
            type="button"
            onClick={() => void onOpenGallery(title, id, 0)}
            className="group/shot relative block h-52 w-full overflow-hidden border-b border-foreground/5 bg-foreground/[0.04]"
            aria-label={tr(`Open ${shotCount} screenshot(s) of ${title}`, `افتح ${shotCount} من صور القضية: ${title}`)}
          >
            <Image
              src={normalizePublicHref(
                coverFailed ? cover : getThumbnail(cover),
              )}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              onLoad={markLoaded}
              onError={(e) => {
                if (coverFailed) markLoaded(e);
                else setCoverFailed(true);
              }}
              className="img-fade object-cover object-top grayscale group-hover/shot:grayscale-0 group-focus-visible/shot:grayscale-0 group-hover/shot:scale-105 transition duration-500"
            />
            {/* The picture takes its colour only when the mouse is on the picture
                itself (group/shot), not anywhere on the card */}
            <div className="absolute inset-0 bg-primary/10 mix-blend-multiply group-hover/shot:opacity-0 transition-opacity duration-300" />
            <span className="absolute bottom-3 end-3 flex items-center gap-1.5 px-2.5 py-1 bg-background/80 border border-foreground/15 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.2em] text-foreground">
              <Images size={11} className="text-accent" /> {shotCount}
            </span>
          </button>
        )}

        <div className="flex flex-col flex-1 p-8">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 bg-foreground/5 border border-foreground/10 shrink-0">
                <ShieldAlert size={18} className="text-tertiary" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[0.5625rem] uppercase tracking-[0.3em] text-tertiary truncate">
                  {type}
                  {category ? ` • ${category}` : ""}
                </div>
                <div className="font-mono text-[0.5625rem] text-foreground/60 tracking-widest mt-1 truncate">
                  {[date, readTime ? tr(`${readTime} min`, `${readTime} دقيقة`) : null, platform]
                    .filter(Boolean)
                    .join(" • ")}
                </div>
              </div>
            </div>
            {severity ? (
              <span
                className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 font-mono text-[0.5625rem] uppercase tracking-[0.2em] border ${
                  severity === "Critical"
                    ? "text-primary-ink border-primary/40 bg-primary/10"
                    : severity === "High"
                      ? "text-accent border-accent/30 bg-accent/10"
                      : "text-tertiary border-tertiary/30 bg-tertiary/10"
                }`}
                title={tr("Alert severity", "خطورة التنبيه")}
              >
                <AlertTriangle size={11} /> {ar ? SEVERITY_AR[severity] : severity}
              </span>
            ) : difficulty ? (
              <span className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 font-mono text-[0.5625rem] uppercase tracking-[0.2em] text-accent border border-accent/30 bg-accent/10">
                <AlertTriangle size={11} /> {difficulty}
              </span>
            ) : null}
          </div>

          <h3 className="font-display text-xl md:text-lg lg:text-2xl font-black uppercase tracking-tight text-foreground mb-3 leading-tight">
            <Link
              href={detailPath}
              {...warmProps}
              className="hover:text-primary-ink transition-colors duration-300"
            >
              {/* Same name as the case page's title: opening the case, this
                  title glides into place as the page's heading */}
              <ViewTransition name={`case-title-${id}`}>
                <span>{title}</span>
              </ViewTransition>
            </Link>
          </h3>
          {verdict && (
            <p className="mb-3 flex items-start gap-2 font-mono text-[0.625rem] uppercase tracking-[0.15em] text-primary-ink">
              <span
                className="mt-1 h-1.5 w-1.5 shrink-0 bg-primary"
                aria-hidden="true"
              />
              <span>{verdict}</span>
            </p>
          )}
          {blurb && <p className="text-sm text-foreground/60 font-light leading-relaxed mb-5 line-clamp-3" {...en(blurb)}>{blurb}</p>}

          {shownTools.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {shownTools.map((t) => (
                <span key={t} className={chipTertiary}>
                  {t}
                </span>
              ))}
              {moreTools > 0 && (
                <span className={chipNeutral}>+{moreTools}</span>
              )}
            </div>
          )}
          {skillsGained && skillsGained.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {skillsGained.slice(0, 3).map((s) => (
                <span key={s} className={chipAccent}>
                  {s}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-3 mt-auto pt-5 border-t border-foreground/5">
            <Link href={detailPath} {...warmProps} className={btnPrimary}>
              {tr("Read the case", "اقرأ القضية")} <ArrowRight size={13} />
            </Link>
            {href && (
              <>
                <a
                  href={normalizePublicHref(href)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={btnOutline}
                >
                  <ExternalLink size={13} /> PDF
                </a>
                <a
                  href={normalizePublicHref(href)}
                  download
                  className={btnOutline}
                  aria-label={tr(`Download the PDF of ${title}`, `حمّل ملف PDF: ${title}`)}
                >
                  <Download size={13} />
                </a>
              </>
            )}
            <button
              type="button"
              onClick={copyLink}
              className={`${btnOutline} min-w-[9.5rem] justify-center`}
              aria-label={tr(`Copy link to ${title}`, `انسخ رابط: ${title}`)}
            >
              {copyState === "done" ? (
                <Check size={13} className="text-accent" />
              ) : (
                <Copy size={13} />
              )}
              <span aria-live="polite">
                {copyState === "done"
                  ? tr("Copied", "تم النسخ")
                  : copyState === "error"
                    ? tr("Failed", "تعذّر النسخ")
                    : tr("Copy link", "انسخ الرابط")}
              </span>
            </button>
          </div>
        </div>
      </TiltCard>
    </FadeIn>
  );
}

export default memo(CaseCard);
