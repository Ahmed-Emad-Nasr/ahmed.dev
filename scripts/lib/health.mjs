/*
 * scripts/lib/health.mjs — what the site's checks share (check-build, check-live,
 * check-visit, publish-report): the live address, a patient fetch, and one way
 * to report. In a workflow the findings go to .live-report.md, which the
 * "report" action (.github/actions/report) turns into one GitHub issue.
 */

import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = join(ROOT, "out");
export const REPORT = join(ROOT, ".live-report.md");
export const NAME = "Ahmed Emad Nasr";
export const DEFAULT_SITE = "https://ahmed-emad-nasr.github.io/ahmed.dev";

/* https always (GitHub can hand the address over as http://), localhost aside; no "/" at the end */
export const siteUrl = (raw = process.env.SITE_URL || DEFAULT_SITE) =>
  raw.replace(/^http:\/\/(?!localhost|127\.0\.0\.1)/i, "https://").replace(/\/+$/, "");

/* The pages the site cannot do without. When one of them is down, the site counts as broken. */
export const MAIN = ["/", "/blog", "/teaching", "/training", "/certificates", "/journey", "/labs", "/gallery", "/cv", "/videos", "/ar", "/ar/blog", "/ar/teaching", "/ar/certificates", "/ar/cv"];

export const args = process.argv.slice(2);
export const flag = (name) => args.includes(`--${name}`);
export const option = (name, fallback) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const why = (e) => e?.cause?.code || e?.cause?.message || e?.message || String(e);

/** fetch with a timeout and three tries; "too many requests" waits as long as the server asks (at most a minute) */
export async function get(url, init = {}, tries = 3) {
  for (let n = 1; ; n++) {
    try {
      const res = await fetch(url, { redirect: "follow", ...init, headers: { "User-Agent": "Mozilla/5.0 (compatible; ahmed.dev health check)", ...init.headers }, signal: AbortSignal.timeout(30000) });
      if (n < tries && (res.status === 429 || res.status >= 500)) {
        await res.body?.cancel();
        await sleep(Math.min(60, Number(res.headers.get("retry-after")) || n * 5) * 1000);
        continue;
      }
      return res;
    } catch (e) {
      if (n >= tries) throw new Error(why(e));
      await sleep(n * 2000);
    }
  }
}

/** Runs `job` over the list, `size` at a time */
export async function pool(list, size, job) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, list.length) }, async () => {
      while (i < list.length) await job(list[i++]);
    }),
  );
}

/** A part of the list that moves on every day, so the whole list is covered in list.length / size days */
export function todaysPart(list, size, day = Math.floor(Date.now() / 86400000)) {
  if (list.length <= size) return list;
  const parts = Math.ceil(list.length / size);
  return list.filter((_, i) => i % parts === day % parts);
}

/** A value for the next steps of the workflow */
export function output(values) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(values).map(([k, v]) => `${k}=${v}\n`).join(""));
}

/** Prints the result, adds it to the run's summary and — in a workflow — the problems to .live-report.md */
export function finish(title, checked, problems, notes = []) {
  const shown = problems.slice(0, 25);
  const list = shown.map((p) => `- ${p}`).join("\n") + (problems.length > shown.length ? `\n- …and ${problems.length - shown.length} more` : "");
  console.log(`${title}: ${problems.length ? `${problems.length} problem(s)` : "all good"}`);
  for (const c of checked) console.log(`  ${c}`);
  for (const n of notes) console.log(`  note: ${n}`);
  if (problems.length) console.log(list);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const lines = [...checked, ...notes].map((c) => `- ${c}`).join("\n");
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${problems.length ? "❌" : "✅"} ${title}\n\n${lines}\n${problems.length ? `\n**${problems.length} problem(s)**\n\n${list}\n` : ""}\n`);
  }
  if (problems.length && process.env.GITHUB_ACTIONS) {
    const before = existsSync(REPORT) ? readFileSync(REPORT, "utf8") : "";
    writeFileSync(REPORT, `${before}### ${title}\n\n${list}\n\n`);
  }
  return problems.length;
}
