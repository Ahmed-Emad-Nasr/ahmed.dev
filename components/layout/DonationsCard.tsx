"use client";

/*
 * ═══ components/layout/DonationsCard.tsx — DONATIONS, under the contact form ═══
 *
 * Same card as the contact form (surface, corner brackets, red eyebrow line,
 * display title). One row per way to donate, from data/donations.ts: an icon,
 * the name, the copyable value and / or an Open link. Not drawn at all when
 * no method is listed there.
 */

import { useState } from "react";
import { ArrowUpRight, Check, Coffee, Copy, CreditCard, Heart, Landmark, Smartphone, Wallet, type LucideIcon } from "lucide-react";
import { DONATIONS_COPY, DONATION_METHODS, type DonationIcon } from "@/data/donations";
import { useCopyLink } from "@/lib/use-copy-link";
import FadeIn from "@/components/ui/FadeIn";
import CornerMarks from "@/components/ui/CornerMarks";

const ICONS: Record<DonationIcon, LucideIcon> = {
  coffee: Coffee,
  wallet: Wallet,
  phone: Smartphone,
  card: CreditCard,
  bank: Landmark,
  heart: Heart,
};

const rowButton =
  "flex items-center gap-2 px-3.5 py-2.5 border font-mono text-[0.625rem] font-bold uppercase tracking-[0.15em] transition-colors duration-300";

export default function DonationsCard() {
  const { state, copy } = useCopyLink();
  /* which row the last Copy belongs to (one shared clipboard state) */
  const [copiedId, setCopiedId] = useState("");

  const methods = DONATION_METHODS.filter((m) => m.value || m.href);
  if (!methods.length) return null;

  return (
    <FadeIn y={40} duration={0.8} className="relative bg-surface/60 border border-foreground/5 p-8 md:p-10 group">
      <CornerMarks />

      {/* Background icon */}
      <div className="absolute top-4 right-4 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity pointer-events-none" aria-hidden="true">
        <Heart size={96} className="text-primary-ink" />
      </div>

      <div className="mb-8 pb-6 border-b border-foreground/10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-6 h-[2px] bg-primary" aria-hidden="true" />
          <span className="font-mono text-[0.6875rem] text-primary-ink tracking-[0.16em] uppercase font-bold">{DONATIONS_COPY.eyebrow}</span>
        </div>
        <h3 className="font-display text-3xl font-black mb-3 uppercase tracking-tight text-foreground">{DONATIONS_COPY.title}</h3>
        <p className="font-mono text-[0.6875rem] text-foreground/60 tracking-wider leading-relaxed max-w-md">{DONATIONS_COPY.text}</p>
      </div>

      <ul className="flex flex-col gap-3">
        {methods.map((m) => {
          const Icon = ICONS[m.icon];
          const copied = copiedId === m.id;
          return (
            <li
              key={m.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 border border-foreground/10 bg-foreground/[0.03] px-4 py-3.5 hover:border-primary/40 transition-colors duration-300"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-primary/30 bg-primary/[0.06] text-primary-ink" aria-hidden="true">
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1 basis-40">
                <p className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.2em] text-foreground/60">{m.label}</p>
                {m.value && (
                  <p className="mt-1 truncate font-mono text-sm text-foreground select-all" title={m.value}>
                    {m.value}
                  </p>
                )}
                {m.note && <p className="mt-1 font-mono text-[0.625rem] tracking-wider text-foreground/60">{m.note}</p>}
              </div>
              <div className="flex shrink-0 gap-2">
                {m.value && (
                  <button
                    type="button"
                    onClick={() => {
                      setCopiedId(m.id);
                      void copy(m.value as string);
                    }}
                    aria-label={`Copy ${m.label}`}
                    className={`${rowButton} border-foreground/10 bg-foreground/5 text-foreground/80 hover:border-primary/40`}
                  >
                    {copied && state === "done" ? <Check size={14} className="text-tertiary" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    {copied && state === "done" ? "Copied" : copied && state === "error" ? "Copy failed" : "Copy"}
                  </button>
                )}
                {m.href && (
                  <a
                    href={m.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${m.label}`}
                    className={`${rowButton} border-primary/40 bg-primary/10 text-foreground hover:bg-primary hover:text-white`}
                  >
                    Open <ArrowUpRight size={12} aria-hidden="true" />
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </FadeIn>
  );
}
