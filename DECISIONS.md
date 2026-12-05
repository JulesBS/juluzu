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

## 2026-12-04 — Creative direction: a presentation in steps, on four surfaces
**Chose:** The site is one presentation ("step 1 of 7": one object, one caption, a next button), the format Jules designed at JigSpace, and it can re-skin itself live as a web page, an iPhone app, a Vision Pro window or a desktop editor from one set of tokens. Brand look: international orange (#D93B12, the flight-test colour) with white Anybody type; the other three surfaces follow their platform.
**Over:** The first "exploded view on a cutting mat" prototype (Jules: "terrible"); a "model kit" and a "lacquer box" metaphor (too gimmicky, borrowed objects); a site where everything is selectable with a rule-driven context menu (Jules chose the surface switcher over it).
**Because:** Both ideas come from his real work, so the site demonstrates the skill instead of depicting it: nobody else could use this format without imitating his product. It also puts real work (the layered jet engine render, the product on each device) at the centre.

## 2026-12-04 — The page scrolls natively; the presentation follows it
**Chose:** The page is seven screens tall and the presentation is fixed in the viewport. The step position is the scroll position, scrubbed, so the object moves with every pixel scrolled. Next, Back and the arrow keys scroll to a step. Nothing snaps.
**Over:** A fixed page that listens to the wheel and jumps between steps; scroll-snap.
**Because:** Jules hates scroll hijacking. A fixed stage is a long pin, which the invariant warns about, but here every scroll movement changes the picture and the scrollbar is the playhead. If it still feels hijacked to him, this is the entry to revisit.

## 2026-12-04 — The stage is HTML and images with CSS 3D, not WebGL
**Chose:** Scenes are real DOM and layered images (the engine render ships as separate layers: body, air flow, loose parts) moved with CSS 3D transforms driven by a few CSS variables.
**Over:** Rendering in Three.js.
**Because:** Interface stays sharp and re-skins with the tokens, it costs little on phones and needs no fallback. Three.js stays installed but nothing uses it.

## 2026-12-04 — Unconfirmed claims are left out
**Chose:** The copy only states what Jules's CV or public material supports: nine years, every platform, shown in Apple's Vision Pro keynote (June 2023).
**Over:** "Three Apple keynotes" and "nominated for an Apple Design Award", which were in the first prototype.
**Because:** The repo is public and those two were never confirmed. Add them back once Jules confirms the wording.

## 2026-12-05 — The Web surface is clean and white, orange is only the accent
**Chose:** White background with a faint pastel wash, near-black tight grotesque titles (Hanken Grotesk), grey body text, black pill buttons. International orange stays as the accent (active step, links in the token panel, focus ring).
**Over:** The full-bleed orange field with white Anybody display type that the Web surface launched with.
**Because:** Jules asked for "a bit more clean and whites, closer to Aurelien" (aurelienflachaire.com). The Anybody font is removed since nothing uses it any more.
