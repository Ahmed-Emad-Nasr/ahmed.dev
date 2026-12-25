/*
 * find-version.mjs — which earlier deploy should be put back? (restore.yml)
 *
 *   VERSION=previous | "last good"    RUN=<run number> wins over it
 *
 * Reads the runs of "Deploy to Pages" (nextjs.yml) through GitHub's API: only
 * runs that ended without a problem count, and only while their files are kept
 * (two weeks). "previous" is the newest one older than the version that is live
 * now (build.json says which run made it). Writes run=<id> for the next step.
 */

import { appendFileSync } from "node:fs";
import { get, output, siteUrl } from "./lib/health.mjs";

const repo = process.env.GITHUB_REPOSITORY;
const api = async (path) => {
  const res = await get(`${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${repo}/${path}`, { headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(`GitHub answered HTTP ${res.status} for ${path}`);
  return res.json();
};
const kept = async (id) => (await api(`actions/runs/${id}/artifacts?name=github-pages`)).artifacts.some((a) => !a.expired);
const stop = (text) => {
  console.log(`::error::${text}`);
  process.exit(1);
};

const wanted = (process.env.RUN ?? "").match(/\d{6,}/)?.[0];
let chosen;
if (wanted) {
  chosen = await api(`actions/runs/${wanted}`).catch((e) => stop(`Run ${wanted} was not found (${e.message})`));
  if (!(await kept(chosen.id))) stop(`The files of run ${wanted} are no longer kept (they stay for two weeks)`);
} else {
  const { workflow_runs: runs } = await api("actions/workflows/nextjs.yml/runs?status=success&per_page=40");
  let live = "";
  try {
    const res = await get(`${siteUrl()}/build.json?check=${Date.now()}`);
    if (res.ok) live = String((await res.json()).run ?? "");
  } catch {
    /* the site is down: then the newest good version is the one to take */
  }
  const liveRun = runs.find((r) => String(r.id) === live);
  const older = runs.filter((r) => String(r.id) !== process.env.GITHUB_RUN_ID && (process.env.VERSION !== "previous" || !liveRun || Date.parse(r.created_at) < Date.parse(liveRun.created_at)));
  for (const run of older) {
    if (await kept(run.id)) {
      chosen = run;
      break;
    }
  }
  if (!chosen) stop("No earlier version is kept yet. Every deploy keeps its files from now on, for two weeks.");
}
const text = `run ${chosen.run_number} of ${chosen.created_at.slice(0, 16).replace("T", " ")} UTC, commit ${chosen.head_sha.slice(0, 7)}: ${chosen.html_url}`;
console.log(`Version to put back: ${text}`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Version put back\n\n${text}\n`);
output({ run: chosen.id });
