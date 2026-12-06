# Decisions

<!-- Write-trigger: a choice was made and a real alternative rejected.
     Removal: when a newer entry settles the same question differently, delete the old one.
     Git keeps the history. -->

## 2026-12-04 — Personal mode, direct to main
**Chose:** Personal docs (one `STATE.md`), commit and push straight to `main`.
**Over:** Team mode with per-person state files; reviewed pull requests.
**Because:** One person works here, so a mistake costs one `git revert`.
**Since 2026-12-06** `main` is the live site, and pushing is no longer part of each commit: see "Push only when Jules says" below.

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

## 2026-12-04 — Pictures are HTML and images; only the hero's engine is WebGL
**Chose:** The interface in the hero and the pictures down the page are real DOM and images moved with CSS, driven by a few CSS variables. Three.js is used for one thing: the jet engine in the hero (added 2026-12-05).
**Over:** Rendering everything in Three.js.
**Because:** DOM stays sharp, re-skins with the tokens and costs little on phones. The engine is the one place where real 3D earns its weight.

## 2026-12-05 — Claims follow Jules's own statements
**Chose:** The copy states what Jules says and his CV says: nine years, seven platforms, design team grown from one to three, two Apple keynotes (iPhone 12 launch 2020, Vision Pro reveal June 2023), nominated for an Apple Design Award, invented some visionOS gestures, designed the Vision Pro remote app.
**Over:** "Three Apple keynotes" (the third could not be identified); leaving the award out as before.
**Because:** Jules listed "awards nominations" in his own pitch on 2026-12-05. The award year and category are still not on the page because he has not given them.

## 2026-12-05 — Client logos: names only, from files Jules already has
**Chose:** A "Worked closely with" row: Apple, Audi, Medtronic, Sauber, St. Jude, in one colour, with no project details (Jules's instruction). Apple and Medtronic use the partner-logo files from his JigSpace library, Audi's rings are drawn, St. Jude's logo was taken from stjude.org with his go-ahead (2026-12-05) and reduced to one colour, and Sauber uses the Alfa Romeo Sauber F1 Team lockup from his library (his choice, since the team has no official site any more), turned into a one-colour mask in `public/logos/`.
**Over:** Fetching logo files from the web; describing the projects.
**Because:** Jules asked for the logos and for no detail. Nothing was downloaded without his say-so, and only from the brand's own site.

## 2026-12-05 — The Web surface is clean and white, orange is only the accent
**Chose:** White background with a faint pastel wash, near-black tight grotesque titles (Hanken Grotesk), grey body text, black pill buttons. International orange stays as the accent (active step, links in the token panel, focus ring).
**Over:** The full-bleed orange field with white Anybody display type that the Web surface launched with.
**Because:** Jules asked for "a bit more clean and whites, closer to Aurelien" (aurelienflachaire.com). The Anybody font is removed since nothing uses it any more.

## 2026-12-05 — The pitch is "zero to one", told through three projects
**Chose:** The page opens on "I take products from zero to one" and Jules's own line about having made every success and every mistake of one product. Then three projects he would bring to an interview: the design system built twice (the second time for AI), one-off features for big days (F1 launch, children's hospital scan viewer, Snapchat XR launch), and Vision Pro with its remote app. Then the range tiles, how he works (with three live prototypes as proof of engineering depth), and contact. JigSpace is named once.
**Over:** Version A told as product features (Jules: "looks like a website to sell Jig"); version B opening on a prototype; a page of leftover artefacts ("weak").
**Because:** These are Jules's answers, on 2026-12-05, to "what should a founder remember" and "what would you bring up in an interview".

## 2026-12-05 — The hero is a product that builds itself from 0 to 1, and then works
**Chose:** The first screen shows a product being made in about eighteen seconds, start to finish:
1. Research: sticky notes land on a wall, get sorted into People, Pain and Need, and Jules circles the one that decides the product.
2. User flow: a real flow chart, not a line: three decisions (has a model? too heavy? live or later?) and what happens on each branch. It makes way for the first sketch.
3. Sketch, layout, tokens, components, states: twenty-one labelled cursors (Jules and a crowd of agents) draw boxes, move them with guides and a column grid, try three accents, check dark mode, pull components out of a library, press every control, and change the layout once more.
4. 3D: a jet engine assembles on a turntable, as blueprint lines that turn solid, then starts: the fan blurs, air goes in blue and comes out orange. The shells are cut open with the cut faces painted in the accent colour, as in a technical cutaway. The glow is steady: a pulsing one annoyed Jules.
5. Shipped: a burst in the agents' colours, and from then on the product works. The six steps change the view and pull the engine apart, the Explode slider and Air flow and Labels toggles are live, the swatches repaint the cowl, and the engine can be dragged.
Every word in it is typed letter by letter (Jules's instruction). A line of Jules's prompts under the picture was tried and removed at his request the same day. A counter runs v0.0 to v1.0, a slider scrubs it, Replay runs it again.
**How:** GSAP timelines on a fixed 1600 x 1000 artboard scaled to fit (`src/scripts/build.ts`, `src/styles/build.css`). The engine is Three.js, built from code with no model file, loaded on demand (`src/scripts/engine3d.ts`). It plays on load, never on scroll. Reduced motion shows the finished, working product with the engine still.
**Over:** A quieter version with three cursors and a flat render ("way more WOW", "chaotic cursors", "real 3D", "states and layouts change", "guides boxes"); then a version without research, flow or a working ending ("Push it further", "add the UX research steps maybe with a UX Flow").
**Because:** It is the pitch shown instead of told: zero to one, the judgement calls, and one designer directing many agents.

## 2026-12-05 — The hero's research notes and flow are illustrative
**Chose:** Keep the sticky notes, the user flow and the six step captions as Claude wrote them: plausible for a 3D presentation tool, not taken from real research.
**Over:** Replacing them with Jules's real findings and flow.
**Because:** Jules's call. They illustrate how he works; the page does not present them as a case study.

## 2026-12-05 — On Vision Pro, one step fills the window
**Chose:** On the wide Vision Pro surface each step is at least as tall as the glass window, and content fades out at the window's top and bottom edges. The window still scrolls natively.
**Over:** Steps at their natural height, which left the next step's heading cut off under the bottom ornament.
**Because:** A visionOS window shows one thing at a time. The iPhone surface got a status bar the page scrolls under, and Desktop got dark scrollbars, for the same reason: each surface should feel like its platform.

## 2026-12-05 — The 3D stage is flat, with a dotted floor
**Chose:** The editor's 3D view has a flat light background and a floor of dots running back to a horizon. The engine's shadow falls on it.
**Over:** A soft blue-grey gradient backdrop with a faint line grid.
**Because:** Jules: "The final scene is a bit too AI-slop. Have a dotted grid on the floor instead of the whole page gradient." A first try at a heat-tinted combustor using an iridescent material came out bright magenta for the same reason and was replaced by a painted steel-to-straw-to-blue gradient.

## 2026-12-05 — The engine arrives as a CAD drawing, then a sweep turns it into the textured model
**Chose:** While the engine is assembled it is drawn like a CAD view: white surfaces, inked edges and silhouettes, the accent kept on the stripe and the cut faces. Then a sweep travels from the intake to the exhaust; behind it the drawing becomes metal, paint and shadow, with a bright line where the two meet. The fan only starts once the sweep is through.
**How:** One shader hook on every engine material (`drawn()` in `engine3d.ts`): each fragment knows its position along the engine's axis and mixes the CAD look with the real material on either side of the sweep. The edge lines are wiped by the same sweep and switched off afterwards.
**Over:** Parts arriving as orange wireframes that turned solid one by one.
**Because:** Jules asked for "a shader on the engine so it starts as a CAD drawing then morphs into proper textures", with a white CAD view of an escalator and its rendered version as the reference. It is also the true order of the work: model first, materials after.

## 2026-12-05 — In the Tokens step, the left bar opens into a full token sheet, and dark mode shows its CSS
**Chose:** The tool rail opens over the 3D view into a large sheet: six big colour swatches with names and values, four text styles each set at its real size (64, 40, 24, 16), the icons, a spacing demo that closes from 24 to 16, the radius scale, and a row of button states built from them. Values are live as the interface is built. Then the Light/Dark switch on the sheet is pressed: everything goes dark, the build holds, each swatch's value flips in turn, and the properties panel on the right shows `theme.css` being typed, a line per value, set large, with every character flashing green as it arrives (Jules's instruction). The hold is short (under two seconds) and only four cursors stay for it, each with a job you can see: Dark mode flips the swatches, Contrast checks every text style and leaves its ratio beside it (worked out from the theme's real colours), Components presses the buttons, and Jules follows the CSS down the page. The others step out and return when the build resumes. It switches back to light, the sheet closes into the rail, and the build carries on.
**How:** `apply()` sets the build timeline's time from the master's through `buildTime()`, which holds at one moment and then plays a short stretch slowly. A separate timeline (`dark`) runs during the hold. Every cursor on screen is parked at a known spot going in, so the hold can move it freely and hand it back.
**Over:** A three-second hold with every cursor wandering the sheet (Jules: "the dark version is too long, the cursors move with no purpose"). Before that, a narrow panel in the rail, where every cursor eased to a stop at the same instants (Jules: "All the cursors stop mid air", "It's too small, I want to see fonts displayed at different sizes and colour swatches", "Display some CSS or something code in the right panel when in Dark mode").
**Because:** It shows the actual mechanism of a design system: named values, then the same interface re-themed by changing them.

## 2026-12-05 — A cursor never stops on nothing
**Chose:** Every stop a cursor makes is on something that is on screen at that moment (a piece of the interface, or an item on the token sheet), and it selects it. Between two scripted jobs a cursor looks at something on the way; with its work done it checks things over until it leaves. Big empty boxes (the 3D view before the engine, the panel) are not targets; their smaller parts are. While things are being dragged about, cursors go straight to their next job.
**Over:** Filling gaps with random wandering points (Jules: "some move with no intent nor objects").
**Because:** Chaos reads as a crowd working only if each cursor is visibly doing something.

## 2026-12-05 — The dark-mode hold moves cursors through its own properties
**Chose:** The cursor paths (`moves`) own each cursor's x, y and opacity. The dark-mode hold shifts a cursor with `--hx`/`--hy` and hides it with `--out`, which CSS applies on top.
**Over:** Both timelines animating x, y and opacity.
**Because:** With both writing the same properties, rewinding left cursors visible at the screen edge or parked in the wrong place (Jules: "Cursors are bugged, some appear at edge of screen when I rewind").

## 2026-12-05 — On a phone, one fixed bar and a menu sheet
**Chose:** On a phone only the bottom stepper stays fixed: a Next button and a count that opens a sheet with all seven steps, the surface switch and the contact links. The top bar is one line (name, Email me) that scrolls away with the page. The previous-step button is hidden on phones.
**Over:** The two-row fixed top bar with the surface switch plus the fixed stepper, which together took about a fifth of a phone screen and gave no way to jump to a step.
**Because:** Jules expects most visits on a phone. The thumb reaches the bottom; the surface switch re-skins a phone but is not navigation, so it sits in the menu and in the Design system step.

## 2026-12-05 — Each project step gets a proof panel; the gestures play as Lottie
**Chose:** Under a project step, a panel with a real picture and what it shows. Big moments gets the Snapchat Lens flow. Vision Pro gets a headset capture of a hand pinching the engine apart, next to the five gesture animations Jules made for the app's tutorial, played with `lottie-web` (its light, SVG-only build, loaded only when the panel nears the screen, about 47 KB compressed).
**Over:** One picture per step and claims in text only ("sounds like I didn't do that much"). For the gestures: the GIF exports (small, black on white, wrong on dark surfaces). For the children's hospital: a drawn picture of scan slices, tried and dropped because it read as something else and would have stood in for real work.
**Because:** The claim "I invented gestures" lands when the gestures are on the page, moving, in his own drawing. The Lottie files are vector and take the text colour of each surface.

## 2026-12-05 — "Big moments" becomes "Partner work", told by logo
**Chose:** Step 3 is one-off work made with a single partner: the F1 car picture, then three cards, each with the partner's mark, what it was and one line (Sauber F1 car launch, Snapchat's XR launch, CT scans in Vision Pro for St. Jude). Jules confirmed the hospital is St. Jude.
**Over:** "When the day is big", which did not fit the hospital work (Jules: "that wasn't a big timely event, feel like we need to reorganise the story a bit here"). And showing the 2021 Snapchat Lens screens (Jules: "not that spectacular anymore so we need to either spin the story ... or just stay vague and use their logo to flex").
**Because:** What the three have in common is the partner, not a date. A logo and one true line say more than a dated screenshot.

## 2026-12-05 — The Design system step shows the real tokens, read from the saved Figma file
**Chose:** A panel under the step with a specimen card, a Light / Dark / Tenant switch, six real token names with what each points to and its value, and four core colour ramps. The data is read straight from Jules's saved `Foundations` Figma file by `tools/fig-tokens.mjs` (a `.fig` is a zip; its document is in Figma's kiwi format) and kept in `src/data/foundations.json`. The counts in the text (114 colour variables; 2,879 components in 212 sets) were counted the same way, in the Foundations and UIToolkit Components files.
**Over:** Screenshots exported from Figma, which need a paid seat for the API or MCP (Jules's seats allow about six calls a month) or exporting by hand. Also over leaving the step with only the drawn layers.
**Because:** Real names and values, live and switchable, prove the system better than a picture, and they stay sharp on every surface. Reading the file locally needs nothing from Figma.

## 2026-12-05 — Real components and a real screen, rendered by the Figma connector
**Chose:** Under the tokens panel, two tiles: the real Buttons sheet (Components) and the real Workshop editor (Screens). Both were rendered by the Figma connector's `get_screenshot` from the live UIToolkit Components file, using node ids found in the local decode of the saved `.fig` (a node id is the node's `sessionID:localID`).
**Over:** Driving the Figma app by hand through computer use, which Jules had agreed to. Not needed: the connector rendered the frames on his View seat. Four renders were made (Buttons, Workshop screen, Popover menus, Steps); two are used.
**Because:** Tokens, components, screen is the three-layer story of the step, now shown with the real thing at each layer.

## 2026-12-05 — Case studies show the process, with the working files
**Chose:** A case study page per project, told in the order the work happened, each step with the real working file behind it: the hand-drawn map, the first boxes, the full wireframe, the questions written on the canvas, the surface study, a device build, the spec for the next version. The notes are quoted as Jules wrote them. First one: the Vision Pro remote (`/work/remote`), linked from the Vision Pro step by a strip of four of its pictures. Material comes from his saved Figma files: text and structure read locally, frames rendered by the Figma connector.
**Over:** Showing finished output only: the tokens panel, the Buttons sheet, the Workshop screen (Jules: "It's not very interesting. Aurelien style is better, shows his creative process etc instead of just the generated buttons"). Also over a case study in the usual template (research findings, insight cards, impact numbers): nothing of that kind exists in the files, and none of it is invented here.
**Because:** A hiring manager reads a designer by how they think. The working files and the notes on them are the evidence, and they are his.

## 2026-12-05 — Missing story is drafted, and a Mistakes step is added
**Chose:** Where the files do not record why something was done or what happened, Claude writes it as a draft in Jules's voice and lists the claim in BACKLOG.md for him to correct (Jules: "new rule: you need to invent what we don't have - I'll correct later where needed"). On that basis: a new step, "The mistakes, in the order I made them", with five drafted mistakes, each filed under the stage of the hero build where it went wrong (Jules: "Can you come up with the mistakes yourself to get this going please"). The home page now has eight steps.
**Over:** Leaving gaps or waiting for Jules to supply each story, which made the pages thin ("I'm not sure this is very interesting"). Claude's own limit, told to Jules: no made-up numbers, no quotes from real people, no results attributed to a named company.
**Because:** The pitch promises "every mistake" and the page named none. He reacts faster to a full draft than to a request for material.

## 2026-12-05 — The case study is the gesture exploration; the remote is its turning point
**Chose:** One Vision Pro case study (`/work/vision-pro`): a platform with two verbs, his own hands photographed, six gestures playing from his animation files, "draw the movement, not the pose", where it broke at the first demos, then the remote as the answer ("the best gesture for a guest is none"), with the remote's map, wireframe and the buttons-never-move rule.
**Over:** The remote as a case study of its own, told as flow, wireframes, final (Jules: "I'm not sure this is very interesting"; and "The VisionOS gestures are good, but they need to be part of a cutting edge design exploration story").
**Because:** A remote with Back and Next is a small app. Told as the consequence of inventing gestures that first-timers could not learn, it becomes the turn in a story only he has.

## 2026-12-05 — The design system is told as a rebuild for AI agents
**Chose:** A second case study, `/work/design-system`: the system grew into twelve library files; tokens came first (the live Light / Dark / Tenant panel); an agent could not pick the right component; an audit gave each of the 78 component sets a verdict (36 keep, 9 merge, 33 move out), shown as twelve real lines that filter by verdict; four rules quoted from the naming spec; three layers in two files (the Buttons sheet, the Workshop screen); a review board where a broken variant shows; three prototypes built from it. The audit, the renames, the counts and the rules come from `~/JigSpace/AI Research/jig-step-proto/design-system-naming-spec.md` (dated 2026-06-29). The home step now carries only its text, the lifted layers and a strip linking to the case study; the tokens panel and the two tiles moved into it.
**Over:** The tokens panel and the component tiles on the home page as finished output (Jules: "just the generated buttons").
**Because:** "I rebuilt it for AI" is his most current claim, and the audit is the proof of how: real names, real verdicts, a rule a reader can repeat.

## 2026-12-05 — Nine years of one product, as a scrubber
**Chose:** A third case study, `/work/nine-years`: nine stops from 2017 to 2026 on one stage, picked with a slider (or the arrows beside it), each with the real product from that year and two sentences: the first gallery, the 2019 App Store look, a 2019 pencil sketch beside its final illustration, the 2020 Workshop, every Apple device, steps like slides, Vision Pro on stage, in the headset, rebuilt for agents. Without the script it is a plain list. A strip of four of its pictures sits on the home page between the client logos and step 2.
**Over:** Telling the nine years in a paragraph, or as a static timeline. The hero promises zero to one with an invented product; this shows the real one, and it moves the same way (a slider).
**Because:** Staying nine years is the claim nobody else can make, and the pictures by year exist. The pictures and their dates are from his files; what happened at each stop is drafted.

## 2026-12-05 — What I do and How I work are shown with real artefacts
**Chose:** What I do is twelve equal tiles, each with a real artefact from Jules's files: product screens, the editor, the Buttons sheet, renames from the audit, a prototype that opens, a gesture animation that plays, the 2019 pencil sketch, the App Store page, a "What's new" visual, a render, an engraved compass, the review board. Three were added (Illustration, 3D rendering, Things you can hold); tiles that have a case study or a prototype behind them are links. How I work is four moves in order, each with the real file beside it: three rules quoted from his rules documents, the literal reviewer's checklist quoted from his reviewer skill, three lines from a brief he gave an agent, then the three prototypes.
**Over:** Six tiles with small drawn pictures standing in for skills, and four statements about how he works with nothing behind them.
**Because:** The same lesson as the case studies: a claim lands when the thing itself is next to it. The reviewer is modelled on a colleague and is not named on the page.

## 2026-12-05 — One layout system for the page
**Chose:** After Jules's "I like every individual part shown, but all together is messy af" (seen in the browser pane at about 834 wide): every step is built the same way. It starts with its heading (only the hero leads with its picture), then its picture, then its blocks, and a case study link is always the last block: one row with a single picture, a title, a line and a button, under a hairline. Three layouts by the width the app has: one column, an in-between from 600px where lists use the width, and two columns from 880px, the same width at which the phone chrome gives way to the wide bars. The brand logos are an even grid (one row from 600px). Steps are as tall as their content. The bottom bar on a tablet is a compact centred pill. The nine-years link moved from the gap after the logos to the end of the Mistakes step.
**Over:** Three link strips with four small pictures each, shown as cards, one of them floating between two sections; the two-column layout starting at 760px while the phone chrome lasted to 860px, which cramped a tablet; headings that ran to six lines; steps stretched to a minimum height with uneven gaps; logos wrapping raggedly.
**Because:** Each part was designed on its own as it was added. The mess was in the joins: how many kinds of container, where a section starts, how much air between things.

## 2026-12-05 — The hero has no slider, only Replay at the end
**Chose:** Under the hero picture: the version and stage name as a quiet caption, and a Replay button that appears only once the build has finished. With reduced motion the finished product shows, as before.
**Over:** The slider that scrubbed the build from 0 to 1 (and a subtler version of it, which Jules offered as the other option).
**Because:** Jules: "the slider for the animation carries too much weight, it's distracting". A control that moves for thirteen seconds beside the animation competes with it, and few visitors scrub. The nine-years case study keeps its slider: there the slider is the page.

## 2026-12-05 — The first screen: the claim first, and big
**Chose:** After Jules's "we need to make the landing more sexy for a first visit". The headline comes first and is set as large as two lines allow ("I take products / from zero to one."). The intro is two sentences instead of three. On a phone the bottom bar stays away until the first scroll, so the first screen is the claim, the product and the two buttons.
**Over:** The picture above the headline; a dark "keynote stage" hero (a bigger swing, and the rest of the site is light); a slider-like or counter-like element beside the build. A close-up camera on the build was also part of this and was removed the next day (see "The hero has no camera").
**Because:** A first visitor gives it a few seconds, and the claim has to be read at once.

## 2026-12-06 — The hero build plays for everyone, reduced motion or not
**Chose:** The hero build runs once on load whatever the visitor's reduced-motion setting, camera move and typing flash included. Reduced motion still stills the engine's idle sway once the build has finished, and every other effect on the site keeps its still fallback. This replaces "Reduced motion shows the finished, working product" in the two hero entries of 2026-12-05.
**Over:** Showing those visitors the finished product straight away, with a button to play the build (the button was labelled "Play" for a few minutes; Jules: "Delete that").
**Because:** Jules, asked whether visitors with reduced motion should see it play too: "Yes, always play". The build is the pitch; a still picture of the end leaves out the whole argument.
**Confirmed 2026-12-06:** the design critique flagged this again, and that the fan and the air keep moving after the build even with reduced motion on. Jules: "Do not change the motion rules". Leave the hero's motion as it is and do not raise it again unless he asks.
**Cost, known:** about seventeen seconds of motion that starts by itself and cannot be paused, for people who asked their device for less of it. It falls short of the accessibility guideline on moving content (WCAG 2.2.2, Pause, Stop, Hide). A quiet way to skip it is in BACKLOG.md.

## 2026-12-06 — The hero has no camera
**Chose:** The build is shown whole and flat from the first frame to the last, as it was before 2026-12-05. The stage wrapper, its mask and the `--cam` / `--drift` properties are deleted. What stays from the first-screen work: the bigger two-line headline above the picture, the shorter intro, and the phone's bottom bar waiting for the first scroll.
**Over:** The close-up camera in all three forms: tilted and bleeding off the screen (2026-12-05), then flat and contained in its frame (earlier this day).
**Because:** Jules, in order: "I don't like the 3D tilt you added", "I don't like it going off screen either", "Remove the zoom". Lesson for the hero: he wants the build left as it is; make the first screen better with what is around it, not by moving the picture.
**Cost, known:** on a phone the first seconds of the build (notes, flow, wireframes) are small again. If that needs fixing, do it inside the build (bigger notes and labels on a narrow screen, like the cursor names already are), not with a camera.

## 2026-12-06 — Hosting on Netlify; search engines stay out for now
**Chose:** Netlify, connected by Jules himself. The repo carries `netlify.toml` (build command, Node version, long caching for hashed files) and the site's address is read from Netlify at build time, so link preview tags are right on a `netlify.app` address and on juluzu.com alike. Every page keeps `noindex`, now behind one switch in `src/components/Meta.astro`.
**Over:** Leaving hosting open; hard-coding juluzu.com as the address (preview pictures would break until the domain points there); removing `noindex` at the same time as going live.
**Because:** Jules: "imma host it on netlify". `noindex` stays because the page still carries story parts Claude drafted and Jules has not checked (BACKLOG.md); a link he sends works the same either way, only search engines wait. Flip `indexable` when he has corrected the drafts.

## 2026-12-06 — A CV page instead of LinkedIn, and the hiring facts on the page
**Chose:** `/cv`, a page built from Jules's own CV text that prints on one or two sheets, linked from the top bar, the last step and the phone menu. The last step now states when, where, how and in which languages he works, and shows his address as text; the first screen says he is available in one line.
**Over:** A PDF committed to the repo (it would go stale and nobody would remake it); a LinkedIn link (Jules has no LinkedIn); leaving the facts for the first email.
**Because:** In the review of 2026-12-06 every reader looked for a CV, a way to check him outside the site, and whether he can be hired from where they are. The recruiter said they would leave the site to search for him.
**Note:** where the CV text and the site disagreed, the page follows the site: two Apple keynotes, both named, because the third could never be identified (see the 2026-12-04 entry). Jules's own CV file still says three.

## 2026-12-06 — The site has two readers: someone hiring, and someone with a project
**Chose:** The page stays one presentation aimed at a design role, and ends with a separate, plainly worded offer for freelance projects ("Not hiring? I also take projects."), with its own email button whose subject says "A project". The line under the first buttons links to it. The example is Nouki's shop, not named.
**Over:** A second page or a second site for freelance work; rewriting the whole page in plain words for both readers; naming or showing the shop.
**Because:** Jules set the mission as "get me a job, and jobs, with an S - including the Nouki-like freelances". In the review the small-business reader concluded "he wants a job, not clients" and said one line and one small example would have changed that. The shop belongs to a friend's business, so it is not named until she agrees.

## 2026-12-06 — "Led the design", two named keynotes, "in my last year there"
**Chose:** Where two statements on the site contradicted each other, the one that survives a reference call: he "led the design" (not "owned all the design", which clashed with "hired and led the team"); two Apple keynotes, named (iPhone 12 launch 2020, Vision Pro reveal June 2023); the design system rebuild "in my last year there" (not "five years in", which clashed with "nine years later" in the case study); the seven platforms listed.
**Over:** Following Jules's CV text word for word (it says "owned all" and "three keynotes"); leaving the numbers bare.
**Because:** A recruiter in the review said of an unexplained claim "I would not dare repeat it", and a head of design listed these clashes as what they would probe. A claim that names its parts can be checked and repeated.

## 2026-12-06 — Text fades out under the floating controls; they do not move
**Chose:** On the web surface on a wide screen, a strip along the bottom (`.shell::after`), the twin of the frosted top bar, blurs and pales the page before it reaches the Next bar and the step dots.
**Over:** Docking the controls in a solid bottom bar; moving them to the centre; more padding (a floating bar covers scrolling text wherever it sits).
**Because:** In the review a line half hidden behind the Next bar read as a layout mistake. The strip keeps the floating look Jules has and removes the collision.
**Changed the same day:** the strip did not stop short of the facts on the first screen, as this entry first said. On a laptop (1280x800, 1280x720, 1024x768) the first screen is taller than the window, so the four proof numbers sat under the strip, and the Next bar covered the first label; a detector measured 1.2 to 1 contrast there. Now, at the very top of the page, the strip, the Next bar and the step dashes are away, and they come in with the first scroll, which is what a phone already did. Rejected: shrinking the hero picture to make room (it cannot fit at 720 high, and Jules wants the build left alone).

## 2026-12-06 — The hero's empty beat is left as it is
**Chose:** No change to the build's "Blank canvas" moment (about a second and a half with an empty frame, four to five seconds in).
**Over:** Shortening or filling that beat, which the review suggested after two readers took a still of it for a broken picture.
**Because:** The readers judged one frozen frame; in motion it is a beat between the flow and the first sketch. And Jules has rejected every change to the build itself (slider, tilt, bleed, zoom). The option is noted in BACKLOG.md if he wants it.

## 2026-12-06 — Push only when Jules says, or at a major version
**Chose:** Work and check on localhost, commit locally, and push to GitHub only when Jules says to or when a major version is finished. One push carries every waiting commit.
**Over:** Pushing after every commit, as before the site was live; a preview branch that Netlify builds at its own address (that also builds, so it also costs).
**Because:** Jules: Netlify takes credits every time it picks up changes from GitHub, "and I don't have unlimited credits". Two notes-only pushes on 2026-12-06 each set off a build before this rule existed.
**Cost, known:** commits that are not pushed exist only on this Mac until the next push. If that becomes a worry, the options are a marker in the commit message that tells Netlify to skip the build, or a separate branch that Netlify publishes from; neither is set up, and whether a skipped build is free on his plan is not checked.

## 2026-12-06 — The home page is six steps, in a founder's order
**Chose:** Hello; What you get (six tiles, six more behind a toggle); How I work ("I hand over something that runs": the three prototypes, the rules, a quote); the mistakes; The work (three case study cards, then the partner one-offs); Talk. The design system step, the Vision Pro step and the partner step are gone from the home page: their stories are the case studies, one click away. The reviewer checklist and the agent brief moved into the design system case study (its steps 7 and 8).
**Over:** The eight steps in their old order (design system second, what a founder needs in steps 5 to 7); the same eight steps reordered, which fixes the order and not the length; two entrances at the top, one for hiring and one for projects.
**Because:** Jules: "let's focus on founder first, declutter main page and move things into accessible sections". In the review the founder reader was pulled in by "the designer does whatever the product needs", the prototypes and the mistakes, and lost by the design system and the gesture detail. The page is about a third shorter on a laptop (10,626 to 7,443 pixels at 1440 wide) and a sixth shorter on a phone.
**Cost, known:** the home page no longer shows the token layers lifting apart, nor the "See this site as a Vision Pro app" button; the surface switch in the top bar (the menu on a phone) is now the only way in to that idea. A head of design needs one click to reach the design system story.


## 2026-12-06 — Email me stays in view, and the last step's main button is the ask
**Chose:** On a wide screen the top bar shows Email me on every surface, after the surface switch and the CV link. On the web surface it is quiet on the first screen, where the big button is, and takes the primary colours once the page has moved. On the last step the stepper's main button is Email me instead of "Back to the start", on every surface and on a phone.
**Over:** A mail icon in the phone's bottom bar as well (three controls there cut the Next label short; on a phone Email me is in the menu and, on the last step, under the thumb). A black Email me in the bar from the start (two black Email me buttons on the first screen). Keeping "Back to the start" (the wordmark, the step dashes and the Back button already go back).
**Because:** The design critique of 2026-12-06 measured no way to write between the first screen's button and the last step, about 6,300 pixels at 1440 wide, and the loudest control on the last screen pointed away from the ask. Getting an email is what the page is for.

## 2026-12-06 — Controls answer the pointer, and a tile that leads somewhere says so
**Chose:** A button's hover lays 14% of its own text colour over it, so it shows on a black button and on a white one, on every surface. Segments of the surface switch tint on hover. A tile that is a link ends with a line saying where it goes ("Read the case study", "Open the prototype"), lifts and gets an orange ring on hover, and takes the focus ring as a whole. On the web surface the step dashes are darker (3.5 to 1 instead of 1.9 to 1) and show the step's name when pointed at or focused.
**Over:** The `brightness(1.08)` hover, which cannot be seen on near-black or on white; telling linked tiles from the others by an underline on the title alone.
**Because:** In the design critique of 2026-12-06 five of twelve tiles were links and looked like the rest, the six dashes had no names, and nothing answered a hover. The people who judge craft try those first.

## 2026-12-06 — On a phone, pictures get the width and the stories fold
**Chose:** Under 600px of app width: the "What you get" tiles are one column, in a 16 to 10 frame (most of the pictures are wider than 4 to 3, so this shows more of them), and a picture shown whole takes its own height. Only the first prototype has its picture; the other two are a title, a line and their links. Each mistake's story folds under its title behind a button, the first one open, and without the script all five are shown.
**Over:** Two columns of 165px pictures, which could not be read. Cropping each picture for a phone, which waits for launch day (Jules: "don't crop pictures while we're still WIP"; BACKLOG.md, "For launch day"). A sideways-scrolling row of tiles, which hides eleven of twelve and wants snapping, which the page does not do.
**Because:** Jules expects most visits on a phone, and the pictures are the proof. The cost is length: the page is about as long as before (12.9 screens at 375 wide, from 12.7), because the larger pictures took what the folding saved.

## 2026-12-06 — The accent has a second token for text, and the switch's selected segment a ring
**Chose:** `--tint-ink`, the accent as the colour of text, set per surface so it reaches 4.5 to 1 there: the accent itself on Web, `--brand-deep` on iPhone, a pale peach on Vision Pro's glass, a slightly lighter orange on Desktop. `--tint` stays for fills, rules and underlines. The Desktop primary button's fill is `--brand`, not the brighter accent. On Web the switch's selected segment keeps its white pill and gets a 1.5px ink ring.
**Over:** Darkening `--tint` itself, which would dull every fill and rule to fix a few lines of text. A black selected segment, which would stand next to the bar's black "Email me" and compete with it.
**Because:** The design critique of 2026-12-06 measured accent text at 4.1 to 1 on iPhone and about 3.5 on Vision Pro, white on the Desktop button at 3.5 to 1, and the selected segment at 1.1 to 1 against its track. Someone vetting a design lead checks these.

## 2026-12-06 — Smaller pictures are made at build time, from the files in public/
**Chose:** `src/components/Pic.astro` reads a picture straight from `public/work/` and lets Astro write copies 520, 800 and 1100 pixels wide when the site is built; the browser picks one by `srcset`. The files in `public/` are not changed and stay the only source. The hero's engine picture is left as a plain image, because the build draws the same file itself.
**Over:** Resized copies made by hand or by a script and committed, which go stale the first time a picture is replaced, and the pictures are still changing (Jules, 2026-12-06: "don't crop pictures while we're still WIP"). Moving the pictures into `src/`, which the three case study pages also use by address.
**Because:** Lighthouse counted about 537 KB of pictures larger than shown. On a phone at two device pixels the home page's seventeen pictures now come to about 450 KB, from about 970 KB.
