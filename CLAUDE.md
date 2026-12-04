# Juluzu — Claude Guide

<!-- Write-trigger: an invariant, the workflow, or the people changed. Should be rare. -->

@GOTCHAS.md

## What this is
Jules's personal portfolio site, planned to live at juluzu.com. A creative, effects-heavy static site: Astro, with GSAP + ScrollTrigger (animation), Lenis (smooth scroll) and Three.js (WebGL). The creative direction is the "exploded view": interfaces come apart into layers (tokens, components, screen) as you scroll, laid out on a designer's cutting mat. The home page is a first prototype of it; there are no case study pages yet. Hosting is not chosen.

## Invariants
- The repo is public (github.com/JulesBS/juluzu). Never commit secrets, env files, client work under NDA, or private contact details.
- The stack is Astro + npm (see DECISIONS.md). Don't add or swap a framework, package manager or build tool without Jules picking it; record the choice in DECISIONS.md in the same commit.
- Keep the "Build & test" section below true: change it in the same commit that changes a command. It must never describe commands that don't run.
- Every effect needs a `prefers-reduced-motion` fallback and must stay usable on a phone.
- No scroll hijacking: scrolling must feel native. Lenis smoothing stays light (`lerp` 0.35 or higher), and nothing snaps, pins for long, or takes over the wheel.
- `.claude/hooks/sk-*.sh` are copied from the starter kit unchanged. Don't edit them here.

## Workflow
Everything is committed and pushed straight to `main`. No feature branches, no pull requests.
- Start of a session: `git pull --rebase`.
- One change per commit, with a plain-language message saying what changed and why. Push right after.
- To undo something, `git revert` the commit. Never force-push, never rewrite history on `main`.
- A revert cannot undo actions outside the repo (domain or DNS settings, hosting config, published content, sent messages, deleted data). Confirm with Jules before any of those.

## Build & test
Needs Node 22.23.4 or newer (Astro 7 refuses older).
- `npm install` — install dependencies.
- `npm run dev` — dev server at http://localhost:4321 (also `.claude/launch.json`, name `juluzu-dev`).
- `npm run check` — type-check `.astro` and TypeScript files.
- `npm run build` — static build into `dist/`. `npm run preview` serves it.

There are no tests and no deploy command. `main` deploys nowhere.

## Where things live
- `STATE.md` — where we are right now. Read this first.
- `GOTCHAS.md` — known traps. Imported above, so it's always present.
- `DECISIONS.md` — why things are the way they are. Read before changing an existing approach.
- `BACKLOG.md` — deferred work. Read when picking up something new.
- `src/pages/` — Astro pages. `src/components/ExplodedStack.astro` — the 3D layer stack, driven by one CSS variable (`--e`, 0 assembled to 1 exploded). `public/` — files served as-is.
- `.claude/skills/` — procedures, loaded when needed.

## Documentation contract
The docs are updated **as part of each commit**, not at the end of the session:
- **STATE.md** — overwrite. Current focus, in flight, blocked, next step.
- **GOTCHAS.md** — add a line if time was lost to something non-obvious. Delete the line when the trap is fixed.
- **DECISIONS.md** — add a dated entry if a choice was made with a real alternative rejected.
- **BACKLOG.md** — add what was found and deferred. Delete what is done or no longer matters.
- If a learning is true **beyond this repo**, say so and offer to save it at user level. Never write outside the repo without asking.

When unsure whether something is worth recording, record it in one line. Trimming later is cheap; a lesson nobody wrote down is not.
