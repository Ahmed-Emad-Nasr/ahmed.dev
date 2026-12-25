/*
 * publish-report.mjs — one report from all jobs of the deploy (nextjs.yml).
 *
 * Each job uploads what it found (.live-report.md) as "findings-<job>"; the
 * report job downloads them to findings/ and this puts them together, with the
 * jobs that failed without saying why, into .live-report.md. Nothing found and
 * nothing failed → no file, and the open issue is closed.
 */

import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { REPORT, ROOT } from "./lib/health.mjs";

const jobs = JSON.parse(process.env.JOBS || "{}");
const dir = join(ROOT, "findings");
const found = existsSync(dir)
  ? readdirSync(dir, { recursive: true })
      .map(String)
      .filter((f) => f.endsWith(".live-report.md"))
      .sort()
      .map((f) => readFileSync(join(dir, f), "utf8"))
  : [];
const failed = Object.keys(jobs).filter((name) => jobs[name].result === "failure");
const SAY = {
  verify: "a check failed (lint, types, data or assets), so nothing was published",
  build: "the build or its checks failed, so nothing was published",
  deploy: "GitHub Pages did not take the new version, two times",
  live: "the check of the live site did not run to the end",
  broken: "the new version is broken for visitors",
  restore: "the last good version could NOT be put back",
};

if (!found.length && !failed.length) {
  rmSync(REPORT, { force: true });
  console.log("nothing to report");
  process.exit(0);
}
const head =
  jobs.restore?.result === "success"
    ? "**The new version was broken for visitors, so the last good version is back on the site.** Fix the problem below and push again; until then the daily deploy tries the same code every morning."
    : jobs.deploy?.result === "success"
      ? "The new version is published. This was found on the way:"
      : "**The new version was not published.** Visitors still have the last good version.";
const list = failed.map((name) => `- **${name}**: ${SAY[name] ?? "failed"}`).join("\n");
writeFileSync(REPORT, `${head}\n\n${list ? `${list}\n\n` : ""}${found.join("")}`);
console.log(readFileSync(REPORT, "utf8"));
