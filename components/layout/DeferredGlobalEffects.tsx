"use client";

/*
 * ═══ components/layout/DeferredGlobalEffects.tsx ═══
 * Four site-wide helpers that load only once the browser is idle (after the
 * page is shown), so they never slow down the first paint:
 *   • CardHover            (components/ui/CardHover.tsx) → the one mouse
 *                          listener behind every card's tilt and glow.
 *   • OffscreenAnimations  (lib/perf/OffscreenAnimations.tsx) → pauses CSS
 *                          animations that are off-screen, to save CPU/battery.
 *   • ScrollShield         (lib/perf/ScrollShield.tsx) → no hover effects
 *                          while the page scrolls fast (the main scroll stutter).
 *   • HoverPrefetch        (lib/perf/HoverPrefetch.tsx) → loads a page when the
 *                          mouse rests on its link, so the click opens at once.
 * No visible UI of its own.
 */

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const CardHover = dynamic(() => import("@/components/ui/CardHover"), { ssr: false });
const OffscreenAnimations = dynamic(() => import("@/lib/perf/OffscreenAnimations"), { ssr: false });
const ScrollShield = dynamic(() => import("@/lib/perf/ScrollShield"), { ssr: false });
const HoverPrefetch = dynamic(() => import("@/lib/perf/HoverPrefetch"), { ssr: false });

export default function DeferredGlobalEffects() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1200));
    const id = idle(() => setReady(true));
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(id as number);
      else window.clearTimeout(id as number);
    };
  }, []);

  return ready ? (
    <>
      <CardHover />
      <OffscreenAnimations />
      <ScrollShield />
      <HoverPrefetch />
    </>
  ) : null;
}
