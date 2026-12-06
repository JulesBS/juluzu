# Backlog

<!-- Write-trigger: something was found and deliberately deferred.
     Removal: delete when done or when it stops mattering. Not a promise, not a roadmap. -->

- The site is live at https://juluzu.netlify.app. Still open: point juluzu.com at it in Netlify (the domain did not answer on 2026-12-06); the preview tags follow by themselves. And paste the address into a message to yourself in Slack or iMessage to see the preview card in a real chat: the tags and the picture are served correctly, but no chat app has been tried.
- Unpushed commits live only on this Mac (pushing costs Netlify credits, so it waits for Jules's word). If he wants them backed up without a publish: either a marker in the commit message that makes Netlify skip the build (check first that a skipped build is free on his plan), or have Netlify publish from a separate branch and keep pushing `main` freely.
- Search engines are kept out by one switch, `indexable` in `src/components/Meta.astro`. Set it to true once Jules has corrected the drafted story below.
- Contact: the home page (last step, top bar on a phone) and `/cv` show Jules's Gmail address, in five files (`index.astro`, `cv.astro` and the three case studies). Swap it for an address at juluzu.com once the domain is set up.
- Copy was drafted by Claude from Jules's pitch and CV. Jules to check the wording, especially: "nominated for an Apple Design Award" (year and category unknown), "in my last year there" for the design-system rebuild (it was "five years in" until the review of 2026-12-06 found it clashing with "nine years later" in the case study), "a scan viewer for a children's hospital", "Snapchat's XR launch", and what the remote app does.
- Client row: the Sauber logo is the Alfa Romeo Sauber F1 Team lockup from Jules's library, as a bitmap mask. A vector file would be sharper. Jules to name any other brands to add. Showing the logos at all is his call under his JigSpace permission.
- Images in `public/work/` come from Jules's JigSpace asset library under his written permission (scope not seen). Jules to confirm each is fine in a public repo, and that his own photo is the one he wants.
- Reduced-motion mode outside the hero (layers stay lifted, no surface morph, buttons jump instead of gliding) is written but has not been tested with the system setting on. The hero was checked on 2026-12-06 in headless Chrome with the setting forced: it plays to the end, as Jules decided.
- The hero build cannot be paused or skipped, and plays even with reduced motion (Jules's call, DECISIONS.md 2026-12-06). If someone complains, or for an accessibility review: let a tap on the picture or the Escape key jump to the finished product, which adds no visible control.
- Not yet tested on a real phone or in Safari. Check glass blur, the surface morph (View Transitions) and frame rate there.
- Test with real people, not yet run: a five-second test with three to five founders, recruiters or heads of design (show the first screen, take it away, ask what he does and whether they would write), side by side with the three reference sites. The review of 2026-12-06 was a rehearsal of this with AI readers.
- The Vision Pro room is drawn with gradients. A real blurred room photo would look closer to the device.
- The prototypes in `public/proto/` load Three.js and the Inter font from public CDNs. Bundle them locally before the site goes live. Phones show a still poster of each; wide screens load the live one when it nears the screen. The posters in `public/work/proto-*.webp` were rendered with headless Chrome at 1280 by 800; render them again if a prototype changes.
- Unused images left in `public/work/`: `pb560.webp`, `desktop-pump.webp`, `ipad-reef.webp`. Delete them if they are not coming back.
- Hero build: frame rate measured at 60 fps in the desktop browser pane only. Check on a real phone and in Safari; if it is slow there, the first things to lower in `engine3d.ts` are the shadow map size (2048), the air particle count and the canvas pixel ratio. Also check there that the bottom bar comes in on the first scroll.
- On a phone the first seconds of the hero build (notes, flow, wireframes) are small. If that needs fixing, make those pieces bigger on a narrow screen inside the build; Jules does not want a camera (DECISIONS.md, 2026-12-06).
- Hero build: Three.js adds about 170 KB (compressed) to the page, loaded on demand. Acceptable for now; revisit if the page needs to be lighter.
- Hero build ideas not done: tabs and tools in the finished product do nothing yet; it could end by splitting into iPhone, Vision Pro and desktop versions.
- The 3D engine is procedural and simplified (fan, two compressors, combustor, turbine, casing, cowl). A real model from Jules would look better.
- `site.css` holds styles nothing uses any more: the old flat engine picture (`.engine`, `.eng-*`), the drawn skill pictures (`.tile-art`, `.art-*`, `.tile-product` and its siblings), the old How I work list (`.how`), and since the home page became six steps on 2026-12-06: the token layers (`.visual-system`, `.plates`, `.plate-*`, `.floor`), the Vision Pro window and phone (`.duo`, `.window`, `.phone`), the F1 cutout (`.cutout`, `.tag`), the gesture strip (`.proof`), the wide case link (`.caselink`), `.habit-build` and `.tools`. Remove them once Jules has settled on the new page (they make going back easy until then). `player.ts` still drives `.visual-system` and `.visual-engine` if they exist.
- Hero build, about four to five and a half seconds in: between the user flow and the first sketch the frame is empty for about a second and a half ("v0.0 Blank canvas"). In the review of 2026-12-06 two readers, judging a still taken at that moment, took it for a picture that had failed to load. Left alone, because Jules wants the build as it is; if it matters, shorten that beat in `build.ts` (the `0.7` to `2.25` stretch of `tl`).
- Hero build is about twenty-two seconds long. That is long for a first screen. If people leave before the engine, shorten research, layout and the dark-mode hold (`HOLD` in `build.ts`) first.
- Hero build: the frame rate dips to about 55 for a moment while the token sheet types itself in. Fine on this Mac; check on slower machines.
- iPhone surface: the status bar shows the time and the island only. Signal and battery icons would finish it.
- Engine CAD look: the edge lines are one pixel wide (a WebGL limit), so on a very sharp screen they are fine. Thicker lines would need the fat-line helper from Three.js.
- The first and last steps were checked on the iPhone, Vision Pro and Desktop surfaces on 2026-12-06 (1440 wide). The steps in between were last checked there before the hero work of 2026-12-05: look through them once. On the Vision Pro surface the facts under the hero are cut by the panel's bottom edge until you scroll inside it.
- Strong material found in `~/JigSpace` and not used yet: the Remote app in a hand with a Vision Pro wearer behind (`📱 Jig Remote /Marketing/1600x1200.jpg`), about 80 4K headset captures (`🥽 AVP/Renders : Imagery/AppStore Assets/Screenshots/Boosted`), the Vision Pro trailer (`Presskit/JigSpace_Presskit_2024-02`), and the web onboarding hand animations (`🎨 UI/Animations/WV Onboarding`).
- Partner work: Jules to check the three one-line descriptions, which Claude wrote from little ("Built for the day the team showed its new car.", "3D guides, inside the Snapchat camera.", "Interactive tools to analyse a scan and explain it to the patient."). The St. Jude work has no picture; one would help.
- More real frames can be rendered from Figma the same way as the Buttons sheet and Workshop screen (UIToolkit Components file, key in `~/JigSpace/SAVE FIGMA 2026/manifest.tsv`). Already seen and good: Popover menus (node 893:21643) and the Steps component (529:7402). How many renders the connector allows a month on Jules's seats is not known; five calls worked on 2026-12-05.
- More case studies in the same form as the three that exist. Candidates: the St. Jude CT tools, the F1 launch.
- The site says Apple showed JigSpace in two keynotes and now names them (the iPhone 12 launch in 2020, the Vision Pro reveal in June 2023). Jules's own CV text still says three. A recruiter reads both: either name the third keynote here, or change the CV to two.
- The logo row says "Worked closely with". Audi and Medtronic appear there and nowhere else on the site; in the review a recruiter said they "would not dare repeat it". Jules to say what the work with each was, or to pick a label that is exactly true (for example "Brands that used what I designed").
- The remote's wireframes name two test headsets after colleagues by first name ("Sam's AVP", "Numa's AVP"), readable at full size in `public/work/vision/remote-wires.webp`. Jules to say whether that is fine in public or should be blurred.

## From the review of 2026-12-06, still open
The question was whether the site gets Jules a job, and freelance work. Four readers were played by AI agents on screenshots of the built site: a rehearsal, not the test with real people. Their verdicts, before the fixes:
- Recruiter, 60 seconds, laptop: would pass him on (about 75%), on the first paragraph and the four numbers. Looked for a CV, a way to check him outside the site, and whether he can be hired from where they are.
- Head of design, 5 minutes, laptop, read the design system case study: would interview (about 65%), on the mistakes and the 78-component audit. Missed outcomes, other people, team context.
- Founder, 2 minutes, phone: would write (about 70%), on "the designer does whatever the product needs" and the prototypes. Could not tell whether he takes a contract or when he is free.
- Small-business owner, 2 minutes, phone: would not write (about 80% sure). "He wants a job, not clients."
Also compared: three real job postings, his CV, two of the three reference portfolios (both put contact and a CV at the top; the third could not be read by a script).

Fixed the same day: link preview card, CV page, hiring facts and visible address, a freelance offer, facts that contradicted each other, the Next bar over text, small contrast misses. Left:
- No outcome and no other person in any story. Three of the four readers asked, and so did the two job postings that said what a portfolio should show (goal, decisions, outcome). Only Jules has these: one number or result per case study, and one sentence from a founder or an engineer he may quote.
- The mistakes step is what persuaded the head of design and the founder, and all five are Claude's drafts (listed below). They are the first thing a reference call would test. Jules to confirm or rewrite each.
- Words a non-designer did not follow: "zero to one", "design system", "tokens", "AI agents", the tool names. The freelance offer is in plain words; the rest of the page is not.
- The closing photo: three readers said it undercuts "lead", two also found it warm. Jules's call.
- The surface switch now says "See this site as" in the top bar. Before that none of the four readers understood it; whether the label is enough is not tested.
- Phone performance: Lighthouse on the built home page gave 74 and then 85 on two runs with no change in between (page responds to touch after about 600 to 800 ms of blocked time, from the hero script). Not worked on: the only cheap lever is to load the 3D engine later, which would move its stutter into the middle of the animation.
- Contrast inside the hero build (white on the purple and teal name tags) is still under 4.5 to 1. The build is decorative and hidden from screen readers, and Jules wants it left alone.

## For launch day
Things that wait until the pictures and the copy have stopped changing (Jules, 2026-12-06: "don't crop pictures while we're still WIP").

- Crop the tile pictures for a phone. In one column each tile's picture is about 335px wide and shows the whole screen it was taken from, so the detail that proves the point is still small. For each of the twelve tiles, cut a second picture that frames the one thing the tile is about, and serve it under 600px.

## From the design critique of 2026-12-06, still open

The full list (43 findings) is in `.impeccable/critique/`, a folder Impeccable keeps out of git, so it exists on this Mac only. Done the same day: Email me in view, the proof numbers on a laptop's first screen, hover and link feedback. Not to be done: anything about the hero's motion (Jules, DECISIONS.md).

- Belief: the four numbers are inputs (years, platforms, keynotes, team size) and the case studies start two thirds down the page. Needs one outcome per case study from Jules (same as the review above).
- Phone: done on 2026-12-06 (tiles in one column, one prototype shown and two as links, each mistake's story folded under its title). The page is still about 12.9 screens long at 375 wide: the larger pictures took what the folding saved. What is left is under "For launch day".
- Weight, what is left after 2026-12-06 (the tile, prototype, case study and portrait pictures are now served at the screen's size, and the pointer tilt no longer writes to `:root`): the hero's engine picture is 285 KB and the build itself draws it at full size (`build.ts`), so it cannot be served smaller without touching the build; on a phone the hero's setup blocks the main thread for about a second. Both are inside the hero build, so Jules's call. Lighthouse has not been run again since.
- Accessibility, done on 2026-12-06 and not yet tried with a real screen reader or in Safari: skip link, step buttons move the focus to their step, focused links stop clear of the bars, the arrow keys leave Shift and the open menu alone, accent text passes 4.5 to 1 on every surface, the switch's selected segment has a ring, alt text on the home page's pictures, a working Copy button. The case study pages and `/cv` were not part of the critique and have not had the same pass.
- Desktop surface: sub-headings (26 to 30px) are larger than section titles (18px) because their sizes are hard-coded.
- Inside the hero build, Jules's call, not asked for: the caption still says "Research" while the flow chart draws (one number in the `phases` table); the circled note gets no hold before it fades; cursor name tags cover the notes.
- Mobbin: its connector refused searches with "requires a paid plan" on 2026-12-06, so the critique had no Mobbin references.

## Drafted by Claude, for Jules to correct
Jules's rule (2026-12-05): missing story gets written as a draft, he corrects later. Each line below is a claim Claude wrote without a source. Remove a line once it is confirmed or replaced.

On 2026-12-06 Jules ran his deslop skill over the five pages: 26 sentences were reworded (fragments made into sentences, staged contrasts and sayings stated plainly), no fact or number changed, lines quoted from his files untouched. Some sentences quoted in this list are from before that pass and now read slightly differently on the page; the claims are the same.

The six-step home page of 2026-12-06 (Jules will rewrite the whole copy himself):
- Hello: JigSpace is "a 3D presentation app for people who sell and teach complex machines".
- What you get: the heading is his own line moved up; "For nine years that was me: one person for the product, the system behind it, the prototype, the launch page, and later the team"; which six tiles lead and which six sit behind "Six more things I did".
- How I work: the quote is real (Jules supplied it on 2026-12-06 and confirmed JigSpace's CTO agreed to it, signed "JigSpace CTO"); the rest is drafted: "These three are mine, and each one opens"; "With the rules it follows, written down" and "an engineer can build without asking me what happens next".
- The work: "Three stories from those nine years, each told with my own working files: the sketches, the wrong turns and what shipped"; the three card titles and lines; "And one-offs, made with a partner, under their name and to their date."
- The design system card's picture (the empty Workshop screen) is pale next to the other two. A stronger frame from the Figma file would help.
- Design system case study, new step 8, "An agent gets a brief, like a junior designer": "A tidy system is half of it. The other half is the brief." The quoted lines are his.

- Alt text on the home page's seventeen pictures: Claude wrote each line from looking at the picture, without knowing what Jules would call the screen. Check the names ("the Explore screen", "the editor in 2020", "the component library laid out for review") and the portrait's line, "Jules Bertron, grinning at the camera."

Mistakes step (home page), all five entries:
- "I designed the first editor for people like me": that the first editor had keyframes and a timeline, that its users sell machines and gave up before their first animation, and that this is why the editor became steps.
- "I made every platform look the same": that iPhone, desktop and web once shared one layout and that this was a problem.
- "I built the first design system for designers": that the first libraries' names matched nothing in the code and handoffs drifted.
- "I handed over pictures": that mock-ups showed only the happy path and edge states were decided in QA.
- "I designed gestures only I could do": that guests in demos could not learn the gestures and that this led to the remote.
- The intro line "These five cost the most".
- The picture beside each mistake (added 2026-12-06): Claude chose all five from `public/work/` as candidates, and Jules picks. Each shows what came after the mistake, not the mistake, because no picture of a "before" is in the repo (the keyframe editor, the shared layout, the first Figma libraries). The pairings and the five captions are Claude's: the 2022 editor for Research, the 2021 three-device picture for Layout, the rebuilt buttons for Tokens, the right-click prototype for States, the remote in a hand for 3D. A real before and after for each would be stronger.

Vision Pro case study (`/work/vision-pro`):
- Lede: that the headset "reached people eight months later" (June 2023 to February 2024 is public; that the design was decided in between is drafted).
- "My part: all of the design: the visionOS app, its gestures, their tutorial, and the iPhone remote".
- Step 1: that visionOS offered only look and pinch, and none of the object gestures had a convention.
- Step 2: that he listed what a presenter does with a real object, photographed his own hand in each pose, and dropped poses his wrist could not hold. (The photos exist, dated January 2024; the drawings are dated December 2023, so the order told here may be wrong.)
- Step 3: what each gesture does (the one-line descriptions), and above all that the middle-finger pinch opens the app's menu and was chosen so as not to clash with the system pinch. The six names come from file names.
- Step 4: that first versions showed the finished pose, people copied it and nothing happened, and the shipped versions show the movement. (Only "a first and second Move and Rotate exist" is from the files.)
- Step 5: everything about the first trade shows: two-minute demos, guests learning one gesture and losing the others, presenters talking them through it.
- Step 6: that the remote was designed because of that, and the reading of the map's colours.
- Step 7: "A presenter watches the guest, not the phone" as the reason for the buttons-never-move rule. (The rule itself is quoted from his file.)
- Step 8: the three lessons.
- The closing line "The app and its remote are on the App Store".

Design system case study (`/work/design-system`):
- Lede: that agents "kept picking the wrong parts" and that this is why he rebuilt it.
- Step 1: that the system grew one file per platform and that the same button was drawn in several under several names. (The twelve file names are real, from his Figma backup.)
- Step 2: that tokens were "the first repair", and that "Tenant" is the mode a customer's own brand plugs into.
- Step 3: the whole scene of asking an agent for a settings panel and what it picked. (The confusable names are real, from the audit.)
- Step 4: that the audit is his. The rows, verdicts and counts (78, 36, 9, 33) are from the naming spec in his AI Research folder, which reads as written for him ("your current term"); the notes on each row are shortened by Claude.
- Step 5: "The audit came down to four rules": the four lines are quoted from the spec, the selection is Claude's.
- Step 6: "about forty generic components" (the spec says about 44 stay in core) and "a screen is made only of those".
- Step 7: that every variant goes on a review board before a component counts as done, read by someone with no context. (The board is real; it is named after a colleague in the file, and the page does not name him.)
- Step 8: that the three prototypes were built by agents from the system.
- Step 9: the three lessons, and the closing line.
- The counts quoted from his files as saved on 2026-09-01: 114 colour variables; in the old home page copy, 2,879 components in 212 sets (no longer shown).

Nine years case study (`/work/nine-years`):
- The year on each stop. They follow the dates of the files, except 2017: that picture (an early gallery screen) is from a file dated 2021 and is placed in 2017 by guess. 2021 uses a picture from the 2020 press kit. 2026 uses the Workshop screen from the Figma file saved in 2026.
- 2017: that JigSpace began as a library of 3D explanations for curious people, and that he drew its first screens as a freelancer.
- 2019: that Apple featured the app then, and why the look was loud. That the welcome screens started in pencil (the sketch and the final are real) and that he still sketches first.
- 2020: that the Workshop came because people wanted to make their own, and that the audience changed with it.
- 2021: that he went full-time that year (from his pitch text) and the one-Jig-on-every-device framing.
- 2022: that the editor dropped keyframes for steps then, and that newcomers finished their first presentation.
- 2023 and 2024: the wording; the keynote and the launch are public.
- 2026: "the third way of making the same product".
- The lede, the three lines under "What nine years gives you" (including "the audience changed three times"), and the closing line.

What I do and How I work (home page):
- What I do: the three added skills (Illustration, 3D rendering, Things you can hold) and their lines; that the render, the compass and the "What's new" visual are his own work; "Team merch, down to an engraved compass"; and using the review board as the picture for Leading a team.
- How I work: "The work goes through the same four moves every time"; that a reviewer checks every set of rules; "Three that came out of those rules" for the prototypes. The quoted lines are real: the rules are from `public/proto/right-click-rules.html` and `timeline-rules.html`, the reviewer's lines from his reviewer skill file, the brief from the `CLAUDE.md` of his step-viewer prototype.
- Next step: "in English or French" and "happiest in a small team making something new" moved here from the old How I work list.

Who he worked with (the "Worked with" fact at the top of two case studies):
- Vision Pro: "The founders, and the engineers who built the visionOS app". Design system: "The engineers on each platform, and the two designers on my team". Both are Claude's reading of the CV's "working directly with leadership and engineering". No names, no quotes.

Hiring facts (home page first and last step, and `/cv`):
- "Available now": from the date in his job preferences (1 October 2026) and the CV's "2017 – 2026".
- "As an employee or a contractor": Claude's guess at what he accepts.
- "I have worked remotely since 2017": the CV gives JigSpace's location as "Remote" for the whole period.
- "Tokyo in person when it helps": from "Tokyo hybrid as fallback" in his preferences.
- "English and French, both fluent. Basic Japanese.": from the CV ("bilingual", "basic conversational").
- Not said anywhere, and recruiters asked: whether he may work for a foreign company from Japan without sponsorship, and which hours overlap he offers. Jules to add one sentence if he wants.
- `/cv`: the summary is rewritten from the CV's; the one-line description of JigSpace is Claude's; "Design lead" as the title follows the CV (his older notes say "main designer"). Education and languages are copied from the CV: Jules to say if he would rather not show them.

Freelance offer (home page, under the last step, and the line under the first buttons):
- That he takes freelance projects at all, and which kinds ("a shop, a website, an app idea, a brand").
- "I design it and I build it, so you deal with one person from the first sketch to the day it is online."
- "Recently I helped a small travel business design and build its online shop": this is Nouki's shop, not named. Claude saw the project on this Mac but could not tell which parts are Jules's. Jules to correct the wording, and to ask Nouki before the shop is named or shown.
- "You do not need a brief" and the promise to answer with how he would start, how long it takes and what it costs.
- A picture or a link for that project would do more than the sentence. It needs Nouki's agreement.

Left as gaps on purpose (not drafted): any number, any quote from a customer or colleague, any result for a named company.
