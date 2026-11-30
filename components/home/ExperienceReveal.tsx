"use client";

/*
 * ═══ components/home/ExperienceReveal.tsx — the experience cards' entrance ═══
 * Every `.exp-item` inside slides in from alternating sides as it scrolls
 * into view — ONCE. It no longer slides back out when you scroll above it,
 * and a card that already came in earlier in this visit (lib/played.ts) is
 * simply there when you come back to the page.
 *
 * It watches the cards with the browser's IntersectionObserver instead of
 * ScrollTrigger: ScrollTrigger keeps a loop running 60 times a second for as
 * long as the page is open, even when nothing moves; the observer costs
 * nothing until a card crosses the line. The motion is drawn by the browser
 * itself (element.animate, off the main thread) with GSAP's expo.out curve
 * (lib/ease.ts) — the same movement, without 26 KB of GSAP.
 * Kept in its own small client file so the section stays server-rendered.
 */

import { useEffect, useRef, type ReactNode } from "react";
import { gsapEase, gsapEnd, gsapStart } from "@/lib/ease";
import { calmEffects } from "@/lib/fx";
import { alreadyPlayed, markPlayed } from "@/lib/played";

export default function ExperienceReveal({ className, children }: { className?: string; children: ReactNode }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    // Reduced motion or a weak device: leave every element in its natural, final position.
    if (!root || calmEffects()) return;

    /* Cards that came in earlier in this visit stay as they are */
    const cards = [...root.querySelectorAll<HTMLElement>(".exp-item")].filter((card) => !alreadyPlayed(card));
    if (!cards.length) return;
    const easing = gsapEase("expo.out");
    const DURATION = 1200;
    /* One paused animation per card, held at its start: off to the side and
       invisible (fill "both" keeps that start state until it plays) */
    /* Every opacity is read first, in one go: reading one after another
       card had been changed made the browser redo its styles for each card */
    const opacities = cards.map((card) => getComputedStyle(card).opacity);
    const tweens = new Map(
      cards.map((card, i) => {
        const opacity = opacities[i];
        gsapStart(card);
        const anim = card.animate(
          [{ opacity: 0, transform: `translate(${i % 2 === 0 ? -100 : 100}px, 0px)` }, {}],
          { duration: DURATION, easing, fill: "both" },
        );
        anim.pause();
        /* Played to the end: the final values stay inline, as GSAP leaves them */
        anim.onfinish = () => {
          if (anim.playbackRate > 0) gsapEnd(card, opacity);
        };
        return [card, anim] as const;
      }),
    );
    /* "top bottom-=100": a card plays once its top is 100px above the bottom
       of the screen — once, then the card is no longer watched */
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const card = entry.target as HTMLElement;
          const tween = tweens.get(card);
          observer.unobserve(card);
          if (!tween) continue;
          markPlayed(card);
          tween.play();
        }
      },
      { rootMargin: "0px 0px -100px 0px" },
    );
    cards.forEach((card) => observer.observe(card));

    return () => {
      observer.disconnect();
      tweens.forEach((tween) => tween.cancel());
    };
  }, []);

  return (
    <div ref={sectionRef} className={className}>
      {children}
    </div>
  );
}
