"use client";

/* Only this listener ships with the page; the first Ctrl/⌘K (or a
   "sensei:palette" event) downloads the palette chunk, which then takes over.
   Holding Ctrl/⌘ starts the download a moment early.

   ═══ components/layout/PaletteMount.tsx — lazy loader for the COMMAND PALETTE ═══
   The palette itself is components/layout/CommandPalette.tsx.
   To open the palette from your own button anywhere on the site:
     window.dispatchEvent(new Event("sensei:palette"))
   (that's what the ⌘ button in the navbar does). */

import { Suspense, useEffect, useState } from "react";
import { preloadable } from "@/lib/perf/lazy";

/* preloadable: downloaded only when asked, then rendered without a suspended
   frame (React holds back a suspended→ready swap for ~300ms). */
const CommandPalette = preloadable(() => import("@/components/layout/CommandPalette"));

export default function PaletteMount() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;
    const load = () => void CommandPalette.preload().then(() => setLoaded(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Control" || e.key === "Meta") void CommandPalette.preload();
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        load();
      }
    };
    const onOpen = load;
    window.addEventListener("keydown", onKey);
    window.addEventListener("sensei:palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("sensei:palette", onOpen);
    };
  }, [loaded]);

  return loaded ? (
    <Suspense fallback={null}>
      <CommandPalette />
    </Suspense>
  ) : null;
}
