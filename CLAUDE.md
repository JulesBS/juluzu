# Juluzu — Claude Guide

<!-- Write-trigger: an invariant, the workflow, or the people changed. Should be rare. -->

@GOTCHAS.md

## What this is
Jules's personal portfolio site, live at https://juluzu.netlify.app since 2026-12-06 and planned to move to juluzu.com. A creative, effects-heavy static site: Astro, with GSAP (the hero timeline) and Three.js (the hero's 3D engine). The site is one normally scrolling page: a presentation told in six steps, in the order of a founder's questions (what you get, how it gets built, the mistakes, the work, how to reach him), in the step-by-step format Jules designed at JigSpace, and it can be shown on four "surfaces" (web, iPhone, Vision Pro, desktop) that share one markup and differ only in tokens. Each project can have a case study page that tells how the work was made (three so far: `/work/vision-pro`, `/work/design-system` and `/work/nine-years`), and `/cv` is his CV as a page. The site has two jobs: get Jules a design role, and freelance projects. Hosting: Netlify, connected to this repo by Jules: every push to `main` is published, and each publish costs him Netlify credits.

## Invariants
- The repo is public (github.com/JulesBS/juluzu). Never commit secrets, env files, client work under NDA, or private contact details.
- The stack is Astro + npm (see DECISIONS.md). Don't add or swap a framework, package manager or build tool without Jules picking it; record the choice in DECISIONS.md in the same commit.
- Keep the "Build & test" section below true: change it in the same commit that changes a command. It must never describe commands that don't run.
- Every effect needs a `prefers-reduced-motion` fallback and must stay usable on a phone. One exception, Jules's call (DECISIONS.md, 2026-12-06): the hero build plays for everyone. Don't add another exception without him.
- No scroll hijacking: the page scrolls natively. No smoothing library, no snapping, no pinning, nothing that takes over the wheel. Only a button or key press may move the page.
- `.claude/hooks/sk-*.sh` are copied from the starter kit unchanged. Don't edit them here.

## Workflow
Everything is committed straight to `main`, locally. No feature branches, no pull requests. **Do not push after each commit.** A push publishes the live site and uses Jules's Netlify credits, which are limited (his rule, 2026-12-06). Push only when Jules says to, or when a major version is finished and he has agreed it is one; if unsure, ask. Work and check on localhost until then.
- Start of a session: `git pull --rebase`.
- One change per commit, with a plain-language message saying what changed and why. Commits wait on this Mac until the next push; say how many are waiting when you report.
- Before a push, `npm run check` and `npm run build` must pass, and a change you can see must have been looked at in the browser. One push carries all the waiting commits, so it is one Netlify build.
- To undo something, `git revert` the commit. Never force-push, never rewrite history on `main`. Undoing something that is already live needs a push too: ask first.
- A revert cannot undo actions outside the repo (domain or DNS settings, hosting config, published content, sent messages, deleted data). Confirm with Jules before any of those.

## Build & test
Needs Node 22.23.4 or newer (Astro 7 refuses older).
- `npm install` — install dependencies.
- `npm run dev` — dev server at http://localhost:4321 (also `.claude/launch.json`, name `juluzu-dev`).
- `npm run check` — type-check `.astro` and TypeScript files.
- `npm run build` — static build into `dist/`. `npm run preview` serves it (also `.claude/launch.json`, name `juluzu-preview`, at http://localhost:4322: use it to run Lighthouse on the built site).

There are no tests and no deploy command: pushing is the deploy. Netlify builds every push to `main` with the settings in `netlify.toml` and publishes it. If its build fails, the last good version stays up; Jules sees the failure in Netlify, Claude cannot.

## Where things live
- `STATE.md` — where we are right now. Read this first.
- `GOTCHAS.md` — known traps. Imported above, so it's always present.
- `DECISIONS.md` — why things are the way they are. Read before changing an existing approach.
- `BACKLOG.md` — deferred work. Read when picking up something new.
- `public/proto/` — Jules's own HTML prototypes and written specifications, copied unchanged.
- `src/pages/index.astro` — the whole site: step content, markup, the client list, the contact links (empty values hide a link) and the hiring facts of the last step (`terms`).
- `src/components/RangeTile.astro` — one tile of the "What you get" step (used for the six shown and the six behind the toggle).
- `src/components/Pic.astro` — a picture from `public/work/`, served at the size the screen needs. Astro makes the smaller copies at build time; the file in `public/` is the only source, so replacing a picture needs no other step. The home page's pictures go through it.
- `src/components/Meta.astro` — the head tags every page shares: description, link preview card, and the one switch that keeps search engines out (`indexable`). `public/og.jpg` is the card's picture (1200 by 630): the headline beside the finished hero build. `tools/og-card.mjs` makes it again (how to run it is at the top of the file); do that when the headline or the look of the build changes.
- `netlify.toml` — how Netlify builds the site. `astro.config.mjs` takes the site's address from Netlify at build time.
- `src/logos/` — client logos as single-colour SVGs, inlined into the page. `public/logos/` holds logos that only exist as bitmaps, used as a CSS mask. A client with neither is set as text.
- `src/pages/cv.astro`, `src/styles/cv.css` — Jules's CV as a page that prints cleanly (the print dialog's "Save as PDF" makes the file to send). He has no LinkedIn, so this is what a recruiter checks. Its lines come from his own CV text.
- `src/pages/work/` — case study pages: how one piece of work was made, in the order it happened, with Jules's own working files. `src/styles/case.css` is their layout. Their pictures are in `public/work/<name>/`.
- `src/styles/tokens.css` — one set of token names, four sets of values (one per surface). `src/styles/site.css` — components and one layout per surface, written only against tokens.
- `src/scripts/gestures.ts` — plays the Vision Pro gesture animations (Lottie) while they are on screen; used by the home page and the case study.
- `src/scripts/years.ts` — the year scrubber of the nine-years case study (a plain list without it).
- `src/scripts/tokens-panel.ts` — the Light / Dark / Tenant switch of the real-tokens panel in the design system case study.
- `src/scripts/player.ts` — watches which step is on screen, drives the scroll-linked pictures, switches surface, sets the browser's theme colour to match it.
- `src/scripts/build.ts`, `src/styles/build.css` — the hero: a product that builds itself from 0 to 1, as one timeline. `src/scripts/engine3d.ts` — its jet engine, built from code in Three.js.
- `src/data/foundations.json` — real colour tokens from Jules's Figma library, written by `tools/fig-tokens.mjs` (how to run it is at the top of the file).
- `public/work/` — images of Jules's JigSpace work, exported from his local asset library. `public/` is served as-is.
- `.claude/skills/` — procedures, loaded when needed.

## Drafted content
Since 2026-12-05 Jules's rule is: where a story has gaps, write the missing parts as drafts and he corrects them later. Every drafted claim is listed in BACKLOG.md under "Drafted by Claude". Keep that list true: add to it in the same commit that adds a drafted claim, and remove a line once Jules has confirmed or replaced it. Do not make up numbers, quotes from real people, or results attributed to a named company; leave those as gaps and say so. One exception, so Jules can judge a layout whole (his request, 2026-12-06): a made-up sentence may stand where a quote will go, with no person's name, labelled on the page itself as "Placeholder, not a real quote". Never push while one is on a page: replace it with a real sentence or remove it first.

## Documentation contract
The docs are updated **as part of each commit**, not at the end of the session:
- **STATE.md** — overwrite. Current focus, in flight, blocked, next step.
- **GOTCHAS.md** — add a line if time was lost to something non-obvious. Delete the line when the trap is fixed.
- **DECISIONS.md** — add a dated entry if a choice was made with a real alternative rejected.
- **BACKLOG.md** — add what was found and deferred. Delete what is done or no longer matters.
- If a learning is true **beyond this repo**, say so and offer to save it at user level. Never write outside the repo without asking.

When unsure whether something is worth recording, record it in one line. Trimming later is cheap; a lesson nobody wrote down is not.
