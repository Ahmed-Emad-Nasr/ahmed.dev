"use client";

/*
 * FadeIn — the site's entrance: fade + slide, once, when 40px of the element
 * is on screen (Sensei-Dev's tempo). `as` keeps the real tag (li, nav, figure …).
 *
 *  · Elements without a delay entering in the same frame start top to bottom,
 *    80 ms apart; lists stagger through their own `delay`.
 *  · No animation library: one shared IntersectionObserver (lib/in-view.ts)
 *    and the browser's own element.animate on opacity + transform, so it runs
 *    off the main thread and a cascade never stutters the scroll.
 *  · The element is server-rendered hidden (opacity 0, moved). When it enters,
 *    its final style is written at once and the animation plays "from" the
 *    hidden state (fill: backwards) — nothing is left running afterwards.
 *  · ONCE per visit (lib/played.ts): coming back to a page, what already
 *    made its entrance is simply there, before the first paint.
 *  · firstScreen (a page's own title block, at the top): the same entrance,
 *    but played by CSS from the first paint (.enter-first in globals.css) —
 *    it no longer waits for the page's JavaScript to load before it shows,
 *    which made the title the page's late "largest paint" (LCP).
 *
 * ═══ components/ui/FadeIn.tsx — the entrance animation used everywhere ═══
 * Wrap anything:
 *   <FadeIn y={24} duration={0.65} delay={0.1}> … </FadeIn>
 *   <FadeIn as="li" x={-32} y={0}> … </FadeIn>      (slides in from the left)
 * Props:
 *   as        → the HTML tag to render (default div)
 *   x / y     → where it starts, in px (negative x = from the left)
 *   duration  → seconds;  delay → extra seconds before it starts
 *   + any normal HTML props (className, href, aria-*…)
 * Global feel (ease curve, stagger gap) → lib/motion.ts.
 */

import { useEffect, useLayoutEffect, useRef, type ElementType, type HTMLAttributes } from "react";
import { alreadyPlayed, markPlayed } from "@/lib/played";
import { whenIntroDone } from "@/lib/intro";
import { isLiteDevice, prefersReducedMotion } from "@/lib/fx";
import { onceInView } from "@/lib/in-view";
import { useLang } from "@/lib/use-lang";
import { MOTION_EASE, MOTION_ENTER_DURATION, MOTION_STAGGER_STEP } from "@/lib/motion";

type Tag =
  | "div"
  | "li"
  | "ul"
  | "ol"
  | "dl"
  | "nav"
  | "header"
  | "figure"
  | "span"
  | "section"
  | "p"
  | "article"
  | "aside"
  | "footer"
  | "button"
  | "a"
  | "h1"
  | "h2"
  | "h3"
  | "h4";

type FadeInProps = Omit<HTMLAttributes<HTMLElement>, "style"> & {
  as?: Tag;
  x?: number;
  y?: number;
  scale?: number;
  duration?: number;
  delay?: number;
  /* attributes some tags take (a, button) */
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit" | "reset";
  popoverTarget?: string;
  /** At the top of the page: plays by CSS from the first paint (see above) */
  firstScreen?: boolean;
};

/* The tempo is Sensei-Dev's: each entrance takes the duration its caller
   passes (0.65–0.7 s on most cards), travels the distance it passes, and
   starts as soon as 40px of it is on screen. Lists stagger through their
   own `delay` (index × MOTION_STAGGER_STEP); the delay is capped at 8 steps
   so item 20 of a "Show more" list does not wait 1.6 s.
   Speed dials for the whole site: MOTION_ENTER_DURATION / MOTION_EASE in
   lib/motion.ts. */
const MAX_DELAY = 8 * MOTION_STAGGER_STEP;
const EASING = `cubic-bezier(${MOTION_EASE.join(", ")})`;
const FINAL_TRANSFORM = "translate(0px, 0px) scale(1)";

/* Elements without a delay of their own that enter in the same frame (a
   header's eyebrow, title and text) start top to bottom, one step apart */
let batch: { el: Element; play: (order: number) => void }[] = [];
function enqueue(el: Element, play: (order: number) => void) {
  if (!batch.length) {
    requestAnimationFrame(() => {
      const now = batch;
      batch = [];
      now.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      now.forEach((item, order) => item.play(order));
    });
  }
  batch.push({ el, play });
}

export default function FadeIn({
  as = "div",
  x: fromX = 0,
  y = 24,
  scale = 1,
  duration = 0.65,
  delay = 0,
  firstScreen = false,
  ...rest
}: FadeInProps) {
  const Element = as as ElementType;
  /* The Arabic pages mirror the sides: "from the left" becomes "from the right" */
  const { ar } = useLang();
  const x = ar && fromX ? -fromX : fromX;
  const ref = useRef<HTMLElement>(null);
  const startTransform = `translate(${x}px, ${y}px) scale(${scale})`;
  const skip = useRef(false);

  /* Seen earlier in this visit: shown as it ends, before the first paint */
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (firstScreen) {
      /* CSS plays it; on a return visit it is simply there */
      if (alreadyPlayed(el)) el.style.animation = "none";
      else markPlayed(el);
      skip.current = true;
      return;
    }
    if (!alreadyPlayed(el)) return;
    skip.current = true;
    el.style.opacity = "1";
    el.style.transform = FINAL_TRANSFORM;
    // firstScreen never changes while mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || skip.current) return;
    let cancelIntro = () => {};
    const stop = onceInView(
      el,
      () => {
        /* Under the intro screen nothing plays: it starts as the screen lifts */
        cancelIntro = whenIntroDone(() => {
          if (!el.isConnected) return; // left the page while waiting
          markPlayed(el);
          /* A weak device: shown at once, no animation work */
          if (isLiteDevice()) {
            el.style.opacity = "1";
            el.style.transform = "none";
            return;
          }
          enqueue(el, (order) => {
            if (!el.isConnected) return;
            const seconds = duration || MOTION_ENTER_DURATION;
            const wait = delay ? Math.min(delay, MAX_DELAY) : Math.min(order, 4) * MOTION_STAGGER_STEP;
            /* Reduced motion: it still fades in, but does not travel */
            const moves = !prefersReducedMotion();
            /* The end state is written first; the animation draws the way
               from the hidden start (fill: backwards holds it during the delay) */
            el.style.opacity = "1";
            el.style.transform = FINAL_TRANSFORM;
            el.animate(
              moves
                ? [{ opacity: 0, transform: startTransform }, { opacity: 1, transform: FINAL_TRANSFORM }]
                : [{ opacity: 0 }, { opacity: 1 }],
              { duration: seconds * 1000, delay: wait * 1000, easing: EASING, fill: "backwards" },
            );
          });
        });
      },
      "0px 0px -40px 0px",
    );
    return () => {
      stop();
      cancelIntro();
    };
    // x / y / scale only describe the start; they never change while mounted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (firstScreen) {
    const { className, ...other } = rest;
    return (
      <Element
        ref={ref}
        className={className ? `enter-first ${className}` : "enter-first"}
        style={{ "--enter-from": startTransform, animationDuration: `${duration}s`, animationDelay: `${delay}s` } as React.CSSProperties}
        {...other}
      />
    );
  }
  return <Element ref={ref} style={{ opacity: 0, transform: startTransform }} {...rest} />;
}
