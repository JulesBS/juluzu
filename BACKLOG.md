# Backlog

<!-- Write-trigger: something was found and deliberately deferred.
     Removal: delete when done or when it stops mattering. Not a promise, not a roadmap. -->

- Choose hosting and confirm the juluzu.com domain ("probably", not yet settled).
- Once `main` deploys live, reconsider direct-to-main.
- Remove `noindex` from the page head when the real site is ready to be found.
- Contact: the last step shows Jules's Gmail address. Swap it for an address at juluzu.com once the domain is set up.
- Copy was drafted by Claude from Jules's CV. Jules to check every claim and the wording: "iPhone 12 launch in 2020", "seven platforms", the nine skills in "More than screens" (especially marketing, pitch decks, merch and Lottie), "hired and mentored two designers", and "open to roles, remote from Osaka".
- Claims held back until Jules confirms them: "three Apple keynotes", "Apple Design Award" (see DECISIONS.md).
- Client row: the Sauber logo is the Alfa Romeo Sauber F1 Team lockup from Jules's library, as a bitmap mask. A vector file would be sharper. Jules to name any other brands to add. Showing the logos at all is his call under his JigSpace permission.
- Images in `public/work/` come from Jules's JigSpace asset library under his written permission (scope not seen). Jules to confirm each is fine in a public repo, and that his own photo is the one he wants.
- Case-study content: source material is in Jules's private Life Directory (Drive); nothing personal crosses into this public repo without his say-so.
- Reduced-motion mode (engine stays whole, layers stay lifted, no surface morph, buttons jump instead of gliding) is written but has not been tested with the system setting on.
- Not yet tested on a real phone or in Safari. Check glass blur, the surface morph (View Transitions) and frame rate there.
- Test plan agreed with Jules, not yet run: five-second test with founders or heads of product, side by side with the three reference sites, phone performance check.
- Three.js is installed but unused, and GSAP is only used for the pointer tilt. Use them or remove them.
- "How I work" is text only. It could carry a picture or a short clip of a real prototype.
- The skills tiles for systems, AI, code, motion, writing and team use small drawn pictures. Real artefacts (a Lottie file, a Figma screenshot, a Help Center article) would be stronger.
- The Vision Pro room is drawn with gradients. A real blurred room photo would look closer to the device.
- Every picture is JigSpace product content (engine, ventilator, F1 car), which still reads as selling the product. To show Jules instead: his own artefacts (Figma files, rule documents, prototypes, sketches, before and after), and any work outside JigSpace. Needs material from Jules.
- Version B: the prototypes in `public/proto/` load Three.js and the Inter font from public CDNs (cdnjs, jsDelivr, Google Fonts, Fontshare). Bundle them locally before the site goes live.
- Version B: the live prototype needs a mouse (right-click) and is tiny on a phone. On touch screens show a short recording or a tap-through instead.
- Version B was only polished on the Web surface. Check the iPhone, Vision Pro and Desktop surfaces if B is chosen.
- Version B: the six small prototype previews each run live, which is heavy. Swap for screenshots that load the prototype on click if the page feels slow.
