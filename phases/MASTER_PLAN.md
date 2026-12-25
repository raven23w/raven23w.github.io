# RAVEN23W Website master plan

## Phase 01 — Static host and URL routing
Create an accessible static homepage, browser details shell, 404 route fallback, exact route parser and Node tests.

## Phase 02 — Public metadata and shared collections
Connect the website to the existing Laravel public shared-list route and a restricted TMDB metadata proxy. Add exact-origin CORS and cache controls. Do not publish TMDB credentials.

## Phase 03 — App URL migration
Change generated RAVEN23 links to `raven23w.github.io`; retain explicit compatibility behavior for old links as appropriate; fix the app's shared-list code parser to match the backend's ten-character suffix; update Android intent filters.

## Phase 04 — Android App Links verification
Publish `/.well-known/assetlinks.json` only after confirming the installed release signing SHA-256. Verify Android 12+ app-link association and browser fallback.

## Phase 05 — End-to-end acceptance
Test every share type from the app, Android cold/warm start, browser open, shared list visibility/revocation, no-data errors, and mobile/desktop display. Update all `phases` reports and verify CI.

## Phase 06 — Official product homepage and identity alignment
Build a product-led landing page from the actual RAVEN23 app implementation. Match its #FF0000 accent, Figtree typography and dark visual language; accurately cover Movies, Series, Anime, Live TV, Manga/Manhwa/Manhua, playback, subtitles, downloads, personal library and Android device support. Preserve static GitHub Pages hosting, existing share routes, privacy boundaries and the no-fake-APK rule. Add automated content/layout contract checks and a phase report.


## Phase 07 — Native app launch and responsive website experience
Register the existing `raven23://home` route in the RAVEN23 Android manifest and use an Android Intent URL from the website with an HTTPS fallback for users without the app. Keep exactly one app repository entry in About & Contact. Remove all other code-repository CTAs from the public-facing site. Vendor the required app screenshots into the static website repository so private app-repository permissions do not break the public homepage. Add accessible mobile hamburger navigation, robust responsive layouts, tactile feedback, keyboard focus and reduced-motion-aware entrance animations. Preserve all existing public share routes and the no-cost GitHub Pages deployment.
