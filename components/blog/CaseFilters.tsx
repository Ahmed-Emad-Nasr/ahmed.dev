"use client";

/* CaseFilters — search, kind/category tabs, tool chips, sort and view for the case library

   ═══ components/blog/CaseFilters.tsx ═══
   Only the controls — it holds no state. CaseLibrarySection owns the current
   filters and passes them in with an onXxxChange callback for each. The
   lists of categories / tools / kinds (with counts) are computed from
   data/cases.ts in lib/library-data.ts. React.memo at the bottom = it only
   re-renders when its props change. */

import React from "react";
import { LayoutGrid, List, Search, X } from "lucide-react";
import type { CaseKind } from "@/lib/shared";
import { filterTab } from "@/components/ui/kit";
import { useLang } from "@/lib/use-lang";

type Facet = { value: string; count: number };

type CaseFiltersProps = {
  query: string;
  onQueryChange: (value: string) => void;
  categories: readonly Facet[];
  activeCategory: string | null;
  onCategoryChange: (value: string | null) => void;
  tools: readonly Facet[];
  activeTools: readonly string[];
  onToolToggle: (value: string) => void;
  resultCount: number;
  totalCount: number;
  onReset: () => void;
  kinds: readonly { value: CaseKind; label: string; count: number }[];
  activeKind: CaseKind | null;
  onKindChange: (value: CaseKind | null) => void;
  sort: "recommended" | "newest";
  onSortChange: (value: "recommended" | "newest") => void;
  view: "cards" | "list";
  onViewChange: (value: "cards" | "list") => void;
};

function CaseFilters({
  query,
  onQueryChange,
  categories,
  activeCategory,
  onCategoryChange,
  tools,
  activeTools,
  onToolToggle,
  resultCount,
  totalCount,
  onReset,
  kinds,
  activeKind,
  onKindChange,
  sort,
  onSortChange,
  view,
  onViewChange,
}: CaseFiltersProps) {
  const { tr } = useLang();
  const isFiltered = Boolean(query) || activeCategory !== null || activeTools.length > 0 || activeKind !== null;

  return (
    <div className="mb-12 flex flex-col gap-8">
      <div className="relative flex items-center gap-3 border-b border-foreground/10 focus-within:border-primary transition-colors duration-300">
        <Search size={18} className="shrink-0 text-foreground/30" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={tr("Search by word — phishing, ransomware, Wazuh…", "ابحث بكلمة: تصيّد، فدية، Wazuh…")}
          aria-label={tr("Search cases", "البحث في القضايا")}
          autoComplete="off"
          spellCheck={false}
          className="w-full bg-transparent py-4 focus:outline-none text-lg font-light placeholder:text-foreground/60 font-mono"
        />
        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 border border-primary/40 font-mono text-[0.625rem] font-bold uppercase tracking-[0.2em] text-primary-ink hover:bg-primary hover:text-white transition-colors duration-300"
          >
            <X size={12} /> {tr("Clear", "مسح")}
          </button>
        )}
      </div>

      {/* What kind of work: the strongest filter, so it comes first — a segmented
          bar whose active segment slides under the label */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap border border-foreground/10 bg-surface/40 w-fit" role="group" aria-label={tr("Filter by kind of work", "تصفية حسب نوع العمل")}>
          {[{ value: null, label: tr("Everything", "الكل"), count: totalCount }, ...kinds].map((k) => {
            const active = activeKind === k.value;
            return (
              <button
                key={k.value ?? "all"}
                type="button"
                onClick={() => onKindChange(k.value as CaseKind | null)}
                aria-pressed={active}
                className={`relative px-4 py-2.5 font-mono text-[0.625rem] font-bold uppercase tracking-[0.18em] transition-colors duration-300 ${
                  active ? "text-white" : "text-foreground/60 hover:text-foreground"
                }`}
              >
                <span
                  className={`absolute inset-0 bg-primary origin-left rtl:origin-right transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${active ? "scale-x-100" : "scale-x-0"}`}
                  aria-hidden="true"
                />
                <span className="relative">
                  <bdi>{k.label}</bdi> <span className="ms-1 tabular-nums">{k.count}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 font-mono text-[0.5625rem] uppercase tracking-[0.25em] text-foreground/60">
            {tr("Sort", "الترتيب")}
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value === "newest" ? "newest" : "recommended")}
              className="bg-surface border border-foreground/10 px-2 py-1.5 font-mono text-[0.625rem] uppercase tracking-[0.15em] text-foreground focus:outline-none focus:border-primary"
            >
              <option value="recommended">{tr("Recommended", "المقترح")}</option>
              <option value="newest">{tr("Newest", "الأحدث")}</option>
            </select>
          </label>
          <div className="flex border border-foreground/10" role="group" aria-label={tr("Layout", "طريقة العرض")}>
            {(["cards", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => onViewChange(v)}
                aria-pressed={view === v}
                aria-label={v === "cards" ? tr("Card view", "عرض بطاقات") : tr("List view", "عرض قائمة")}
                className={`p-2 transition-colors duration-300 ${view === v ? "bg-foreground/10 text-primary-ink" : "text-foreground/60 hover:text-foreground"}`}
              >
                {v === "cards" ? <LayoutGrid size={14} /> : <List size={14} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3" role="group" aria-label={tr("Filter by category", "تصفية حسب المجال")}>
        <button
          type="button"
          className={filterTab(activeCategory === null)}
          onClick={() => onCategoryChange(null)}
          aria-pressed={activeCategory === null}
        >
          {tr("All", "الكل")} <span className="ms-2 text-[0.5625rem] tabular-nums">{totalCount}</span>
        </button>
        {categories.map(({ value, count }) => (
          <button
            key={value}
            type="button"
            className={filterTab(activeCategory === value)}
            onClick={() => onCategoryChange(activeCategory === value ? null : value)}
            aria-pressed={activeCategory === value}
          >
            <bdi>{value}</bdi> <span className="ms-2 text-[0.5625rem] tabular-nums">{count}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tr("Filter by tool", "تصفية حسب الأداة")}>
        <span className="me-2 font-mono text-[0.625rem] uppercase tracking-[0.3em] text-foreground/60">{tr("Tools", "الأدوات")}</span>
        {tools.map(({ value, count }) => {
          const active = activeTools.includes(value);
          return (
            <button
              key={value}
              type="button"
              onClick={() => onToolToggle(value)}
              aria-pressed={active}
              className={`px-3 py-1.5 font-mono text-[0.625rem] font-bold uppercase tracking-[0.15em] border transition-colors duration-300 ${
                active
                  ? "bg-tertiary text-background border-tertiary"
                  : "text-tertiary bg-tertiary/10 border-tertiary/25 hover:border-tertiary"
              }`}
            >
              <bdi>{value}</bdi> <span className="ms-1 tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      <p className="flex items-center gap-3 font-mono text-[0.625rem] uppercase tracking-[0.3em] text-foreground/60" role="status" aria-live="polite">
        <span className="w-2 h-2 bg-primary" aria-hidden="true" />
        {resultCount} {tr("of", "من")} {totalCount} {tr("case(s)", "قضية")}
        {isFiltered ? tr(" match your filters", " تطابق اختيارك") : tr(" in the library", " في المكتبة")}
      </p>
    </div>
  );
}

export default React.memo(CaseFilters);
