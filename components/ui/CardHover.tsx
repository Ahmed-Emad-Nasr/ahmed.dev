"use client";

/*
 * ═══ components/ui/CardHover.tsx — the one mouse listener behind every card hover ═══
 * Mounted once (components/layout/DeferredGlobalEffects.tsx). When the mouse
 * enters a card (`.spotlight`) it writes --mx / --my ONCE — where it came
 * in — and the card's glow layer fades in there (opacity, on the GPU).
 * Nothing is computed while the mouse moves inside the card: the cards no
 * longer tilt, so there is no per-frame work at all.
 * Nothing runs on touch screens, with reduced motion or on a weak device.
 */

import { useEffect } from "react";
import { calmEffects, isLiteDevice } from "@/lib/fx";

export default function CardHover() {
  useEffect(() => {
    /* A weak device: the CSS drops the glow and the looping touches */
    if (isLiteDevice()) document.documentElement.setAttribute("data-lite", "");
    if (calmEffects() || !window.matchMedia("(hover: hover)").matches) return;

    let card: Element | null = null;
    const onOver = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.(".spotlight") as HTMLElement | null;
      if (el === card) return;
      card = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    };

    /* mouseover fires only when the mouse crosses into a new element —
       not on every pixel it moves, as mousemove did */
    document.addEventListener("mouseover", onOver, { passive: true });
    return () => document.removeEventListener("mouseover", onOver);
  }, []);
  return null;
}
