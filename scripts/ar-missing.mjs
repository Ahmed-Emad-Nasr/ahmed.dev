#!/usr/bin/env node
/*
 * ar-missing.mjs — which sentences are still English on the Arabic pages?
 *
 *   npm run ar:missing            prints them, ready to paste into data/ar/*.json
 *   npm run ar:missing -- --all   also the lab write-ups that stay English on purpose
 *
 * It builds the site once (about half a minute) while lib/arabic.ts writes
 * down every sentence it finds no Arabic for. Nothing here is an error: a
 * sentence without a translation is shown in English. Translate the ones you
 * want, or — for a name, a tool or a command — add it to data/ar/same.json.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "ar-missing-"));
const file = join(dir, "report.txt");

console.log("Building the site to see what the Arabic pages ask for…");
const build = spawnSync(process.execPath, [join(ROOT, "node_modules", "next", "dist", "bin", "next"), "build"], {
  cwd: ROOT,
  env: { ...process.env, AR_REPORT: file },
  encoding: "utf8",
});
if (build.status !== 0) {
  console.error(build.stdout, build.stderr);
  process.exit(1);
}

const found = existsSync(file) ? [...new Set(readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)))] : [];
rmSync(dir, { recursive: true, force: true });

/* A hands-on lab's steps stay in English on purpose (data/ar/README.md):
   its page says so in Arabic. --all lists them too. */
const { default: labs } = await import(new URL("../data/ar/stays-english.json", import.meta.url), { with: { type: "json" } });
const onPurpose = new Set(labs);
const left = process.argv.includes("--all") ? found : found.filter((s) => !onPurpose.has(s));

for (const s of left) console.log(`  ${JSON.stringify(s)}: "",`);
console.log(left.length ? `\n${left.length} sentence(s) without Arabic. Paste the ones you want into data/ar/*.json.` : "\nEverything on the Arabic pages is translated.");
if (found.length !== left.length) console.log(`(${found.length - left.length} sentences of the hands-on labs stay English on purpose: --all shows them.)`);
