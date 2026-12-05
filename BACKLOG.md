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
- Case-study content: source material is in Jules's private Life Directory (Drive); nothing personal crosses into this public repo without his say-so.
- Reduced-motion mode (engine stays whole, layers stay lifted, no surface morph, buttons jump instead of gliding) is written but has not been tested with the system setting on.
- Not yet tested on a real phone or in Safari. Check glass blur, the surface morph (View Transitions) and frame rate there.
- Test plan agreed with Jules, not yet run: five-second test with founders or heads of product, side by side with the three reference sites, phone performance check.
- "How I work" is text only. It could carry a picture or a short clip of a real prototype.
- The skills tiles for systems, AI, code, motion, writing and team use small drawn pictures. Real artefacts (a Lottie file, a Figma screenshot, a Help Center article) would be stronger.
- The Vision Pro room is drawn with gradients. A real blurred room photo would look closer to the device.
- The prototypes in `public/proto/` load Three.js and the Inter font from public CDNs. Bundle them locally before the site goes live. Their three live previews are also heavy; swap for screenshots that load on click if the page feels slow.
- Unused images left in `public/work/`: `pb560.webp`, `desktop-pump.webp`, `ipad-reef.webp`. Delete them if they are not coming back.
- The three project steps have one picture each. The children's hospital and Snapchat work have none; Jules may have images.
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
- The token panel has no button any more (Jules removed it from the top bar on 2026-12-05). It opens by itself on the Design system step on wide screens and is docked on the Desktop surface. On a phone it never shows. Decide whether phones need another way in, or whether the panel should go.
