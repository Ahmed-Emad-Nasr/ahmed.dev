/*
 * check-live.mjs — is the LIVE site healthy?
 *
 *   npm run health:live                 the public address
 *   SITE_URL=https://… npm run health:live
 *   --wait           first wait (up to 12 minutes) until the version of this
 *                    commit is the one being served — right after a deploy
 *   --sample=120     how many pages and how many images of the sitemap to open
 *                    (another part every day)
 *
 * Runs after every deploy (nextjs.yml) and every morning (site-health.yml).
 * Checks the site people actually see, not the build:
 *   · the main pages open (200) and carry the name; the Arabic ones are right to left
 *   · a part of the pages and images listed in sitemap.xml open
 *   · the CV PDF downloads as a PDF
 *   · a wrong address shows the site's own 404 page; nothing private is served;
 *     robots.txt names the sitemap
 *   · the daily sync is still reading YouTube / TryHackMe (data/live-stats.ts
 *     "checked" no older than a week — older means the API key or the
 *     public pages stopped answering)
 *   · the last deploy is recent (build.json, no older than 3 days)
 * Findings go to .live-report.md (one GitHub issue, or a failed run when Issues
 * are off). For the workflow: broken=true only when a main page is down or many
 * addresses fail — then the last good version is put back. One missing image is
 * reported, not a reason for that. Uses only Node's own fetch — no install needed.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MAIN, NAME, ROOT, finish, flag, get, option, output, pool, siteUrl, sleep, todaysPart, why } from "./lib/health.mjs";

const SITE = siteUrl();
const ON_PAGES = /\.github\.io\//.test(`${SITE}/`);
const SAMPLE = Number(option("sample", 120));
const sha = process.env.GITHUB_SHA ?? "";
const problems = [];
const checked = [];
const notes = [];
let broken = false;

/* GitHub Pages itself may have a bad day: then the site is not to blame and nothing should be put back */
let incident = "";
if (ON_PAGES) {
  try {
    const { components } = await (await get("https://www.githubstatus.com/api/v2/components.json", {}, 1)).json();
    const pages = components.find((c) => c.name === "Pages");
    if (pages && pages.status !== "operational") incident = pages.status.replace(/_/g, " ");
  } catch {
    /* the status page could not be read: go on */
  }
}
if (incident) notes.push(`GitHub reports a problem with GitHub Pages right now (${incident}) — https://www.githubstatus.com`);

/* Which version is live? */
const readBuild = async () => {
  try {
    const res = await get(`${SITE}/build.json?check=${Date.now()}`, { headers: { "Cache-Control": "no-cache" } }, 2);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
};
let build = await readBuild();
if (flag("wait") && sha) {
  /* A run number too: the daily deploy publishes the same commit again */
  const mine = () => build?.commit === sha && (!process.env.GITHUB_RUN_ID || build.run === process.env.GITHUB_RUN_ID);
  const until = Date.now() + Number(option("wait-minutes", 12)) * 60000;
  while (!mine() && Date.now() < until) {
    await sleep(15000);
    build = await readBuild();
  }
  if (!mine()) problems.push(`the new version (${sha.slice(0, 7)}) does not show on the live site yet; it serves ${build ? `${build.commit.slice(0, 7)}, built ${build.built.slice(0, 16)}` : "a version without build.json"}`);
}
if (build) {
  checked.push(`version ${build.commit.slice(0, 7)}, built ${build.built.slice(0, 16).replace("T", " ")} UTC, ${build.pages} pages`);
  const days = (Date.now() - Date.parse(build.built)) / 86400000;
  if (days > 3) problems.push(`the live site was last deployed ${Math.floor(days)} days ago (${build.built.slice(0, 10)}) — the daily deploy has stopped; see the Actions tab`);
}

/* The main pages: open, and the name is on them. Three looks, a minute apart, before a page counts as down */
let down = [];
let busy = 0;
for (let round = 1; ; round++) {
  down = [];
  busy = 0;
  await pool(MAIN, 4, async (path) => {
    const url = `${SITE}${path}`;
    try {
      const res = await get(url);
      const html = await res.text();
      if (res.status === 429) busy++;
      else if (!res.ok) down.push(`${url} → HTTP ${res.status}`);
      else if (!html.includes(NAME)) down.push(`${url} opens but does not show "${NAME}" — the page may be broken`);
      else if (path.startsWith("/ar") && !/\bdir="rtl"/.test(html)) down.push(`${url} opens but is not right to left`);
    } catch (e) {
      down.push(`${url} → ${why(e)}`);
    }
  });
  if (!down.length || round === 3) break;
  await sleep(Number(option("pause", 60)) * 1000);
}
if (down.length) {
  broken = true;
  problems.push(...down);
}
checked.push(`${MAIN.length - down.length - busy} of ${MAIN.length} main pages open`);

/* A part of everything in the sitemap */
let sitemap = "";
try {
  const res = await get(`${SITE}/sitemap.xml`);
  if (!res.ok) problems.push(`sitemap.xml → HTTP ${res.status}`);
  else sitemap = await res.text();
} catch (e) {
  problems.push(`sitemap.xml → ${why(e)}`);
}
if (sitemap) {
  /* The sitemap names the address the site was built for; check the same
     paths on SITE (the same address in the real runs, a test server locally) */
  const builtFor = sitemap.match(/<loc>([^<]+?)\/?<\/loc>/)?.[1] ?? SITE;
  if (ON_PAGES && builtFor !== SITE) problems.push(`sitemap.xml is made for another address (${builtFor})`);
  const here = (u) => (u.startsWith(builtFor) ? SITE + u.slice(builtFor.length) : u);
  const list = (re) => [...new Set([...sitemap.matchAll(re)].map((m) => here(m[1].replace(/&amp;/g, "&"))))].filter((u) => u.startsWith(SITE));
  const pages = list(/<loc>([^<]+)<\/loc>/g);
  const images = list(/<image:loc>([^<]+)<\/image:loc>/g);
  const part = [...todaysPart(pages, SAMPLE), ...todaysPart(images, SAMPLE)];
  const bad = [];
  let refused = 0;
  await pool(part, 6, async (url) => {
    try {
      const res = await get(url, { method: "HEAD" });
      if (res.status === 429) refused++;
      else if (!res.ok) bad.push(`${url} → HTTP ${res.status}`);
    } catch (e) {
      bad.push(`${url} → ${why(e)}`);
    }
  });
  busy += refused;
  problems.push(...bad);
  if (bad.length > Math.max(5, part.length * 0.05)) broken = true;
  checked.push(`${part.length - refused} of the ${pages.length} pages and ${images.length} images in the sitemap (another part every day)`);
}
if (busy) notes.push(`${busy} address(es) not checked: GitHub asked for fewer requests`);

/* The CV PDF (the link on /cv) */
try {
  const html = await (await get(`${SITE}/cv`)).text();
  const pdf = html.match(/href="([^"]+\.pdf)"/)?.[1];
  if (!pdf) problems.push("/cv has no link to the CV PDF");
  else {
    const url = new URL(pdf, `${SITE}/cv`).href;
    const res = await get(url, { method: "HEAD" });
    if (res.status !== 429 && (!res.ok || !/pdf/i.test(res.headers.get("content-type") ?? ""))) problems.push(`CV PDF ${url} → HTTP ${res.status} ${res.headers.get("content-type") ?? ""}`);
    else checked.push("the CV PDF");
  }
} catch (e) {
  problems.push(`CV PDF → ${why(e)}`);
}

/* Around the pages: the 404 page, private files, robots.txt */
try {
  const res = await get(`${SITE}/no-such-page-${Date.now()}`);
  if (res.status !== 404) problems.push(`a wrong address answers HTTP ${res.status} instead of 404`);
  else if (!(await res.text()).includes(NAME)) problems.push("a wrong address does not show the site's own 404 page");
  const open = [];
  for (const path of [".env", ".env.local", "package.json", "data/live-stats.ts", ".live-report.md"]) if ((await get(`${SITE}/${path}`, { method: "HEAD" }, 1)).ok) open.push(path);
  for (const path of open) problems.push(`\`${path}\` is public and should not be`);
  if (ON_PAGES) {
    const robots = await (await get(new URL("/robots.txt", SITE).href)).text();
    if (!robots.includes(`${SITE}/sitemap.xml`)) problems.push(`${new URL("/robots.txt", SITE).href} no longer names this site's sitemap (it is in the repository Ahmed-Emad-Nasr.github.io)`);
  }
  checked.push("the 404 page, private files, robots.txt");
} catch (e) {
  problems.push(`the 404 page or robots.txt → ${why(e)}`);
}

/* The daily numbers sync (repo data) */
const stats = join(ROOT, "data", "live-stats.ts");
if (existsSync(stats)) {
  const day = readFileSync(stats, "utf8").match(/"checked":\s*"(\d{4}-\d{2}-\d{2})"/)?.[1];
  if (day) {
    const days = (Date.now() - Date.parse(day)) / 86400000;
    if (days > 7)
      problems.push(
        `YouTube / TryHackMe numbers were last read ${Math.floor(days)} days ago (${day}). The YOUTUBE_API_KEY secret may have expired or been restricted, or the public pages changed — see the "npm run stats:sync" step of the last deploy`,
      );
    else checked.push(`YouTube / TryHackMe numbers read on ${day}`);
  }
}

if (incident) broken = false;
finish(`The live site — ${SITE}`, checked, problems, notes);
output({ broken });
