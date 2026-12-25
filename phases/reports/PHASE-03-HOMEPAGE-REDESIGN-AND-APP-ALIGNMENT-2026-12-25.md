# Phase 06 — Homepage redesign and app identity alignment

Date: 25 December 2026  
Repository: `raven23w/raven23w.github.io`  
Branch: `main`  
Application reference: `m5ham3ds/RAVEN23`

## Objective

Replace the minimal homepage with a product-led official website that communicates the real RAVEN23 experience while keeping the existing free GitHub Pages deployment and browser-side shared-content routes intact.

## Application audit used for the design

The RAVEN23 `main` branch and its README, design tokens, navigation, media screens and feature phase records were inspected. The website copy is based on the implementation described there:

- Movies and series discovery, detail pages, seasons/episodes, trending and Top 10 shelves.
- A dedicated Anime destination and episode flow.
- Live TV channel discovery, categories, search and schedule information.
- Manga, Manhwa and Manhua catalogues; AniList metadata; Mihon-compatible source discovery; chapter reading, progress and supported offline chapters.
- A configurable video playback path with HLS, DASH and MP4 support, external/local subtitles, background downloads and an offline library.
- My List, playlists, continue-watching and reading-library experiences.
- Android phones, tablets and Android TV navigation.

The identity is aligned to the app's exact default primary colour `#FF0000`, Figtree typography, dark surfaces and restrained Phosphor-inspired visual language. Real app screenshots from the public application repository are used instead of invented product screenshots.

## Changes

- Rebuilt `index.html` as a responsive product landing page with sections for discovery, manga-family reading, playback, offline downloads, personal library, supported devices and open-source project information.
- Updated `404.html` to use the same landing shell while retaining the share-page and not-found mount points required by the client-side route resolver.
- Reworked `assets/site.css` around the RAVEN23 palette and typography, with responsive layouts and reduced-motion handling. Existing share-page styles remain supported.
- Updated the favicon and social preview artwork to the app's exact red accent and expanded product categories.
- Added Node tests for feature coverage, app brand tokens, responsive styling, share-route mount points, no-fake-download copy and the existing read-only browser data client.
- Kept `assets/site.js`, `assets/routes.js` and `assets/config.js` unchanged.

## Accuracy and privacy boundaries

- No APK download button is shown because the website's release audit still records that no signed GitHub Release has been published.
- The site says RAVEN23 does not host or upload video content. Playback availability depends on third-party sources.
- Browser share pages remain read-only. The existing client continues to omit credentials and does not expose stream URLs, private libraries, account sessions or action tokens.
- Marketing copy does not promise cross-device cloud-list persistence or claim that every in-progress unified source engine is complete.
- The Manga reader description is limited to Manga, Manhwa and Manhua. It does not advertise a novel/light-novel reader.
- No paid service, framework, package dependency or custom domain is introduced.

## Validation

- The new Node tests are included in the existing `npm test` workflow.
- Existing route-contract tests remain in place.
- GitHub Actions Website checks run `51694454325` completed successfully on commit `fbea108247bbb1cb9a4d2f8775784427656f3f4f`; the `npm test` step passed.
- GitHub Pages build/deployment run `51694452396` completed successfully on the same commit.
- The public hostname could not be opened by the available web inspection endpoint. Real-browser visual acceptance on phone and desktop remains pending.

## Acceptance checklist

- [x] Inspect the application README, brand tokens, navigation and current feature phase records.
- [x] Replace the minimal homepage with an app-specific product landing page.
- [x] Align red accent, Figtree typography and dark visual surfaces with RAVEN23.
- [x] Preserve the existing client-side share route mount points in both homepage and 404 fallback.
- [x] Keep app source, route parser and API config unchanged.
- [x] Add automated homepage and privacy-boundary tests.
- [x] GitHub Actions `Website checks` succeeds on the new main commit (run `51694454325`).
- [x] GitHub Pages deployment workflow succeeds for the new main commit (run `51694452396`).
- [ ] Verify the root page, share route fallback and responsive mobile/desktop rendering over public HTTPS.
