/*
 * check-build.mjs — is the finished build (out/) complete and safe to publish?
 *
 *   npm run build && npm run check:build
 *
 * Runs in the deploy right before the upload (.github/workflows/nextjs.yml);
 * when it fails nothing is published and visitors keep the version they have.
 * The links are checked by check-links.mjs; this looks at the rest:
 *   · the main pages are there with their content, the Arabic ones right to left
 *   · every page has its Arabic version, and the other way round
 *   · the CV is a real PDF; the 404 page, the sitemap, robots.txt and the
 *     offline worker exist
 *   · every inline script is allowed by its page's security policy
 *   · nothing private slipped in (.env, keys, source maps, reports)
 *   · the size fits GitHub Pages (1 GB)
 *   · the site did not lose a big part of its pages by accident (compared with
 *     the live one, when it can be reached)
 */

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { MAIN, NAME, OUT, finish, get, siteUrl, why } from "./lib/health.mjs";

if (!existsSync(join(OUT, "index.html"))) {
  console.error("✖ out/ not found. Run `npm run build` first.");
  process.exit(1);
}
const files = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, e.name);
    if (e.isDirectory()) walk(f);
    else files.push(relative(OUT, f).split(/[\\/]/).join("/"));
  }
};
walk(OUT);
const have = new Set(files);
const read = (f) => readFileSync(join(OUT, f), "utf8");
const problems = [];
const checked = [];
const notes = [];

/* 1. The main pages */
for (const path of MAIN) {
  const file = path === "/" ? "index.html" : `${path.slice(1)}.html`;
  if (!have.has(file)) problems.push(`the page \`${path}\` is missing`);
  else {
    const html = read(file);
    if (!html.includes(NAME)) problems.push(`the page \`${path}\` does not show "${NAME}"`);
    if (path.startsWith("/ar") && !/<[a-z]+[^>]*\bdir="rtl"/.test(html)) problems.push(`the Arabic page \`${path}\` is not right to left`);
  }
}
checked.push(`${MAIN.length} main pages`);

/* 2. English and Arabic side by side. /sadaqa is Arabic already, and errors have one page. */
const ONE_LANGUAGE = new Set(["404.html", "_not-found.html", "index.html", "ar.html", "sadaqa.html"]);
const pages = files.filter((f) => f.endsWith(".html"));
const english = pages.filter((f) => !f.startsWith("ar/") && !ONE_LANGUAGE.has(f));
const noArabic = english.filter((f) => !have.has(`ar/${f}`));
const noEnglish = pages.filter((f) => f.startsWith("ar/") && !have.has(f.slice(3)));
for (const f of noArabic) problems.push(`\`/${f.slice(0, -5)}\` has no Arabic version (data/ar/README.md)`);
for (const f of noEnglish) problems.push(`\`/${f.slice(0, -5)}\` has no English version`);
checked.push(`${pages.length} pages, ${english.length - noArabic.length} of ${english.length} in both languages`);

/* 3. The files around the pages */
for (const f of ["404.html", "sitemap.xml", "robots.txt", "sw.js", "manifest.webmanifest", "build.json"]) if (!have.has(f)) problems.push(`\`${f}\` is missing`);
const cv = read("cv.html").match(/href="[^"]*\/(Assets\/cv\/[^"]+\.pdf)"/)?.[1];
if (!cv || !have.has(decodeURIComponent(cv))) problems.push("the CV PDF linked on /cv is missing");
else if (readFileSync(join(OUT, decodeURIComponent(cv))).subarray(0, 5).toString() !== "%PDF-") problems.push(`\`${cv}\` is not a PDF`);

/* 4. The security policy of each page lists its own inline scripts by hash (csp-hashes.mjs). One that is not listed does not run. */
let blocked = 0;
for (const f of pages) {
  const html = read(f);
  const policy = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1];
  if (!policy) {
    problems.push(`\`/${f}\` has no security policy`);
    continue;
  }
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attrs) || /type="(application\/(ld\+)?json|speculationrules)"/.test(attrs) || !code) continue;
    if (!policy.includes(`sha256-${createHash("sha256").update(code).digest("base64")}`)) {
      if (blocked++ < 5) problems.push(`\`/${f}\` has an inline script that its security policy blocks: ${code.slice(0, 60)}…`);
      break;
    }
  }
}
if (blocked > 5) problems.push(`…and ${blocked - 5} more pages with a blocked script`);
checked.push("the inline scripts of every page against its security policy");

/* 5. Nothing private */
const PRIVATE = /(^|\/)(\.env[^/]*|\.cv-sync-report\.md|\.live-report\.md|[^/]*\.(pem|key|p12|pfx|map|tsx?|bak|orig)|node_modules)(\/|$)/i;
const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY|\bgh[pousr]_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{50}|\bAIza[0-9A-Za-z_-]{35}\b|\bsk_live_[A-Za-z0-9]{16}/;
for (const f of files) {
  if (PRIVATE.test(f)) problems.push(`\`${f}\` should not be public`);
  else if (/\.(html|js|json|css|txt|xml)$/.test(f)) {
    const m = read(f).match(SECRET);
    if (m) problems.push(`\`${f}\` contains what looks like a real key (${m[0].slice(0, 8)}…)`);
  }
}
checked.push("every file searched for keys and private files");

/* 6. Size: GitHub Pages takes sites up to 1 GB */
const mb = files.reduce((n, f) => n + statSync(join(OUT, f)).size, 0) / 1e6;
if (mb > 950) problems.push(`the site is ${mb.toFixed(0)} MB; GitHub Pages stops at 1 GB`);
else if (mb > 750) notes.push(`the site is ${mb.toFixed(0)} MB; GitHub Pages stops at 1 GB, so big new images need care`);
checked.push(`${files.length} files, ${mb.toFixed(0)} MB (the limit is 1 GB)`);

/* 7. Against the live site */
try {
  const res = await get(`${siteUrl()}/build.json`, {}, 2);
  if (!res.ok) notes.push(`the live site has no build.json yet (HTTP ${res.status}), so its number of pages was not compared`);
  else {
    const live = (await res.json()).pages;
    if (live && pages.length < live * 0.8) problems.push(`this build has ${pages.length} pages and the live site has ${live}: a big part is missing. Removed on purpose? Run the workflow by hand with "Publish even if a check fails"`);
    else checked.push(`${pages.length} pages here, ${live} on the live site`);
  }
} catch (e) {
  notes.push(`the live site could not be reached (${why(e)}), so its number of pages was not compared`);
}

process.exit(finish("The finished build", checked, problems, notes) ? 1 : 0);
