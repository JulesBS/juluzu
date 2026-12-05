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
**Chose:** Astro (static output) as the shell, with GSAP + ScrollTrigger for animation, Lenis for smooth scroll (removed on 2026-12-05, see below), Three.js for WebGL, and native View Transitions for page changes.
**Over:** Plain HTML/CSS with no build; Next.js with React Three Fiber.
**Because:** Jules wants a very creative portfolio with state-of-the-art web effects. Astro ships no JavaScript of its own, so the performance budget goes to the effects, and case studies stay as Markdown. Next.js + R3F only pays off if the whole site is one continuous 3D world. Revisit if it becomes that.

## 2026-12-04 — npm, and Node updated for Astro 7
**Chose:** npm as the package manager; Node updated to 22.23.5 through Homebrew (`node@22`, force-linked).
**Over:** pnpm (not installed); staying on Node 22.20.0 with Astro 6.
**Because:** npm was already there and every host supports it. Starting a new site one major version behind would only postpone the same Node update.

## 2026-12-04 — Creative direction: a presentation in steps, on four surfaces
**Chose:** The site is one presentation in steps (one picture, one caption, a next button), the format Jules designed at JigSpace, and it can re-skin itself live as a web page, an iPhone app, a Vision Pro window or a desktop editor from one set of tokens. The Web look is settled in the 2026-12-05 entry below; the other three surfaces follow their platform.
**Over:** The first "exploded view on a cutting mat" prototype (Jules: "terrible"); a "model kit" and a "lacquer box" metaphor (too gimmicky, borrowed objects); a site where everything is selectable with a rule-driven context menu (Jules chose the surface switcher over it).
**Because:** Both ideas come from his real work, so the site demonstrates the skill instead of depicting it: nobody else could use this format without imitating his product. It also puts real work (the layered jet engine render, the product on each device) at the centre.

## 2026-12-05 — A normal scrolling page, no smoothing, no pinning
**Chose:** Each step is an ordinary section and the browser scrolls the page. Lenis is uninstalled. Scroll position only drives two pictures as they pass (the engine coming apart, the design-system layers lifting) and marks the current step. Next, Back and the arrow keys are the only things that move the page. On wide screens the iPhone, Vision Pro and Desktop surfaces put the content in a frame that scrolls inside itself, also natively.
**Over:** The first build: a presentation fixed in the viewport, seven screens of scroll scrubbing through it, with light Lenis smoothing.
**Because:** Jules tried it and said "Not a fan of the scroll hijack". A fixed stage is a long pin, however smooth.

## 2026-12-04 — The pictures are HTML and images with CSS 3D, not WebGL
**Chose:** Pictures are real DOM and layered images (the engine render ships as separate layers: body, air flow, loose parts) moved with CSS 3D transforms driven by a few CSS variables.
**Over:** Rendering in Three.js.
**Because:** Interface stays sharp and re-skins with the tokens, it costs little on phones and needs no fallback. Three.js stays installed but nothing uses it.

## 2026-12-05 — Claims follow Jules's CV; two stay out
**Chose:** The copy states what his CV states and what could be checked: nine years, seven platforms, design team grown from one to three, shown by Apple at the iPhone 12 launch (2020) and the Vision Pro reveal (June 2023).
**Over:** "Three Apple keynotes" and "nominated for an Apple Design Award", which are in his CV but whose third keynote and award year could not be confirmed.
**Because:** The repo is public. Add them once Jules gives the exact wording.

## 2026-12-05 — Client logos: names only, from files Jules already has
**Chose:** A "Worked closely with" row: Apple, Audi, Medtronic, Sauber, St. Jude, in one colour, with no project details (Jules's instruction). Apple and Medtronic use the partner-logo files from his JigSpace library, Audi's rings are drawn, St. Jude's logo was taken from stjude.org with his go-ahead (2026-12-05) and reduced to one colour, and Sauber uses the Alfa Romeo Sauber F1 Team lockup from his library (his choice, since the team has no official site any more), turned into a one-colour mask in `public/logos/`.
**Over:** Fetching logo files from the web; describing the projects.
**Because:** Jules asked for the logos and for no detail. Nothing was downloaded without his say-so, and only from the brand's own site.

## 2026-12-05 — The Web surface is clean and white, orange is only the accent
**Chose:** White background with a faint pastel wash, near-black tight grotesque titles (Hanken Grotesk), grey body text, black pill buttons. International orange stays as the accent (active step, links in the token panel, focus ring).
**Over:** The full-bleed orange field with white Anybody display type that the Web surface launched with.
**Because:** Jules asked for "a bit more clean and whites, closer to Aurelien" (aurelienflachaire.com). The Anybody font is removed since nothing uses it any more.

## 2026-12-05 — The copy is about Jules; JigSpace is named once
**Chose:** Every heading starts from what Jules does ("I make hard tools feel easy", "I design for every platform at once", "I build the system, not only the screens"). JigSpace is named once, in the first step, as where he did it.
**Over:** Headings that described the product ("A product that takes hard things apart", "One product, seven platforms").
**Because:** Jules said the site was "so focused on Jig that it looks like a website to sell Jig". The pictures are still all JigSpace work, because that is the work he has; see BACKLOG.md.

## 2026-12-05 — Two versions side by side until Jules picks one
**Chose:** Version A stays at `/` (opens on the jet engine). Version B is at `/b` (`src/pages/b.astro`): it opens on Jules's own right-click prototype running live, then four rules from his written specification, then six more of his working prototypes, then the same platform, Apple, design-system and contact steps. A link in the top bar switches between them. Both share the styles and the script.
**Over:** Replacing A outright; a branch or a second repo (the workflow here is one branch).
**Because:** Jules found A "looks like a website to sell Jig" and the still-image artefacts "weak", and asked for a second site to compare. When he picks, delete the other page, the link and this entry.

## 2026-12-05 — Jules's prototypes are published as his original files
**Chose:** The files in `public/proto/` are copies of his HTML prototypes and specifications from `~/JigSpace/AI Research`, unchanged, shown in scaled frames and openable full screen.
**Over:** Rebuilding them in the site's own tokens.
**Because:** They are the artefact; a rebuilt one would be my work, not his. Jules cleared all his JigSpace material for public use on 2026-12-05.
