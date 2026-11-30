"use client";

/*
 * ═══ lib/perf/lazy.tsx — components fetched ahead of time ═══
 *
 * preloadable(() => import("…")) works like React.lazy, with one addition:
 * Component.preload() downloads its code and resolves when it is ready.
 * Nothing is downloaded until something opens: the opener calls
 *   Component.preload().then(() => setOpen(true))
 * so the component renders at once, with no suspended frame. Used for things
 * that open on demand: the command palette, the shortcuts help, the
 * lightboxes. (They used to be fetched in idle time on every page, which is
 * the "unused JavaScript" Lighthouse reported — most visitors never open them.)
 *
 * The page sections themselves are NOT loaded this way: they are plain
 * next/dynamic imports (components/home/dynamic.tsx), so every section is
 * in the page's HTML from the start, as on Sensei-Dev.
 */

import { createElement, lazy, type ComponentType } from "react";

type Loader<P> = () => Promise<{ default: ComponentType<P> }>;

/**
 * Wrap an import() so the chunk can be fetched on demand (.preload). Once fetched,
 * the component renders straight away (no suspended frame, no second swap);
 * before that it suspends like React.lazy.
 */
export function preloadable<P extends object>(load: Loader<P>) {
  let loaded: ComponentType<P> | null = null;
  /* ONE load shared by the idle preload and React.lazy */
  let pending: ReturnType<Loader<P>> | null = null;
  const loadOnce = () =>
    (pending ??= load().then(
      (m) => {
        loaded = m.default;
        return m;
      },
      (err) => {
        pending = null; // let a later attempt retry
        throw err;
      },
    ));
  const Lazy = lazy(loadOnce);
  function Preloadable(props: P) {
    return loaded ? createElement(loaded, props) : createElement(Lazy, props);
  }
  Preloadable.preload = (): Promise<unknown> => loadOnce();
  return Preloadable;
}
