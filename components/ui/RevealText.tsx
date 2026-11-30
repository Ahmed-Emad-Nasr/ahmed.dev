"use client";

import { useEffect, useRef } from "react";
import { whenIntroDone } from "@/lib/intro";
import { MOTION_EASE } from "@/lib/motion";
import { calmEffects } from "@/lib/fx";

/**
 * ═══ components/ui/RevealText.tsx ═══
 * Usage: <RevealText text="Ahmed" delay={0.2} />  (the hero name)
 *
 * Word-by-word masked reveal for headings (Sensei-Dev's).
 * Non-latin strings stay whole (no per-char splitting for JP text).
 * No animation library: each word's transform is animated by the browser
 * itself (element.animate, on the GPU), once, and nothing is left running.
 * Reduced motion or a weak device (lib/fx.ts calmEffects): the words simply
 * show. It waits for the intro screen to lift (lib/intro.ts) before it plays.
 */
const EASING = `cubic-bezier(${MOTION_EASE.join(", ")})`;
const HIDDEN = "translateY(110%)";

export function RevealText({
  text,
  className,
  style,
  delay = 0,
}: {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}) {
  const isLatin = /^[\x00-\x7F\s]*$/.test(text);
  const units = isLatin ? text.split(" ") : [text];
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    return whenIntroDone(() => {
      const words = [...root.querySelectorAll<HTMLElement>("[data-word]")];
      const calm = calmEffects();
      words.forEach((w, i) => {
        w.style.transform = "none";
        if (calm) return;
        w.animate([{ transform: HIDDEN }, { transform: "none" }], {
          duration: 700,
          delay: (delay + i * 0.06) * 1000,
          easing: EASING,
          fill: "backwards",
        });
      });
    });
  }, [delay]);

  return (
    <span ref={ref} className={className} style={style}>
      {/* The moving words ARE the text — read once by screen readers and by
          search engines (a hidden copy beside them made the hero's h1 read
          "Ahmed Ahmed Emad Nasr Emad Nasr" to Google) */}
      {units.map((u, i) => (
        /* Clipped at the bottom only: overflow-hidden also cut the last
           letter of each word on the right ("AHMED" read "AHME|") */
        <span
          key={i}
          className="inline-block [clip-path:inset(-0.5em_-0.5em_0_-0.5em)] pb-[0.08em] -mb-[0.08em] align-bottom"
        >
          <span data-word="" className="inline-block" style={{ transform: HIDDEN }}>
            {u}
            {isLatin && i < units.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </span>
  );
}
