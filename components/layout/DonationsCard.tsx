"use client";

/*
 * ═══ components/layout/DonationsCard.tsx — DONATIONS, full width under the contact section ═══
 *
 * Above the card: a Japanese saying and an ayah (components/ui/Epigraph.tsx,
 * words in data/epigraphs.ts). The card has the contact form's look (surface,
 * corner brackets, red eyebrow line, display title) and one row per way to
 * donate, from data/donations.ts, laid out as a grid of small cards (as many
 * per line as fit): an icon tile, the name, the copyable value and / or an
 * Open link. Nothing is drawn when no method is listed there.
 */

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Coffee,
  Copy,
  CreditCard,
  Heart,
  HandHeart,
  Landmark,
  Smartphone,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { DONATIONS_COPY, DONATIONS_COPY_AR, DONATION_METHODS, type DonationIcon } from "@/data/donations";
import { normalizePublicHref } from "@/lib/shared";
import { DONATIONS_EPIGRAPH } from "@/data/epigraphs";
import { useCopyLink } from "@/lib/use-copy-link";
import FadeIn from "@/components/ui/FadeIn";
import CornerMarks from "@/components/ui/CornerMarks";
import Epigraph from "@/components/ui/Epigraph";
import IconTile from "@/components/ui/IconTile";

const ICONS: Record<DonationIcon, LucideIcon> = {
  coffee: Coffee,
  wallet: Wallet,
  phone: Smartphone,
  card: CreditCard,
  bank: Landmark,
  heart: Heart,
  zap: Zap,
};

const rowButton =
  "flex items-center gap-2 px-3.5 py-2.5 border font-mono text-[0.625rem] font-bold uppercase tracking-[0.15em] transition-colors duration-300";

export default function DonationsCard({ lang = "en" }: { lang?: "en" | "ar" }) {
  const ar = lang === "ar";
  const words = ar ? DONATIONS_COPY_AR : { ...DONATIONS_COPY, copy: "Copy", copied: "Copied", failed: "Copy failed", open: "Open", qr: "QR code" };
  const { state, copy } = useCopyLink();
  /* which row the last Copy belongs to (one shared clipboard state) */
  const [copiedId, setCopiedId] = useState("");

  const methods = DONATION_METHODS.filter((m) => m.value || m.href);
  if (!methods.length) return null;

  return (
    <div id="donations" className="mt-16 flex scroll-mt-28 flex-col gap-4 md:mt-24">
      <FadeIn y={24} duration={0.7}>
        <Epigraph data={DONATIONS_EPIGRAPH} />
      </FadeIn>

      <FadeIn y={40} duration={0.8} className="relative bg-surface/60 border border-foreground/5 p-8 md:p-12 group">
        <CornerMarks />

        {/* Background icon */}
        <div className="absolute top-4 end-4 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity pointer-events-none" aria-hidden="true">
          <HandHeart size={110} className="text-primary-ink" />
        </div>

        <div className="group/row mb-8 flex items-start gap-4 border-b border-foreground/10 pb-6">
          <IconTile icon={HandHeart} size="lg" />
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className="h-[2px] w-6 bg-primary" aria-hidden="true" />
              <span className="font-mono text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-primary-ink">{words.eyebrow}</span>
            </div>
            <h3 className="mb-3 font-display text-3xl font-black uppercase tracking-tight text-foreground">{words.title}</h3>
            <p className="max-w-xl font-mono text-[0.6875rem] leading-relaxed tracking-wider text-foreground/60">{words.text}</p>
          </div>
        </div>

        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(18rem,100%),1fr))] gap-4">
          {methods.map((m) => {
            const copied = copiedId === m.id;
            return (
              <li
                key={m.id}
                className="group/row relative flex flex-col gap-4 overflow-hidden border border-foreground/10 bg-foreground/[0.03] p-5 transition-colors duration-300 hover:border-primary/40"
              >
                {/* a thin red bar that grows on hover */}
                <span className="absolute inset-y-0 start-0 w-[2px] origin-center scale-y-0 bg-primary transition-transform duration-300 group-hover/row:scale-y-100" aria-hidden="true" />
                <div className="flex items-center gap-4">
                  <IconTile icon={ICONS[m.icon]} />
                  <div className="min-w-0">
                    <p className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.2em] text-foreground/60">{m.label}</p>
                    {m.note && <p className="mt-1 font-mono text-[0.625rem] tracking-wider text-foreground/60">{m.note}</p>}
                  </div>
                </div>
                {m.value && (
                  <p className="truncate border-y border-foreground/10 py-3 font-mono text-sm text-foreground select-all" title={m.value}>
                    {m.value}
                  </p>
                )}
                <div className="mt-auto flex gap-2">
                  {m.value && (
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedId(m.id);
                        void copy(m.value as string);
                      }}
                      aria-label={`${words.copy} ${m.label}`}
                      className={`${rowButton} flex-1 justify-center border-foreground/10 bg-foreground/5 text-foreground/80 hover:border-primary/40`}
                    >
                      {copied && state === "done" ? <Check size={14} className="text-tertiary" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                      {copied && state === "done" ? words.copied : copied && state === "error" ? words.failed : words.copy}
                    </button>
                  )}
                  {m.href && (
                    <a
                      href={m.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${words.open} ${m.label}`}
                      className={`${rowButton} flex-1 justify-center border-primary/40 bg-primary/10 text-foreground hover:bg-primary hover:text-white`}
                    >
                      {words.open} <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  )}
                </div>
                {m.qr && (
                  <details className="group/qr">
                    <summary className="flex min-h-11 cursor-pointer items-center font-mono text-[0.625rem] font-bold uppercase tracking-[0.15em] text-primary-ink">
                      {words.qr}
                    </summary>
                    {/* white card with its own quiet zone: a QR must stay dark on light to scan */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={normalizePublicHref(m.qr)} width={176} height={176} alt={`${words.qr} — ${m.label}`} loading="lazy" className="mx-auto mt-2 h-44 w-44 max-w-full" />
                  </details>
                )}
              </li>
            );
          })}
        </ul>

        <p className="mt-6 flex items-center gap-2 font-mono text-[0.625rem] tracking-wider text-foreground/60">
          <Heart size={13} className="shrink-0 text-primary-ink" aria-hidden="true" />
          {words.thanks}
        </p>
      </FadeIn>
    </div>
  );
}
