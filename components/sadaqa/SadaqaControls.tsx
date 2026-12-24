"use client";

/*
 * ═══ components/sadaqa/SadaqaControls.tsx — the one script of /sadaqa ═══
 * Renders nothing. Wires the page's plain markup (app/sadaqa/page.tsx,
 * DhikrCard.tsx) through data-* attributes, with one click listener:
 *
 *   · tabs     → one section at a time; opens on the morning remembrances
 *                before 3 pm and the evening ones after (or on the #section
 *                in the address). Without script every section shows.
 *   · counters → each tap counts down; at 0 the card is marked done. The
 *                count is kept for the day in this browser (localStorage)
 *                and starts fresh the next day.
 *   · reset    → starts a section's counters again
 *   · copy     → copies the text and its source
 *   · search   → filters the chapters of Hisn al-Muslim by title
 *   · chapters → the texts of Hisn al-Muslim's other chapters are fetched
 *                once (/sadaqa-hisn.json) when one is first opened or
 *                searched, and built with the same markup as DhikrCard.tsx
 *                (text only — no HTML is read from the file)
 */

import { useEffect } from "react";
import { SHORT_SOURCE, timesAr } from "@/components/sadaqa/DhikrCard";
import { normalizePublicHref } from "@/lib/shared";
import type { SadaqaDhikr } from "@/data/sadaqa-adhkar";

const PREFIX = "sadaqa:";
/* Arabic without tashkeel, for the chapter search */
const bare = (s: string) => s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u0640]/g, "").replace(/[\u0623\u0625\u0622]/g, "\u0627").trim();

/* The same markup as components/sadaqa/DhikrCard.tsx, built from text */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function buildCard(id: string, d: SadaqaDhikr): HTMLElement {
  const card = el("article", "dhikr-card");
  card.id = id;
  card.dataset.dhikr = "";
  card.dataset.n = String(d.count);
  const text = el("p", "dhikr-text font-ayah", d.text);
  text.dataset.text = "";
  card.append(text);
  if (d.note) card.append(el("p", "dhikr-note", d.note));
  const row = el("div", "dhikr-row");
  const count = el("button", "dhikr-count");
  count.type = "button";
  count.dataset.count = "";
  count.setAttribute("aria-label", `${d.count} — العدد: ${timesAr(d.count)}`);
  const left = el("span", "", String(d.count));
  left.dataset.left = "";
  count.append(left);
  const copy = el("button", "dhikr-copy", "نسخ");
  copy.type = "button";
  copy.dataset.copy = "";
  row.append(count, el("span", "dhikr-times", timesAr(d.count)), copy);
  card.append(row);
  if (d.source && d.source.length <= SHORT_SOURCE) {
    const p = el("p", "dhikr-src", d.source);
    p.dataset.source = "";
    card.append(p);
  } else if (d.source) {
    const src = el("details", "dhikr-src");
    const p = el("p", "", d.source);
    p.dataset.source = "";
    src.append(el("summary", "", "المصدر"), p);
    card.append(src);
  }
  return card;
}

export default function SadaqaControls() {
  useEffect(() => {
    const root = document.getElementById("sadaqa");
    if (!root) return;
    const today = `${PREFIX}${new Date().toLocaleDateString("en-CA")}`;

    let state: Record<string, number> = {};
    try {
      state = JSON.parse(localStorage.getItem(today) ?? "{}") as Record<string, number>;
      /* yesterday's counts are no longer needed */
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k?.startsWith(PREFIX) && k !== today) localStorage.removeItem(k);
      }
    } catch {
      /* private mode / storage off: counters still work for this visit */
    }
    const save = () => {
      try {
        localStorage.setItem(today, JSON.stringify(state));
      } catch {
        /* ignore */
      }
    };

    const sections = [...root.querySelectorAll<HTMLElement>("[data-adhkar-section]")];
    const tabs = [...root.querySelectorAll<HTMLAnchorElement>("[data-tab]")];

    const paint = (card: HTMLElement) => {
      const n = Number(card.dataset.n) || 1;
      const left = state[card.id] ?? n;
      const out = card.querySelector<HTMLElement>("[data-left]");
      if (out) out.textContent = left > 0 ? String(left) : "✓";
      card.toggleAttribute("data-done", left === 0);
    };
    const progress = () => {
      for (const s of sections) {
        const cards = s.querySelectorAll("[data-dhikr]");
        const done = s.querySelectorAll("[data-dhikr][data-done]").length;
        const text = `${done} / ${cards.length}`;
        root.querySelectorAll<HTMLElement>(`[data-progress="${s.dataset.adhkarSection}"]`).forEach((el) => (el.textContent = text));
      }
    };
    root.querySelectorAll<HTMLElement>("[data-dhikr]").forEach(paint);
    progress();

    const show = (id: string) => {
      for (const s of sections) s.hidden = s.dataset.adhkarSection !== id;
      for (const t of tabs) t.setAttribute("aria-current", t.dataset.tab === id ? "page" : "false");
    };
    /* Which section to open: the one in the address, else by the time of day */
    const fromHash = () => {
      const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      return target?.closest<HTMLElement>("[data-adhkar-section]")?.dataset.adhkarSection;
    };
    const hour = new Date().getHours();
    show(fromHash() ?? (hour >= 3 && hour < 15 ? "morning" : "evening"));

    const onClick = (e: MouseEvent) => {
      const el = e.target as Element;
      const tab = el.closest<HTMLAnchorElement>("[data-tab]");
      if (tab?.dataset.tab) {
        e.preventDefault();
        show(tab.dataset.tab);
        history.replaceState(null, "", `#adhkar-${tab.dataset.tab}`);
        /* to the top of the section (scroll-mt keeps it under the navbar and the tabs) */
        document.getElementById(`adhkar-${tab.dataset.tab}`)?.scrollIntoView({ block: "start" });
        return;
      }
      const card = el.closest<HTMLElement>("[data-dhikr]");
      if (card && el.closest("[data-count]")) {
        const left = state[card.id] ?? (Number(card.dataset.n) || 1);
        if (left > 0) {
          state[card.id] = left - 1;
          save();
          paint(card);
          if (left === 1) {
            navigator.vibrate?.(25);
            progress();
          }
        }
        return;
      }
      if (card && el.closest("[data-copy]")) {
        const btn = el.closest<HTMLElement>("[data-copy]")!;
        const text = card.querySelector("[data-text]")?.textContent?.trim() ?? "";
        const source = card.querySelector("[data-source]")?.textContent?.trim();
        navigator.clipboard?.writeText(source ? `${text}\n— ${source}` : text).then(
          () => {
            btn.textContent = "تم النسخ ✓";
            window.setTimeout(() => (btn.textContent = "نسخ"), 1500);
          },
          () => undefined,
        );
        return;
      }
      const reset = el.closest<HTMLElement>("[data-reset]");
      if (reset) {
        const s = reset.closest<HTMLElement>("[data-adhkar-section]");
        s?.querySelectorAll<HTMLElement>("[data-dhikr]").forEach((c) => {
          delete state[c.id];
          paint(c);
        });
        save();
        progress();
      }
    };

    /* Hisn al-Muslim: fetch the chapters' texts once, on first need */
    let hisn: Promise<void> | null = null;
    const loadHisn = () =>
      (hisn ??= fetch(normalizePublicHref("/sadaqa-hisn.json"))
        .then((r) => (r.ok ? (r.json() as Promise<SadaqaDhikr[][]>) : Promise.reject(r.status)))
        .then((all) => {
          root.querySelectorAll<HTMLElement>("[data-chapter-body]").forEach((body) => {
            const ci = Number(body.dataset.chapterBody);
            const cards = (all[ci] ?? []).map((d, i) => buildCard(`hisn-${ci + 1}-${i + 1}`, d));
            body.replaceChildren(...cards);
            cards.forEach(paint);
          });
        })
        .catch(() => {
          hisn = null; /* try again on the next open */
        }));
    const onToggle = (e: Event) => {
      if ((e.target as HTMLElement).matches?.("[data-chapter]") && (e.target as HTMLDetailsElement).open) void loadHisn();
    };

    const search = root.querySelector<HTMLInputElement>("[data-hisn-filter]");
    const chapters = [...root.querySelectorAll<HTMLElement>("[data-chapter]")];
    const onSearch = () => {
      const q = bare(search?.value ?? "");
      for (const c of chapters) c.hidden = q !== "" && !bare(c.dataset.chapter ?? "").includes(q);
    };

    root.addEventListener("click", onClick);
    /* toggle does not bubble: listen in the capture phase */
    root.addEventListener("toggle", onToggle, true);
    search?.addEventListener("input", onSearch);
    return () => {
      root.removeEventListener("click", onClick);
      root.removeEventListener("toggle", onToggle, true);
      search?.removeEventListener("input", onSearch);
    };
  }, []);
  return null;
}
