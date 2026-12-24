# Architecture

A static Next.js 16 export (`output: "export"`) served by GitHub Pages under
`/ahmed.dev` (the deploy workflow sets the base path from the repository:
`/ahmed.dev` here, `""` if it is ever deployed from `Ahmed-Emad-Nasr.github.io`). Pages: the portfolio (`/`), the blog (`/blog`), teaching
(`/teaching`), the certificates (`/certificates`, one page each at `/certificates/<slug>`), the photo gallery (`/gallery`), the journey (`/journey` — the path, the platforms, the recommendations and the sport, one page each at `/journey/<slug>`, data/journey.ts), plus one static page per case
(`/blog/<id>`). Every one of them also exists in Arabic at the same address
with `/ar` in front (see [Two languages](#two-languages)). Which section lives on which page is `SECTION_PAGE` in
`lib/routes.ts` — the navbar, the command palette, the `g` shortcuts and old
`/#cases`-style links all follow it.
Everything is built at build time; there is no server.

## Folders

| Folder | Rule |
|---|---|
| `app/` | Routes only. Pages are Server Components that read `data/` and pass finished values down. |
| `components/layout/` | Mounted on every page (from `app/layout.tsx` or `PageShell.tsx`, the frame of every page except home). |
| `components/ui/` | Small shared building blocks; `kit.tsx` holds the shared class strings (strings and tiny markup only — nothing with behaviour, so borrowing a class never drags a navbar into a section's chunk). |
| `components/home/`, `components/blog/`, `components/gallery/` | One file per section. Each folder has a `dynamic.tsx` (the code-splitting list); all of them are arranged by `app/page.tsx`. |
| `app/ar/` | The Arabic twin of each route: metadata + `<ArabicPage>` around the English page. No layout or content of its own. |
| `data/` | Content only. `cases.ts`, `case-details.ts` and `attack.ts` are large — keep them out of client components (see below). |
| `lib/` | Helpers with no UI: URLs (`site.ts`), JSON-LD (`seo.ts`), paths and case kinds (`shared.ts`), the old-page forwarding (`routes.ts`), scrolling (`scroll.ts`). |
| `lib/perf/` | Everything that decides *when* work happens. |

## Two languages

`/blog` and `/ar/blog` are two routes that draw **the same components**.
Nothing is copied: only the words differ.

```mermaid
flowchart LR
  E["app/blog/page.tsx"] --> C["components/blog/*"]
  A["app/ar/blog/page.tsx<br/>metadata + &lt;ArabicPage&gt;"] --> E
  D["data/*.ts<br/>English content"] --> L["localized()"]
  J["data/ar/*.json<br/>sentence → الترجمة"] --> L
  L --> C
  T["tr('English', 'العربية')"] --> C
```

| Piece | What it does |
|---|---|
| `lib/i18n.ts` | the language of an address, the same page in the other language, `hreflang`, Arabic plurals |
| `lib/lang-server.ts` / `lib/use-lang.ts` | `getT()` / `useLang()` → `tr("English", "العربية")` in server / client components |
| `localized(DATA)` → `lib/arabic.ts` | a copy of any data object with its sentences looked up in `data/ar/*.json` (server only — the lists never reach the browser) |
| `components/layout/ArabicPage.tsx` | sets the page's language, `dir="rtl"`, the Cairo font and the metadata |
| `components/ui/SiteLink.tsx` | the `<Link>` to use everywhere: it keeps the reader in their language |
| `lib/dates.ts` | dates as words, in both languages |
| `AR_PAGES` in `scripts/og/generate-case-og.mjs` + `arabicShareImage()` in `lib/og.ts` | the Arabic share cards (what WhatsApp and LinkedIn show for an `/ar` link) |
| `lib/search.ts` | how searches compare words (any order; one spelling for أ/إ/ا, ة/ه, ى/ي) |

Rules that keep it working:

- **No translation = English**, drawn left to right (`stillEnglish()` in
  `lib/i18n.ts`). A new case, video or badge added by the daily job shows up
  on the Arabic pages at once.
- **Left and right come from the direction:** `ms-` / `me-` / `ps-` / `start-`
  / `end-` / `text-start`, never `ml-` / `left-` / `text-left`. Arrow icons
  mirror by themselves (`.lang-ar` block in `app/globals.css`).
- **Diagrams, code, indicators and tag chips stay left to right.**
- `data/training.ts`, `data/gallery-copy.ts`, `data/certificates-copy.ts`,
  `data/donate-copy.ts` and `data/teaching-ar.ts` hold both languages
  themselves (written before the lists): change both there.
- A browser set to Arabic is offered the Arabic page once
  (`components/layout/PageGuide.tsx`); nobody is redirected.
- `scripts/csp-hashes.mjs` writes `<html lang="ar">` into the files of `out/ar/`.

`npm run ar:missing` lists what is still English; `data/ar/README.md` says how
to write a translation.

## Server and client

Server Components ship no JavaScript, so pages and text sections stay on the
server. A client component pulls everything it imports into the browser, so:

- client components never import `data/cases.ts`, `data/case-details.ts` or
  `data/attack.ts` — the page computes what they need (`data/live-copy.ts`,
  `lib/library-data.ts`) at build time and passes it as props
  (`AttackCoverage coverage={attackCoverage}`) or, when it is large,
  writes it to a static JSON file the section fetches together with its
  code (`app/library.json/route.ts` → `CaseLibrary` in
  `components/blog/CaseLibraryLoader.tsx` — ~100 KB the home HTML no longer carries). Client files may only
  `import type` from `lib/library-data.ts`: a value import would bundle every
  case file, IOC and timeline into the browser. The one exception is the
  hidden terminal, a chunk that loads only when someone opens it;
- `data/portfolio-data.ts` is read by client sections, so it must stay free
  of those imports too;
- `data/profile.ts` (name, roles, contact) is the only content in the first
  download: the hero, footer bar, palette and terminal import `PROFILE` from
  it, never `PORTFOLIO_DATA` — that object carries every project and job, and
  loads later with the sections that show them. The hero's project count and
  language codes arrive as props from `app/page.tsx` for the same reason.

Libraries that are not needed to paint stay out of the first download too:
`focus-trap` (fetched in idle time / when a dialog opens —
`lib/use-focus-trap.ts`), the
lightbox, the command palette and the terminal.

## How a page loads

1. **In the HTML:** everything — the navbar, the intro loader, every section
   of the home page (as on Sensei-Dev), the case pages' content, and each
   page's metadata / JSON-LD. Only the case library's cards are filled in by
   the browser, from `/library.json`, right after load (a skeleton holds
   `#cases` until then).
2. **Split per section:** every section is its own JavaScript chunk —
   `next/dynamic` imports in `components/home/dynamic.tsx`,
   `components/blog/dynamic.tsx` and `components/gallery/dynamic.tsx`.
   As on Sensei-Dev those files are NOT client modules: a section that is a
   Server Component stays one — rendered on the server, its code and the data
   it reads never shipped as JavaScript. Only sections that say "use client"
   themselves send code. Browser-only parts (`ssr: false`) live in client
   files of their own: `components/home/client-only.tsx` (back-to-top button) and
   `components/blog/CaseLibraryLoader.tsx` (the case library). Global visual effects that are not needed
   for first paint are deferred by `components/layout/DeferredGlobalEffects.tsx`
   until the browser is idle.
3. **Ahead of time, only what is opened on demand:** the command palette,
   shortcuts help and lightboxes are `preloadable()` (`lib/perf/lazy.tsx`):
   their code downloads in idle time so they open at once. A case page is
   fetched only when the visitor reaches for its card (mouse over, touch,
   keyboard focus — `components/blog/CaseCard.tsx`), not all of them on every
   visit.
4. **Idle queue:** all background work goes through `whenIdle()` in
   `lib/perf/schedule.ts` — one task at a time, only after load, in idle time,
   and never while the reader is scrolling.
5. **Off-screen animations pause:** `lib/perf/OffscreenAnimations.tsx` tags
   infinite CSS loops when they start and pauses them (via `data-offscreen`)
   while their section is off screen; script loops (`element.animate`) are
   paused through the Animation API.

Links to other pages are plain `next/link` with `prefetch={false}`: nothing
is downloaded just because a link is on screen. `lib/perf/HoverPrefetch.tsx`
loads a page once the mouse rests on its link (65 ms), a finger touches it or
it gets keyboard focus, so the click opens at once; skipped on Save-Data/2G.

## Jumps

Every in-page jump (nav, palette, `g` shortcuts, `#hash` arrivals, filtered
library links) goes through `scrollToHash()` in `lib/perf/jump.ts`: it jumps
**instantly** under the fixed header (every section is already in the page). For a few seconds after, it corrects
the position if late images move the target — unless the reader has
scrolled. `lib/routes.ts` knows which page each section id lives on.

## Motion

- Scrolling: native browser scrolling, with instant in-page jumps handled by
  `lib/scroll.ts`; `lockScroll()` there holds the page still behind the
  dialogs.
- Smooth while scrolling: above a certain speed an invisible sheet
  (`.scroll-shield`, `lib/perf/ScrollShield.tsx`) sits between the cursor and
  the content, so cards sliding under a still cursor do not each start a
  hover (measured: half the work of a scrolled frame). It lifts as soon as
  the scroll slows.
- Intro: `components/layout/AppLoader.tsx` (home page only, about 2 s, once per
  tab and only when the visit starts on the home page — sessionStorage + an
  inline script on every page, `lib/intro.ts`). Its
  bar is a compositor animation, so it stays smooth while the page wakes up
  underneath. Entrances wait for it through `lib/intro.ts`, and the idle
  queue starts early under it (`lib/perf/schedule.ts`) so the sections are
  ready when it lifts.
- Card hover: one mouse listener for the whole site
  (`components/ui/CardHover.tsx`); `<TiltCard>` and `<CardEffects>` are plain
  markup (no hooks, no framer-motion). The glow is placed once where the
  mouse enters (a `mouseover`, not every mouse move) and then only fades
  (opacity). The cards do not tilt — the hover is the border colour and the
  glow, nothing per frame. `--mx` / `--my` are registered as non-inherited,
  so a write restyles the glow layer alone, not the card's contents.
- ATT&CK tiles fill with their heat once, on arrival
  (`components/blog/HeatReveal.tsx`) — not on every scrolled frame.
- Speed dials (Sensei-Dev's tempo): `MOTION_ENTER_DURATION`, `MOTION_STAGGER_STEP`
  and `MOTION_EASE` in `lib/motion.ts`; each `<FadeIn>` passes its own
  duration, distance and delay.
- Experience cards: the browser draws the slide (`element.animate` with
  GSAP's expo.out curve from `lib/ease.ts`), its IntersectionObserver starts
  it (`components/home/ExperienceReveal.tsx`) — no GSAP and no loop while the
  page stands still.
- Home sections below the hero use `content-visibility: auto`
  (`app/globals.css`); `lib/perf/jump.ts` re-aims #jumps once they are drawn.
- Entrances: `components/ui/FadeIn.tsx` (browser `element.animate`, opacity +
  transform only, staggered top to bottom; one shared IntersectionObserver in
  `lib/in-view.ts`, also used by `CountUp`). No animation library anywhere:
  overlays (palette, terminal, menu, intro screen) enter and leave with CSS
  keyframes (`ui-*` in `app/globals.css`), kept on screen for their exit by
  `lib/use-presence.ts`.
- Hero entrance: `element.animate` in `components/home/HeroSection.tsx` with
  GSAP's power2.out curve (`lib/ease.ts` — CSS `linear()` drawn from GSAP's
  formulas, so the motion is Sensei-Dev's); it waits for the intro screen to
  lift. GSAP itself is no longer shipped (26 KB less on home and teaching).
- No `backdrop-filter` except on the navbar: it is re-computed every
  scrolled frame, and a translucent background looks the same.
- Section dividers drift with a CSS scroll timeline.
- Reduced motion is respected everywhere (`calmEffects()` in `lib/fx.ts`
  and the CSS rules at the end of `globals.css`).

## Fonts

`app/fonts.ts` loads Dela Gothic One, Outfit, JetBrains Mono, Noto Sans JP and
Yuji Syuku with `next/font/local` from the Google Fonts files kept in
`app/fonts/` (Fontsource copies — the same files next/font/google would
fetch), with size-matched fallbacks; the Arabic pages add Cairo
(`app/ar/fonts.ts`). The build never contacts Google, so a Google Fonts
outage cannot fail a deploy. `app/fonts-yuji-site.css` adds the site's own Yuji
Syuku cut of exactly the characters the site uses, placed first in the
Japanese stacks, split into a few files by where the characters appear
(core on every page ~23 KB, then home, blog, teaching …): a page downloads
only the files whose characters it draws. Regenerate it with
`scripts/subset-yuji-site.py` when Japanese text is added or removed (build
first: it reads the groups from `out/`, then build again).

## Offline

`public/sw.js` caches what the visitor has already loaded: pages, RSC
payloads and the site's JSON files network-first, hashed build files
cache-first, images stale-while-revalidate, all bounded. Registered after
load, production only, as `sw.js?v=<build id>` (`NEXT_PUBLIC_BUILD_ID` in
`next.config.mjs` — the commit on GitHub Actions): every deploy installs a
fresh worker that drops the old page cache by itself; nothing to bump.

## Security

A Content-Security-Policy `<meta>` (`lib/security.ts`; GitHub Pages cannot
send headers), strict referrer policy, no third-party scripts, and YouTube embeds load only after a click — except the player on a video page (`/videos/<slug>`), which is there from the start because Google indexes a video only when its watch page shows it without a click (youtube-nocookie, so no YouTube cookies until play).
After every build `scripts/csp-hashes.mjs` (postbuild) replaces
`'unsafe-inline'` in each page's `script-src` with the SHA-256 of the inline
scripts that page really has, so an injected script is refused by the
browser. HTTPS is enforced by github.io itself (the domain is on the browsers'
HSTS preload list); the headers a `<meta>` cannot carry (HSTS for a custom
domain, `frame-ancestors`, `X-Content-Type-Options`) need a proxy such as
Cloudflare in front of a custom domain.

## Measurements

Headless Chrome, production build, scrolling the whole page (worst frame /
long-animation-frame total / layout shift):

| | Desktop | Desktop, 4× CPU | Phone, 4× CPU |
|---|---|---|---|
| One-page site (before) | 145 ms / 428 ms / 1.093 | 759 ms worst | — |
| Home (now) | 66 ms / 131 ms / 0.001 | 252 ms worst | 54 ms worst |

Checks that pass on every change: `npm run lint`, `type-check`, `check:data`,
`check:links`, `check:a11y` (0 violations) and `check:layout` (0 findings).

## Where to edit what

Every file starts with a comment saying what it is and how to change it.
The common edits:

| I want to change… | Edit |
|---|---|
| A translation, or a wrong one | `data/ar/*.json` (`data/ar/README.md`); words inside a component: its `tr("…", "…")` |
| Name, title, roles (typing line), contact links, hero tagline/specs | `data/profile.ts` → `PROFILE` |
| Footer links | `components/layout/FooterBar.tsx` |
| Security contact / PGP key | `SECURITY.md` (steps), `data/profile.ts` → `contact.pgpFingerprint`, `app/.well-known/security.txt/route.ts` |
| The RSS feed | nothing — `app/blog/feed.xml/route.ts` follows `data/cases.ts` |
| The hero summary paragraph / the 4 numbers under the hero | `data/live-copy.ts` (`CV_SUMMARY`, `stats`) |
| The "What I Do." cards (roles + hire me) | `components/home/ServicesSection.tsx` → `ROLES`, services in `data/services.ts` |
| A project card | `data/portfolio-data.ts` → `work` |
| A job / course in the experience timeline | `data/experience.ts` (+ `ROLE_INTRO` / `ROLE_PROOF` in `data/portfolio-data.ts`) |
| Teaching numbers, diploma modules | `data/teaching.ts` |
| Training platforms | `data/platforms.ts` |
| A case report | `data/cases.ts` (+ `data/case-details.ts`, `data/attack.ts`) — steps in the header of `data/cases.ts` |
| The figures at the top of a case ("By the numbers") | counted automatically — `lib/case-numbers.ts`; measured results go in `outcome` in `data/case-details.ts` |
| A video | automatic (`scripts/sync-youtube.mjs` → `data/youtube-feed.ts`, daily in GitHub Actions); written up by hand in `data/youtube.ts` |
| A Wazuh rule in the detection library | `data/detection-rules.ts` |
| A certificate | `public/Assets/certificates/<slug>.webp` + `data/certificates.ts` (its page `/certificates/<slug>` is automatic) |
| A gallery photo | `public/Assets/gallery/<slug>.webp` + `data/gallery-photos.ts` |
| A step of the path / a sport / a recommendation | `data/about.ts` (PATH, ATHLETICS) / `data/testimonials.ts` — its `/journey/<slug>` page is automatic; connect its roles, certificates and photos in the LINKS tables of `data/journey.ts` |
| Image metadata (in the files) | automatic — `scripts/tag-images.mjs` (`npm run images:tag`, run by CI) |
| The CV | the PDF in `public/Assets/cv/` (`CV_PDF_HREF` in `lib/shared.ts`) |
| Navbar links | `components/layout/SiteNav.tsx` → `navItems` |
| Command palette entries | `components/layout/CommandPalette.tsx` → `commands` |
| Keyboard shortcuts / terminal commands | `components/layout/KeyboardShortcuts.tsx`, `components/layout/Terminal.tsx` |
| Colours, theme, global animations | `app/globals.css` (`:root` = light, `.dark` = dark) |
| Fonts | `app/fonts.ts` |
| Page titles / descriptions / share cards | `metadata` in each `app/**/page.tsx`; defaults in `app/layout.tsx` |
| Allow a new external site (image, embed, API) | `lib/security.ts` (Content-Security-Policy) |
| Add a new section | recipe in the header of `app/page.tsx` |
