"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { alreadyPlayed, markPlayed } from "@/lib/played";
import { whenIntroDone } from "@/lib/intro";
import { calmEffects } from "@/lib/fx";

/**
 * ═══ components/ui/RevealText.tsx ═══
 * Usage: <RevealText text="Ahmed" delay={0.2} />  (the hero name)
 *
 * The heading fades in once — one opacity animation on the whole line, run
 * by the browser (element.animate), nothing left running. It used to slide
 * in word by word; a plain fade is simpler and lighter.
 * Reduced motion or a weak device (lib/fx.ts calmEffects): simply shown.
 * It waits for the intro screen to lift (lib/intro.ts) before it plays, and
 * plays once per visit (lib/played.ts).
 * Without JavaScript the <noscript> rule in app/layout.tsx shows it.
 */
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
  const ref = useRef<HTMLSpanElement>(null);
  const skip = useRef(false);

  /* Seen earlier in this visit: shown at once, before the first paint */
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !alreadyPlayed(el)) return;
    skip.current = true;
    el.style.opacity = "1";
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || skip.current) return;
    return whenIntroDone(() => {
      el.style.opacity = "1";
      markPlayed(el);
      if (calmEffects()) return;
      el.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 600,
        delay: delay * 1000,
        easing: "ease-out",
        fill: "backwards",
      });
    });
  }, [delay]);

  return (
    <span ref={ref} className={className} style={{ ...style, opacity: 0 }}>
      {text}
    </span>
  );
}
