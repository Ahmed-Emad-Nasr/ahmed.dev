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
 * Tells the workflow how many are dead for sure (step output "dead").
 */
import { appendFileSync, readFileSync } from "node:fs";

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

/* Dead for sure: the address or the whole site is gone. Anything else (a site
   that refuses programs, answers slowly, or only answers inside its country —
   many .eg sites) cannot be judged from GitHub's machines: it is listed for a
   look, and never counts as broken. */
const DEAD = /\b(404|410)\b|not found|gone|dns|resolve|name or service not known|no such host/i;
const rows = [...byUrl.entries()].sort((a, b) => b[1].pages.size - a[1].pages.size);
const dead = rows.filter(([, r]) => DEAD.test(r.status));
const unsure = rows.filter(([, r]) => !DEAD.test(r.status));

const clean = (s) => String(s).replace(/\|/g, "\\|").replace(/\s+/g, " ").slice(0, 160);
const table = (list) => `| Link | Why | Pages | For example |\n|---|---|---|---|\n${list.map(([url, { status, pages }]) => `| ${clean(url)} | ${clean(status)} | ${pages.size} | ${clean([...pages][0])} |`).join("\n")}\n`;
let md = "";
if (dead.length) md += `## Dead external links: ${dead.length}\n\nEach link once — fix it in the data file where it is written (search the repo for the URL).\n\n${table(dead)}\n`;
if (unsure.length) md += `## Could not be checked: ${unsure.length}\n\nThese sites refused the check or did not answer in time. Open one yourself if you are in doubt; nothing to do otherwise.\n\n${table(unsure)}`;
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `dead=${dead.length}\n`);
process.stdout.write(md.length > MAX ? `${md.slice(0, md.lastIndexOf("\n", MAX))}\n\n…and more (the list was cut to fit GitHub's summary).\n` : md);
