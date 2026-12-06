# Gotchas

<!-- Write-trigger: time was lost to something non-obvious.
     Removal: when it's fixed, DELETE the line. This file should shrink as often as it grows.
     If it gets long, that's a signal about the codebase, not the docs. -->

- The local folder is `Web Perso` (with a space) but the repo is `juluzu`. Quote the path in shell commands.
- The repo is public: anything committed is visible at once, and stays in history even after a revert.
- Astro 7 needs Node 22.23.4+. On this Mac the right Node is Homebrew's (`/opt/homebrew/bin/node`); an older 22.20.0 still sits in `/usr/local/bin`.
- A fixed `z-index: -1` WebGL canvas is hidden if `body` has a background. Put the page background on `html` only.
- A CSS variable given a default on a child (`.screens { --v: 0 }`) beats the value the script sets on a parent. Put defaults on the element the script writes to.
- Opacity below 1 on a `preserve-3d` parent flattens its children. Fade the leaf layers, not the 3D group.
- `backdrop-filter` on a parent stops a child's own `backdrop-filter` from seeing the page. The app's glass sits on `.app::before` so its ornaments can blur too.
- A fixed child of an element with `transform` or `translate` is positioned against that element, not the viewport. Put fixed things outside `.app`.
- If the dev server reports a missing import for a file that was just created, restart it.
- A wide absolutely positioned child (the grid floor is 180% wide) widens the whole page on a phone, which pushes fixed bars off screen. `.app` has `overflow-x: clip` for that.
- `--name: initial` on a custom property makes `var(--name)` invalid, it does not restore the inherited value. Use `--name: inherit`.
- When the app's Browser pane is hidden, the page in it runs at about 3 frames a second. Animations look broken and timing tests lie. Show the pane before judging motion or measuring frame rate.
- In the 3D engine, a helper that is bigger than the camera's view (the bounding box was) gets its edges cut off by the canvas and looks like a rendering bug. Size helpers to what is on screen at that moment.
- A CSS plane tilted back with `rotateX` and a short `perspective()` shrinks to a thin strip: the far edge is both foreshortened and scaled down. For a floor that reaches a horizon, use a long perspective (2000px) and make the element as tall as its container.
- In `build.ts`, times in the build script are positions in `tl`, not seconds since the animation started: the master timeline holds and slows `tl` around the dark-mode moment. To add time somewhere, change `buildTime()`; do not shift the literal times.
- Several things easing with `power2.inOut` over the same intervals all pause at the same instants, which reads as "everything froze". Give each its own durations and offsets.
- GSAP records a tween's start value the first time it renders. Two timelines that animate the same element must be rendered in a fixed order (in `build.ts`: `tl`, then `moves`, then `dark`, all from `apply()`), or one captures a stale value and scrubbing leaves things hidden or misplaced.
- The Figma connector's `get_screenshot` answers "invalid node selection" for a node on a page the file hides from viewers (in UIToolkit Components, the "Internal Only Canvas" page). Pick the same component from a visible page. Node ids can be listed offline from a saved `.fig` (see `tools/fig-tokens.mjs` for the decoding).
- The page has two switches that must agree: the phone chrome ends at a viewport of 860px (`@media`), the two-column layout starts when the app is 880px wide (`@container app`). If they drift apart again, a tablet gets wide columns under phone bars.
- `astro check` also checks `astro.config.mjs`, and no Node types are installed: `process.env` there is an error. Read it as `globalThis.process?.env` (see the file) or the check fails.
- In a hidden (headless) Chrome the hero build takes 20 to 30 seconds, not 17, and `--virtual-time-budget` does not move the GSAP timeline at all. A script that needs the finished build waits for `data-live` on `[data-build]` (see `tools/og-card.mjs`), never for a fixed time.
- A still of the hero taken at a fixed second can land on its empty "Blank canvas" beat and look like a broken picture. Judge the hero in motion, or from the finished frame.
- Lighthouse's phone performance score for the home page moved from 74 to 85 between two runs with no change in between. Run it three times before reading anything into a difference.
- Text inside a button hidden with `font-size: 0` (the step dots on the web surface) still counts as its visible text for accessibility checks: the `aria-label` has to contain it, spaces included.
- With the Browser pane hidden, scroll and hover states cannot be checked there (no frames run, so `data-top` and the current step never update). `~/.claude/skills/impeccable/scripts/impeccable shot <url> --viewport 1280x800 --full --out <dir>` takes real headless screenshots, and `impeccable motion-capture <url> --setup <steps.json> --steps <steps.json> --region '[0,0,1000,760]' --out-dir <dir>` does it after key presses and hovers. Run them from a scratch folder with `IMPECCABLE_NO_TELEMETRY=1`.
