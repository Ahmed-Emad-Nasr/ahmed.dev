/*
 * ═══ lib/played.ts — every entrance plays ONCE per visit ═══
 *
 * An element that already made its entrance does not make it again when the
 * visitor comes back to it — after visiting the blog and coming home, the
 * experience cards are simply there. (Each page's components are rebuilt on
 * every visit, so without this every entrance replayed: wasted work.)
 *
 * The memory lives as long as the page's JavaScript (this tab, until a
 * reload). An element is known by its page and its text — or its picture —
 * so it is recognised even though React built a new copy of it.
 *
 *   alreadyPlayed(el) → true: show it as it ends, no animation
 *   markPlayed(el)    → call when its entrance starts
 */

const played = new Set<string>();

function keyOf(el: Element): string {
  const what =
    el.id ||
    (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 100) ||
    el.querySelector("img")?.getAttribute("src") ||
    "";
  if (!what) return "";
  const page = window.location.pathname.replace(/\/(index)?(\.html)?$/, "") || "/";
  return `${page}|${el.tagName}|${what}`;
}

export function alreadyPlayed(el: Element): boolean {
  const key = keyOf(el);
  return key !== "" && played.has(key);
}

export function markPlayed(el: Element): void {
  const key = keyOf(el);
  if (key) played.add(key);
}
