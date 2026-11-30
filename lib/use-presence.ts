"use client";

/*
 * ═══ lib/use-presence.ts — keep a closing overlay on screen for its exit ═══
 *
 *   const { mounted, leaving } = usePresence(open, 140);
 *   {mounted && <div className={leaving ? "ui-fade-out" : "ui-fade-in"}>…</div>}
 *
 * `open` turns true → mounted at once (the enter animation is a CSS class).
 * `open` turns false → still mounted, `leaving` true, for `exitMs`, so the
 * exit class can play; then unmounted. The animations themselves are CSS
 * (app/globals.css, "Enter / exit"), run by the browser on the GPU, with
 * no animation library.
 */

import { useEffect, useState } from "react";

export function usePresence(open: boolean, exitMs: number): { mounted: boolean; leaving: boolean } {
  const [shown, setShown] = useState(open);
  /* Opening: show it in this same render (React allows this pattern) */
  if (open && !shown) setShown(true);
  useEffect(() => {
    if (open || !shown) return;
    const t = window.setTimeout(() => setShown(false), exitMs);
    return () => window.clearTimeout(t);
  }, [open, shown, exitMs]);
  return { mounted: open || shown, leaving: !open && shown };
}
