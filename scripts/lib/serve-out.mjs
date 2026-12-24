/*
 * scripts/lib/serve-out.mjs — serves the static export (out/) the way
 * GitHub Pages does: under the base path, "/x" → x.html, 404.html for
 * anything missing. Used by the live checks (a11y-audit, layout-audit),
 * which need the built site in a real browser.
 */

import { createServer } from "node:http";
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".webmanifest": "application/manifest+json",
};

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/ahmed.dev";

/** Starts the server on a free port; resolves { url, close } */
export function serveOut(root = join(process.cwd(), "out")) {
  if (!existsSync(join(root, "index.html"))) {
    console.error("No build in out/ — run `npm run build` first.");
    process.exit(1);
  }
  const server = createServer((req, res) => {
    let path = decodeURIComponent((req.url || "/").split("?")[0]);
    if (BASE_PATH && !path.startsWith(BASE_PATH)) {
      res.writeHead(404);
      return res.end();
    }
    path = path.slice(BASE_PATH.length) || "/";
    const file = join(root, path);
    const hit = [file, `${file}.html`, join(file, "index.html")].find((f) => existsSync(f) && statSync(f).isFile());
    if (!hit) {
      res.writeHead(404, { "content-type": TYPES[".html"] });
      return res.end(readFileSync(join(root, "404.html")));
    }
    res.writeHead(200, { "content-type": TYPES[extname(hit)] || "application/octet-stream" });
    createReadStream(hit).pipe(res);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ url: `http://127.0.0.1:${port}${BASE_PATH}`, close: () => server.close() });
    });
  });
}

/** One page of each kind the site has, from the build itself */
export function samplePages(root = join(process.cwd(), "out")) {
  const pages = ["/", "/this-page-does-not-exist"];
  /* The pages of their own (lib/routes.ts) */
  for (const page of ["blog", "teaching", "gallery", "ar/teaching", "cv", "videos", "training", "ar/training", "ar/gallery", "attack", "journey", "ar", "ar/blog", "ar/cv", "ar/journey", "ar/labs", "ar/videos", "ar/certificates", "ar/attack", "ar/donate", "ar/blog/soc336-report", "ar/blog/owasp-juice-shop", "ar/attack/T1059", "ar/journey/tryhackme", "ar/projects/webp-converter", "ar/writeups/tryhackme"]) if (existsSync(join(root, `${page}.html`))) pages.push(`/${page}`);
  const blogDir = join(root, "blog");
  const html = (name) => existsSync(join(blogDir, `${name}.html`));
  /* A case with a full case file and ones without */
  for (const id of ["soc336-report", "3omda-custom-detection-rules", "owasp-juice-shop"]) if (html(id)) pages.push(`/blog/${id}`);
  /* One video page (app/videos/[slug]) */
  const videosDir = join(root, "videos");
  const video = existsSync(videosDir) && readdirSync(videosDir).find((f) => f.endsWith(".html"));
  if (video) pages.push(`/videos/${video.slice(0, -5)}`);
  /* One ATT&CK technique, one platform's write-ups, one tool page, journey pages of three kinds */
  for (const page of ["attack/T1059", "writeups/tryhackme", "projects/webp-converter", "journey/2026-banque-misr-instructor", "journey/abdelrahman-ahmed", "journey/tryhackme"]) if (existsSync(join(root, `${page}.html`))) pages.push(`/${page}`);
  return pages;
}
