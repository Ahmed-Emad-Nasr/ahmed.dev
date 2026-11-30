/*
 * scripts/lychee-summary.mjs — turns lychee's JSON report into a short list
 * ( used by .github/workflows/links.yml )
 *
 *   node scripts/lychee-summary.mjs lychee/report.json > lychee/report.md
 *
 * lychee reports a broken link once for every page that shows it, so one
 * dead link in the footer filled the report 277 times (2.3 MB — more than
 * GitHub's 1 MB run summary takes). Here each broken URL is listed once,
 * with why it failed, on how many pages, and one of them. Never above 900 KB.
 */
import { readFileSync } from "node:fs";

const MAX = 900_000;
const report = JSON.parse(readFileSync(process.argv[2], "utf8"));

/* lychee's maps of failures, by page: fail_map (and error_map / timeout_map in some versions) */
const byUrl = new Map();
for (const [key, map] of Object.entries(report)) {
  if (!/^(fail|error|timeout)_map$/.test(key) || !map || typeof map !== "object") continue;
  for (const [page, items] of Object.entries(map)) {
    for (const item of items ?? []) {
      const url = item.url ?? item.uri ?? String(item);
      const status = item.status?.text ?? item.status?.code ?? item.status ?? "error";
      const entry = byUrl.get(url) ?? { status: String(status), pages: new Set() };
      entry.pages.add(page.replace(/^out\//, "/"));
      byUrl.set(url, entry);
    }
  }
}

const rows = [...byUrl.entries()].sort((a, b) => b[1].pages.size - a[1].pages.size);
let md = `## Broken external links: ${rows.length}\n\n`;
md += "Each link once — fix it in the data file where it is written (search the repo for the URL).\n\n";
md += "| Link | Why | Pages | For example |\n|---|---|---|---|\n";
const clean = (s) => String(s).replace(/\|/g, "\\|").replace(/\s+/g, " ").slice(0, 160);
for (const [url, { status, pages }] of rows) {
  const line = `| ${clean(url)} | ${clean(status)} | ${pages.size} | ${clean([...pages][0])} |\n`;
  if (md.length + line.length > MAX) {
    md += `\n…and more (the list was cut to fit GitHub's summary).\n`;
    break;
  }
  md += line;
}
process.stdout.write(md);
