# Backlog

<!-- Write-trigger: something was found and deliberately deferred.
     Removal: delete when done or when it stops mattering. Not a promise, not a roadmap. -->

- Choose hosting and confirm the juluzu.com domain ("probably", not yet settled).
- Once `main` deploys live, reconsider direct-to-main.
- Remove `noindex` from the page head when the real site is ready to be found.
- Contact: the last step shows Jules's Gmail address. Swap it for an address at juluzu.com once the domain is set up.
- Copy was drafted by Claude from Jules's pitch and CV. Jules to check the wording, especially: "nominated for an Apple Design Award" (year and category unknown), "five years in" for the design-system rebuild, "a scan viewer for a children's hospital", "Snapchat's XR launch", and what the remote app does.
- "Every mistake" is the pitch, but the page names none. Three short, real lessons from Jules (what went wrong, what he does now) would make it land. Needs his stories.
- No outcomes or numbers yet (users, downloads, deals). Ask Jules again.
- Client row: the Sauber logo is the Alfa Romeo Sauber F1 Team lockup from Jules's library, as a bitmap mask. A vector file would be sharper. Jules to name any other brands to add. Showing the logos at all is his call under his JigSpace permission.
- Images in `public/work/` come from Jules's JigSpace asset library under his written permission (scope not seen). Jules to confirm each is fine in a public repo, and that his own photo is the one he wants.
- Reduced-motion mode (engine stays whole, layers stay lifted, no surface morph, buttons jump instead of gliding) is written but has not been tested with the system setting on.
- Not yet tested on a real phone or in Safari. Check glass blur, the surface morph (View Transitions) and frame rate there.
- Test plan agreed with Jules, not yet run: five-second test with founders or heads of product, side by side with the three reference sites, phone performance check.
- "How I work" is text only. It could carry a picture or a short clip of a real prototype.
- The skills tiles for systems, AI, code, motion, writing and team use small drawn pictures. Real artefacts (a Lottie file, a Figma screenshot, a Help Center article) would be stronger.
- The Vision Pro room is drawn with gradients. A real blurred room photo would look closer to the device.
- The prototypes in `public/proto/` load Three.js and the Inter font from public CDNs. Bundle them locally before the site goes live. Phones show a still poster of each; wide screens load the live one when it nears the screen. The posters in `public/work/proto-*.webp` were rendered with headless Chrome at 1280 by 800; render them again if a prototype changes.
- Unused images left in `public/work/`: `pb560.webp`, `desktop-pump.webp`, `ipad-reef.webp`. Delete them if they are not coming back.
- Hero build: frame rate measured at 60 fps in the desktop browser pane only. Check on a real phone and in Safari; if it is slow there, the first things to lower in `engine3d.ts` are the shadow map size (2048), the air particle count and the canvas pixel ratio.
- Hero build: Three.js adds about 170 KB (compressed) to the page, loaded on demand. Acceptable for now; revisit if the page needs to be lighter.
- Hero build ideas not done: tabs and tools in the finished product do nothing yet; it could end by splitting into iPhone, Vision Pro and desktop versions.
- The 3D engine is procedural and simplified (fan, two compressors, combustor, turbine, casing, cowl). A real model from Jules would look better.
- `site.css` still holds styles for the old flat engine picture (`.engine`, `.eng-*`), now unused. Remove them.
- Hero build is about twenty-two seconds long. That is long for a first screen. If people leave before the engine, shorten research, layout and the dark-mode hold (`HOLD` in `build.ts`) first.
- Hero build: the frame rate dips to about 55 for a moment while the token sheet types itself in. Fine on this Mac; check on slower machines.
- iPhone surface: the status bar shows the time and the island only. Signal and battery icons would finish it.
- Engine CAD look: the edge lines are one pixel wide (a WebGL limit), so on a very sharp screen they are fine. Thicker lines would need the fat-line helper from Three.js.
- The hero was last checked on the iPhone, Vision Pro and Desktop surfaces before the flow, stage and engine changes of this afternoon. Recheck them.
- Strong material found in `~/JigSpace` and not used yet: the Remote app in a hand with a Vision Pro wearer behind (`📱 Jig Remote /Marketing/1600x1200.jpg`), about 80 4K headset captures (`🥽 AVP/Renders : Imagery/AppStore Assets/Screenshots/Boosted`), the Vision Pro trailer (`Presskit/JigSpace_Presskit_2024-02`), and the web onboarding hand animations (`🎨 UI/Animations/WV Onboarding`).
- Partner work: Jules to check the three one-line descriptions, which Claude wrote from little ("Built for the day the team showed its new car.", "3D guides, inside the Snapchat camera.", "Interactive tools to analyse a scan and explain it to the patient."). The St. Jude work has no picture; one would help.
- Vision Pro gestures: the five names (Move, Rotate, Resize, Pull apart, Draw) come from the file names; Jules to confirm. A sixth animation, `MiddleFinger.json`, was left out because its meaning is unclear.
- Design system step: Jules to confirm what Claude inferred from the Figma files: that "Tenant" is the mode a customer's own brand plugs into; that the counts are fair to quote (114 colour variables in Foundations; 2,879 components in 212 sets in UIToolkit Components, as saved on 2026-09-01); and the two tile captions. The specimen card in the tokens panel is drawn by Claude from the tokens.
- More real frames can be rendered from Figma the same way as the Buttons sheet and Workshop screen (UIToolkit Components file, key in `~/JigSpace/SAVE FIGMA 2026/manifest.tsv`). Already seen and good: Popover menus (node 893:21643) and the Steps component (529:7402). How many renders the connector allows a month on Jules's seats is not known; five calls worked on 2026-12-05.
- Remote case study (`/work/remote`): every sentence is Claude's reading of the working files. Jules to check it all, especially: the opening problem statement, "All of the design, from the first map to the App Store page", what the colours of the map mean, what the green outlines mean, "It shipped on the App Store, for iPhone and iPad", and whether the quoted notes are fine to publish as written. It has no research, testing or results section because the files hold none; Jules's own account of why the app was needed and what happened after would complete it.
- More case studies in the same form. The saved Figma files hold the same kind of material for other work (UX pages, wireframes, notes, version specs). Candidates: the design system and its rebuild for AI, the Vision Pro app and its gestures (the hand photos in `🥽 AVP/Renders : Imagery/Hands` are part of that story), the St. Jude CT tools. The Design system step on the home page still shows finished output only.
- The home page says Apple showed JigSpace in two keynotes. Jules's own pitch text (in his private profile export) says three, including the iPhone 12 launch and the Vision Pro reveal. Jules to say which is right.
- The remote's wireframes name two test headsets after colleagues by first name ("Sam's AVP", "Numa's AVP"), readable at full size in `public/work/remote/wires.webp` and `first.webp`. Jules to say whether that is fine in public or should be blurred.
