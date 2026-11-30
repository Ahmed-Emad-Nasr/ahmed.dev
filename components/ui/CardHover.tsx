"use client";

/*
 * ═══ components/ui/CardHover.tsx — the one mouse listener behind every card hover ═══
 * Mounted once (components/layout/DeferredGlobalEffects.tsx). For the card
 * under the mouse (`.spotlight`, tilting when it is a <TiltCard data-tilt>):
 *
 *   · glow → --mx / --my are written ONCE, where the mouse enters the card;
 *            the glow layer then only fades in (opacity, on the GPU). It is
 *            not repainted on every mouse move any more.
 *   · tilt → --rx / --ry (degrees) at most once per frame, however many mouse
 *            events arrived. The CSS turns them into the card's transform.
 *            For the first moment on a card its transition eases the tilt in
 *            (the soft start the springs used to give); then the card is
 *            marked data-tilting and follows the mouse directly, without a
 *            new transition started on every frame. On leaving, the
 *            transition settles it back.
 *
 * The four properties are registered as not inherited (app/globals.css), so
 * writing them restyles the card alone — never the text and images inside.
 * Nothing runs on touch screens, with reduced motion or on a weak device.
 */

import { useEffect } from "react";
import { calmEffects, isLiteDevice } from "@/lib/fx";

/* Asking the browser where a card is forces it to finish its layout on the
   spot; the answer is kept for RECT_MS while the mouse moves over it */
const RECT_MS = 150;
/* How long the tilt eases in before it follows the mouse directly */
const EASE_IN_MS = 250;

export default function CardHover() {
  useEffect(() => {
    /* A weak device: the CSS drops the glow and the looping touches */
    if (isLiteDevice()) document.documentElement.setAttribute("data-lite", "");
    if (calmEffects() || !window.matchMedia("(hover: hover)").matches) return;

    let card: HTMLElement | null = null;
    let tilt = 0;
    let rect: DOMRect | null = null;
    let rectAt = 0;
    let x = 0;
    let y = 0;
    let frame = 0;
    let easeIn = 0;

    const paint = (now: number) => {
      frame = 0;
      if (!card || !card.isConnected || !tilt) return;
      if (!rect || now - rectAt > RECT_MS) {
        rect = card.getBoundingClientRect();
        rectAt = now;
      }
      const px = (x - rect.left) / rect.width - 0.5;
      const py = (y - rect.top) / rect.height - 0.5;
      card.style.setProperty("--rx", `${(-py * tilt).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(px * tilt).toFixed(2)}deg`);
    };

    const onMove = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.(".spotlight") as HTMLElement | null;
      if (el !== card) {
        card?.removeAttribute("data-tilting");
        window.clearTimeout(easeIn);
        card = el;
        rect = null;
        if (!el) return;
        tilt = Number(el.dataset.tilt) || 0;
        if (tilt) easeIn = window.setTimeout(() => el.setAttribute("data-tilting", ""), EASE_IN_MS);
        /* The glow sits where the mouse came in */
        const r = el.getBoundingClientRect();
        rect = r;
        rectAt = e.timeStamp;
        el.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      }
      if (!card || !tilt) return;
      x = e.clientX;
      y = e.clientY;
      frame ||= requestAnimationFrame(paint);
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(frame);
      window.clearTimeout(easeIn);
      card?.removeAttribute("data-tilting");
    };
  }, []);
  return null;
}
