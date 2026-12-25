/*
 * check-visit.mjs — does the site work for a visitor? Opens it in a real
 * browser, on a computer and on a phone, and does what a visitor does.
 *
 *   npm run build && npm run check:visit          the build (out/), served like GitHub Pages
 *   SITE_URL=https://… npm run check:visit -- --live    the live site
 *
 * Every main page (English and Arabic): it opens, shows text, no script error,
 * no file of the site missing, nothing blocked by the security policy, no
 * sideways scroll. Then: search with Ctrl+K, search the cases, switch the
 * theme, go to the Arabic version, open a case and see its pictures, the
 * contact form is there and asks for its fields (nothing is ever sent), and the
 * site opens without internet after a visit.
 *
 * Runs before every deploy, after it, and every morning on the live site. Each
 * step gets three tries. A main page that fails stops the deploy (exit code 1);
 * the other steps are reported and do not hold the site back. With --live it
 * only reports, and broken=true (for the workflow) means that a main page fails
 * on the computer AND on the phone, or three of them fail on one of the two.
 */

import { createRequire } from "node:module";
import { MAIN, finish, flag, output, siteUrl } from "./lib/health.mjs";
import { serveOut } from "./lib/serve-out.mjs";

const live = flag("live");
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)("playwright"));
} catch {
  console.log("check:visit skipped: needs Playwright —  npx playwright install chromium");
  process.exit(0);
}
const server = live ? { url: siteUrl(), close() {} } : await serveOut();
const SITE = server.url;
const host = new URL(SITE).host;
const browser = await chromium.launch();
const DEVICES = [
  { name: "computer", viewport: { width: 1366, height: 768 } },
  { name: "phone", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];
const failed = new Map(); // step → { on: [device], error, main }
const mainDown = (device) => [...failed.values()].filter((f) => f.main && f.on.includes(device.name) && !f.error.includes("HTTP 429")).length;
let steps = 0;

/* One step in a fresh page, three tries. `act` returns what went wrong, or nothing. */
async function step(device, name, main, act) {
  /* Three main pages down is an answer already: the rest would only wait for it */
  if (mainDown(device) >= 3) return;
  steps++;
  let error = "";
  for (let n = 1; n <= 3; n++) {
    const { name: _, ...settings } = device;
    const ctx = await browser.newContext({ ...settings, reducedMotion: "reduce" });
    /* the first-visit tips stay closed: they would cover what is being tested */
    await ctx.addInitScript(() => {
      try {
        localStorage.setItem("guide:all", "1");
      } catch {}
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    const wrong = [];
    page.on("pageerror", (e) => wrong.push(`script error: ${String(e.message || e).slice(0, 160)}`));
    page.on("console", (m) => {
      if (m.type() === "error" && /Content Security Policy|hydrat/i.test(m.text())) wrong.push(m.text().replace(/\s+/g, " ").slice(0, 200));
    });
    page.on("response", (r) => {
      const u = new URL(r.url());
      if (u.host === host && r.status() >= 400) wrong.push(`HTTP ${r.status()} for ${u.pathname}`);
    });
    try {
      const said = await act(page, ctx);
      error = said || wrong[0] || "";
    } catch (e) {
      error = String(e.message || e).replace(/\u001b\[[0-9;]*m/g, "").split("\n")[0].slice(0, 220);
      if (wrong.length) error += ` (${wrong[0]})`;
    }
    await ctx.close();
    if (!error) return;
  }
  const f = failed.get(name) ?? { on: [], error, main };
  f.on.push(device.name);
  failed.set(name, f);
}
const open = async (page, path) => {
  const res = await page.goto(SITE + path, { waitUntil: "load" });
  if (!res?.ok()) throw new Error(`HTTP ${res?.status()}`);
  /* the entry screen of the home page lifts by itself */
  await page.waitForFunction(() => document.body.innerText.trim().length > 300);
};

const visit = async (device) => {
  for (const path of MAIN)
    await step(device, path, true, async (page) => {
      await open(page, path);
      await page.waitForTimeout(700);
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (scroll > 1) return `the page is ${scroll}px wider than the screen`;
      if (path.startsWith("/ar") && !(await page.locator('[dir="rtl"]').count())) return "the page is not right to left";
    });

  await step(device, "Search the site (Ctrl+K)", false, async (page) => {
    await open(page, "/cv");
    await page.waitForTimeout(500);
    await page.keyboard.press("Control+k");
    const box = page.getByLabel("Search commands");
    await box.fill("CCNA");
    await page.locator('[role="option"]', { hasText: /CCNA/i }).first().waitFor();
  });
  await step(device, "Search the cases", false, async (page) => {
    await open(page, "/blog");
    const box = page.getByLabel("Search cases");
    const cases = page.locator('main a[href*="/blog/"]:visible');
    await box.fill("no such case exists");
    await page.getByText(/no cases match|nothing (found|matches)/i).first().waitFor();
    await box.fill("phishing");
    await cases.first().waitFor();
  });
  await step(device, "Light and dark theme", false, async (page) => {
    await open(page, "/cv");
    const theme = () => page.evaluate(() => document.documentElement.className + document.documentElement.dataset.theme);
    const before = await theme();
    await page.getByRole("button", { name: /Switch to (light|dark) mode/ }).first().click();
    await page.waitForFunction((b) => document.documentElement.className + document.documentElement.dataset.theme !== b, before);
  });
  await step(device, "From English to Arabic", false, async (page) => {
    await open(page, "/teaching");
    await page.locator('a[href$="/ar/teaching"]:visible').first().click();
    await page.waitForURL(/\/ar\/teaching$/);
    await page.locator('[dir="rtl"]').first().waitFor();
  });
  await step(device, "A case with its pictures", false, async (page) => {
    await open(page, "/blog/soc336-report");
    await page.waitForFunction(() => {
      const picture = document.querySelector("main img");
      picture?.scrollIntoView();
      return [...document.querySelectorAll("main img")].some((i) => i.complete && i.naturalWidth > 100);
    });
  });
  await step(device, "The contact form", false, async (page) => {
    await open(page, "/");
    /* the section is drawn when it comes near the screen, so look for it again after each scroll */
    await page.waitForFunction(() => {
      const email = document.querySelector('form input[type="email"]');
      (email ?? document.querySelector("#contact") ?? document.body.lastElementChild)?.scrollIntoView();
      return email && email.getBoundingClientRect().height > 0;
    });
    /* empty, so the browser itself refuses to send it */
    if (await page.evaluate(() => document.querySelector('form input[type="email"]').form.checkValidity())) return "the empty form would be sent: its fields are not required";
  });
  if (!device.isMobile)
    await step(device, "Without internet, after one visit", false, async (page, ctx) => {
      await open(page, "/cv");
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => 0));
      await page.reload();
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await page.reload({ waitUntil: "load" });
      await page.waitForTimeout(1000);
      await ctx.setOffline(true);
      await page.goto(`${SITE}/cv`);
      await page.waitForFunction(() => /ahmed emad/i.test(document.body.innerText));
    });
};
await Promise.all(DEVICES.map(visit));
await browser.close();
server.close();

const problems = [...failed].map(([name, f]) => `**${name}** — on the ${f.on.join(" and the ")}: ${f.error}`);
/* "HTTP 429" is GitHub asking for fewer requests, never a broken site */
const broken = DEVICES.some((d) => mainDown(d) >= 3) || [...failed.values()].some((f) => f.main && f.on.length > 1 && !f.error.includes("HTTP 429"));
const bad = [...failed.values()].reduce((n, f) => n + f.on.length, 0);
finish(`A visit in a real browser — ${live ? "the live site" : "the build"}`, [`${steps - bad} of ${steps} steps worked (computer and phone)`], problems);
output({ broken });
process.exit(!live && [...failed.values()].some((f) => f.main) ? 1 : 0);
