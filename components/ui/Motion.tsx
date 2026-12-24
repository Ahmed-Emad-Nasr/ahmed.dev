/*
 * ═══ components/ui/Motion.tsx — card hover effects ═══
 *   <CardEffects index={n} /> → put inside a card that has class "group":
 *                               a big faded number in the corner + the red
 *                               top line that grows on hover.
 *   <TiltCard>               → the card box. It used to tilt toward the mouse;
 *                               now it stays flat (lighter), `max` is ignored.
 * Typical card:
 *   <TiltCard className="group spotlight relative …"><CardEffects index={1} />…</TiltCard>
 *
 * Both are plain markup — no hooks, no animation library, nothing to hydrate
 * per card. The hover is CSS (app/globals.css, "Card hover"): the border
 * takes the card's colour and a glow layer fades in where the mouse entered
 * (components/ui/CardHover.tsx writes that spot once).
 */

import type { ReactNode } from "react";

/* tone="blue" → the top line and the big number light up in the blue
   (tertiary) colour instead of red. Pair it with "spotlight spotlight-blue"
   and hover:border-tertiary/40 on the card itself. */
/* topLine → also draw the line across the top of the card on hover. Only
   the What I Do cards use it; every other card keeps the number and the glow. */
export function CardEffects({ index, tone = "red", topLine = false }: { index?: number; tone?: "red" | "blue"; topLine?: boolean }) {
  const blue = tone === "blue";
  return (
    <>
      {/* The big card number: on hover it only lights up in the card's colour — it does not move */}
      {index !== undefined && (
        <span
          className={`pointer-events-none absolute -end-2 -bottom-6 font-display text-[7rem] font-black leading-none text-foreground/[0.03] transition-colors duration-300 select-none ${blue ? "group-hover:text-tertiary/10" : "group-hover:text-primary/10"}`}
          aria-hidden="true"
          data-deco={String(index).padStart(2, "0")}
        />
      )}
      {topLine && (
        <div
          className={`pointer-events-none absolute top-0 start-0 z-10 h-[2px] w-full origin-left rtl:origin-right scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${blue ? "bg-tertiary" : "bg-primary"}`}
          aria-hidden="true"
        />
      )}
    </>
  );
}

/* The card box — flat (the 3D tilt was removed to keep hover light).
   `max` is still accepted so the existing cards need no change. */
export function TiltCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}
