/*
 * ═══ components/sadaqa/DhikrCard.tsx — one remembrance on /sadaqa ═══
 * Plain markup (a server component): the text, its virtue, a counter, copy,
 * and the source. Its look is in app/globals.css ("/sadaqa") as short class
 * names: with 340 cards on the page, Tailwind's long class lists repeated on
 * every card doubled the size of the HTML. The counter and the copy button are wired by ONE script
 * for the whole page (components/sadaqa/SadaqaControls.tsx), through the
 * data-* attributes below — no script per card.
 */

import type { SadaqaDhikr } from "@/data/sadaqa-adhkar";

/* Up to this many characters, the source is shown without folding */
export const SHORT_SOURCE = 40;

/* 1 → مرة واحدة · 3 → 3 مرات · 33 → 33 مرة */
export function timesAr(n: number): string {
  if (n === 1) return "مرة واحدة";
  if (n === 2) return "مرتان";
  if (n >= 3 && n <= 10) return `${n} مرات`;
  return `${n} مرة`;
}

export default function DhikrCard({ id, dhikr }: { id: string; dhikr: SadaqaDhikr }) {
  return (
    <article id={id} data-dhikr="" data-n={dhikr.count} className="dhikr-card">
      <p data-text="" className="dhikr-text font-ayah">
        {dhikr.text}
      </p>
      {dhikr.note && <p className="dhikr-note">{dhikr.note}</p>}
      <div className="dhikr-row">
        {/* Tap once per time said; the number counts down to ✓ */}
        <button
          type="button"
          data-count=""
          aria-label={`${dhikr.count} — العدد: ${timesAr(dhikr.count)}`}
          className="dhikr-count"
        >
          <span data-left="">{dhikr.count}</span>
        </button>
        <span className="dhikr-times">{timesAr(dhikr.count)}</span>
        <button type="button" data-copy="" className="dhikr-copy">
          نسخ
        </button>
      </div>
      {/* A short source (a sura and ayah) is shown as is; a long one folds away */}
      {dhikr.source &&
        (dhikr.source.length <= SHORT_SOURCE ? (
          <p data-source="" className="dhikr-src">
            {dhikr.source}
          </p>
        ) : (
          <details className="dhikr-src">
            <summary>المصدر</summary>
            <p data-source="">{dhikr.source}</p>
          </details>
        ))}
    </article>
  );
}
