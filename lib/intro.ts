/*
 * ═══ lib/intro.ts — "has the intro screen lifted yet?" ═══
 *
 * The boot screen (components/layout/AppLoader.tsx) covers the page for about
 * two seconds. Entrances that would play underneath it — the hero's
 * entrance, the hero name, the first FadeIn blocks — wait for it here, so
 * they start as the screen slides away instead of finishing unseen.
 *
 *   whenIntroDone(cb)  → run cb once the intro lifts. Runs at once when there
 *                        is no intro on screen (another page, or the
 *                        home page after the intro already played).
 *   markIntroDone()    → called by AppLoader the moment it starts leaving.
 *   introStarting()    → called by AppLoader when it appears, so the
 *                        entrances under it wait for it.
 *
 * WHEN IT PLAYS: on the home page only, and only when the visit starts
 * there — the first time the site is opened in this tab. INTRO_SEEN_SCRIPT
 * (inline in the home page) notes in sessionStorage that the site is open;
 * on any later full load (a reload, Back, a typed address) it marks
 * <html data-intro-seen> before the first paint and globals.css hides the
 * loader — no flash. Every other page runs INTRO_ELSEWHERE_SCRIPT, which
 * marks it at once: a visit that starts there never shows the intro, even
 * when it then goes home through a link (the mark stays on <html>).
 */

export const INTRO_SEEN_KEY = "intro-seen";

/* Runs inline in the HTML, before the loader markup is painted: the site was
   already open in this tab → no intro; then note that it is open now */
export const INTRO_SEEN_SCRIPT = `try{var s=sessionStorage;if(s.getItem("${INTRO_SEEN_KEY}"))document.documentElement.setAttribute("data-intro-seen","");s.setItem("${INTRO_SEEN_KEY}","1")}catch(e){}`;

/* Inline on every page except home (components/layout/PageShell.tsx): the
   visit did not start on the home page, so no intro in this tab */
export const INTRO_ELSEWHERE_SCRIPT = `try{sessionStorage.setItem("${INTRO_SEEN_KEY}","1")}catch(e){}document.documentElement.setAttribute("data-intro-seen","")`;

/** true when the intro should not play (site already open, or opened elsewhere) */
export const introSeen = (): boolean => document.documentElement.hasAttribute("data-intro-seen");

let done = false;
const waiting = new Set<() => void>();

export function whenIntroDone(cb: () => void): () => void {
  if (done || introSeen() || !document.querySelector("[data-app-loader]")) {
    cb();
    return () => {};
  }
  waiting.add(cb);
  return () => {
    waiting.delete(cb);
  };
}

export function introStarting(): void {
  done = false;
}

export function markIntroDone(): void {
  done = true;
  const now = [...waiting];
  waiting.clear();
  now.forEach((cb) => cb());
}
