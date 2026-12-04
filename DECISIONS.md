# Decisions

<!-- Write-trigger: a choice was made and a real alternative rejected.
     Removal: when a newer entry settles the same question differently, delete the old one.
     Git keeps the history. -->

## 2026-12-04 — Personal mode, direct to main
**Chose:** Personal docs (one `STATE.md`), commit and push straight to `main`.
**Over:** Team mode with per-person state files; reviewed pull requests.
**Because:** One person works here and `main` deploys nowhere yet, so a mistake costs one `git revert`. Revisit when `main` starts deploying to juluzu.com.

## 2026-12-04 — Public repo named `juluzu`
**Chose:** Public GitHub repo `JulesBS/juluzu`.
**Over:** A private repo, or naming it after the local folder (`web-perso`).
**Because:** The site will probably live at juluzu.com, and a portfolio's source can be open.

## 2026-12-04 — Astro with GSAP, Lenis and Three.js
**Chose:** Astro (static output) as the shell, with GSAP + ScrollTrigger for animation, Lenis for smooth scroll, Three.js for WebGL, and native View Transitions for page changes.
**Over:** Plain HTML/CSS with no build; Next.js with React Three Fiber.
**Because:** Jules wants a very creative portfolio with state-of-the-art web effects. Astro ships no JavaScript of its own, so the performance budget goes to the effects, and case studies stay as Markdown. Next.js + R3F only pays off if the whole site is one continuous 3D world. Revisit if it becomes that.

## 2026-12-04 — npm, and Node updated for Astro 7
**Chose:** npm as the package manager; Node updated to 22.23.5 through Homebrew (`node@22`, force-linked).
**Over:** pnpm (not installed); staying on Node 22.20.0 with Astro 6.
**Because:** npm was already there and every host supports it. Starting a new site one major version behind would only postpone the same Node update.

## 2026-12-04 — Creative direction: exploded view
**Chose:** The site behaves like an exploded diagram: interfaces separate into tokens, components and screens on scroll. Look: paper sheets on a green cutting mat, yellow marker accent, Anybody (display) + Hanken Grotesk (text), both self-hosted.
**Over:** A 3D "spatial room" with the camera gliding between floating case studies; an editorial "print meets shader" layout.
**Because:** It turns Jules's rarest story, the three-layer AI-ready design system, into the main visual idea, and its motion follows the scroll instead of taking it over. The spatial room was the closest to scroll hijacking and the hardest to keep fast on phones.

## 2026-12-04 — The layer stack is HTML with CSS 3D, not WebGL
**Chose:** Build the exploded stack from real DOM elements with CSS 3D transforms, scrubbed by GSAP ScrollTrigger.
**Over:** Rendering it in Three.js.
**Because:** The layers are interface, and DOM keeps text and edges sharp at any size, costs almost nothing on phones and needs no fallback. Three.js stays installed for effects that need it (image and material effects in case studies) but nothing uses it yet.
