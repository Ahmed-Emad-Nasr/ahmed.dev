/*
 * build-info.mjs — writes out/build.json: which commit this build is, when it
 * was made and how many pages it has. Runs by itself after every build
 * ("postbuild" in package.json). The health checks read it from the live site
 * to know which version visitors get (scripts/check-live.mjs), and "Restore an
 * earlier version" to know which one came before it. No page loads it.
 */

import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { OUT } from "./lib/health.mjs";

let pages = 0;
let files = 0;
let bytes = 0;
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, e.name);
    if (e.isDirectory()) walk(f);
    else {
      files++;
      bytes += statSync(f).size;
      if (e.name.endsWith(".html")) pages++;
    }
  }
};
walk(OUT);
const info = { commit: process.env.GITHUB_SHA ?? "local", run: process.env.GITHUB_RUN_ID ?? "", built: new Date().toISOString(), pages, files, bytes };
writeFileSync(join(OUT, "build.json"), `${JSON.stringify(info)}\n`);
console.log(`build-info: ${pages} pages, ${files} files, ${Math.round(bytes / 1e6)} MB`);
