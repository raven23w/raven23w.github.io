# Status

Updated: 2026-12-25

## Phase 01 — Static website and URL resolver

COMPLETED (static site and URL parser)

- [x] Confirm owner repository and `main`.
- [x] Review the supplied FlixQuest HTML reference.
- [x] Record RAVEN23 routes and security boundaries.
- [x] Add static homepage, browser route shell and custom 404 fallback.
- [x] Add Node route-contract tests.
- [x] Run website route checks successfully on commit `adda1add05a3d5170b8ff9433c54f35f34554f96`.
- [x] GitHub Pages build and deployment workflow completed successfully for the website commit.
- [x] GitHub Pages deployment workflow succeeded from `main` root.
- [ ] Verify `/`, `/m/550`, `/t/1396`, `/list/{code}` over public HTTPS from a browser/device. The web inspection endpoint could not access the deployed host, so this is not claimed.

## External integration status

- [x] Owner confirmed the TMDB key was added to Render and movie/TV metadata started working on 25 December 2026.
- [ ] Verify exact-origin CORS for `https://raven23w.github.io` and public media/share requests over HTTPS.
- [ ] Verify public playlist visibility and revocation against the live backend.
- [ ] RAVEN23 account-library persistence and cross-session list retention remain a separate app/backend issue; this website does not read private account data.
- [x] Extract and cross-check the CI APK signing certificate SHA-256 from APK Signature Scheme v2. It matches the previously observed CI APK SHA-1.
- [x] Add `/.well-known/assetlinks.json` for package `com.m5ham3ds.raven23` and the verified CI signing certificate.
- [ ] Android App Links device verification is still pending; a separately signed production key would need an additional fingerprint.
- [ ] Per-title social crawler previews cannot be completed by GitHub Pages alone; see W-005.
- [x] No paid resource or custom domain has been created.

## Phase 02 — Data integration and external setup

IN PROGRESS

- [x] Add browser-side rendering for media and public playlists.
- [x] Add backend read-only TMDB proxy endpoints with a server-side key boundary.
- [x] Preserve public-list no-store behavior for immediate privacy revocation.
- [x] Owner confirmed the TMDB API key is configured in Render.
- [ ] Verify exact-origin CORS and actual browser requests for media/list routes against the live backend.
- [ ] Verify the corrected backend HTTP error-status handling is deployed.

## Phase 06 — Product homepage and app identity

IMPLEMENTED IN SOURCE — CI/deployment and browser acceptance pending

- [x] Audit the RAVEN23 app README, Figtree/colour tokens, navigation, media and Manga phase records.
- [x] Replace the minimal homepage with a multi-section product landing page based on confirmed app capabilities.
- [x] Align the website accent to `#FF0000`, use Figtree and maintain the app's dark visual language.
- [x] Update `404.html` without removing share-page route mount points.
- [x] Update favicon and social preview card.
- [x] Add homepage feature, brand, route-shell and privacy contract tests.
- [x] Leave route parsing, share-rendering JavaScript and API configuration untouched.
- [x] Website checks succeeded on commit `fbea108247bbb1cb9a4d2f8775784427656f3f4f` (run `51694454325`).
- [x] GitHub Pages build and deployment workflow succeeded on the same commit (run `51694452396`).
- [ ] Verify the deployed public URL and responsive rendering on a real phone and desktop; the web inspection endpoint could not load the host, so visual/device acceptance is not claimed.

## Website download CTA audit — 25 December 2026

- [x] Checked the RAVEN23 GitHub Releases API; there is currently no published signed release.
- [x] Keep the project-source link and transparent release notice.
- [ ] Add a dedicated APK download CTA only after an actual signed GitHub Release exists.


## Phase 07 — App launch, repository privacy boundary and responsive interactions

IN PROGRESS — source changes prepared; app/browser acceptance depends on CI and device checks.

- [x] Replace homepage project CTAs with Android app-launch CTAs and a non-Android / not-installed fallback.
- [x] Register the existing `raven23://home` native deep-link route for Android external VIEW intents.
- [x] Keep the app repository link in one place only: About & Contact.
- [x] Move app screenshots into the public website repository so they continue working when the app repository is private.
- [x] Add an accessible mobile hamburger navigation with Escape/outside-click closing and focus state.
- [x] Add responsive layout refinements, press/focus feedback and reduced-motion-aware scroll reveals.
- [x] Add automated Node tests for app launch URLs, navigation and repository-link placement.
- [ ] Website checks and GitHub Pages deployment succeed on the final site commit.
- [ ] Android CI analysis/tests/ARM64 APK build and APK audit succeed on the app commit.
- [ ] Verify Android app launch from Chrome with the updated APK installed; confirm the no-install fallback and mobile menu on a real phone.
- [ ] Verify the app repository can be made private without breaking website imagery or other public site resources.


## Phase 08 — Professional shared-media pages

IMPLEMENTED — website checks and GitHub Pages deployment passed on commit 5947221cc7181492d56c360b0817f8a9b1b137db. Real-device visual and Android app-launch acceptance remain.

- [x] Replace the oversized mobile poster stack with a balanced artwork/details layout on medium phones and tablets.
- [x] Add a compact poster-first layout for narrow phones, with readable title, metadata and synopsis.
- [x] Add consistent share-card surfaces, restrained transitions, hover feedback and reduced-motion support.
- [x] Preserve portrait posters while using a landscape ratio for episode stills/backdrop-only artwork.
- [x] Add accessible heading association, overview label, image loading fallback and responsive action sizing.
- [x] Make Open in RAVEN23 launch the exact shared movie/series/episode/channel/list URL in the Android app, with the same HTTPS page as fallback.
- [x] Add Node tests for exact route handoff, invalid URL rejection, artwork behavior and responsive layout contracts.
- [x] Website Node tests pass on commit 5947221cc7181492d56c360b0817f8a9b1b137db (run 51699200565).\n- [x] GitHub Pages build and deployment pass on the same commit (run 51699198765).
- [ ] Verify movie, series, episode and playlist pages visually in Android Chrome and desktop browser.
- [ ] Verify Open in RAVEN23 launches the exact selected item with the updated APK installed.


## Phase 09 — Bilingual catalogue search and English/Arabic localization

IMPLEMENTED / DEPLOYED — website search pacing, 429 handling and viewport/RTL containment are published on site SHA `6c460ca144d675bb0bc42ae214d51d5200c7c6a2`; Website checks #51723837963 and Pages deploy #51723836629 both SUCCESS. Backend route limit is 60/min and Render deploy for Backend SHA `27fb64fdcb3a33a47bc39f8f6e66d20b7ed155fc` is LIVE. All four Backend gates passed on that SHA. One post-deploy user/browser request still needs observation to confirm live search results after the rate-limit change.

- [x] Add the Laravel read-only TMDB search endpoint for English/Arabic with title-token filtering.
- [x] Add cached typo-correction suggestions based on TMDB trending title vocabulary.
- [x] Add live search UI, suggestions, spelling correction choice, keyboard interaction and responsive styling.
- [x] Fix search request bursts: 650ms debounce, 1.3s minimum interval, 2-minute/30-query response cache, IME composition handling and localized 429/Retry-After feedback.
- [x] Fix viewport jump on language change by preserving/clamping scrollY after share-route reload, Arabic font readiness and layout reflow.
- [x] Lock the root scroll direction/gutter while applying RTL to the body, contain horizontal overflow at the page root and allow long Arabic titles/text to wrap on very narrow screens.
- [x] Keep the TMDB key server-side; the browser calls only the Laravel proxy without credentials.
- [x] Add English-default and Arabic translations with persistent language choice.
- [x] Apply Arabic RTL to homepage and share pages, including metadata and the search bar; use Noto Sans Arabic.
- [x] Localize dynamic movie/TV/episode/playlist share content and request TMDB detail data in the chosen language.
- [x] Add website tests for language dictionaries, route fallback, search API usage, security and responsive RTL.
- [x] Website checks passed on final viewport/search repair SHA `6c460ca144d675bb0bc42ae214d51d5200c7c6a2` (run `51723837963`).
- [x] GitHub Pages build/deployment passed on the same site SHA (run `51723836629`).
- [x] Backend Docker, Authentication, Security and Pint passed on Backend SHA `27fb64fdcb3a33a47bc39f8f6e66d20b7ed155fc` (Docker `51723394414`, Authentication `51723394468`, Security `51723394356`, Pint `51723394380`).
- [x] Backend search throttle raised to 60/min and deployed live on Render (`dep-dcmut9lckfvc7389hr20`, Backend SHA `27fb64f`). CORS responses already showed the exact `https://raven23w.github.io` allow-origin header.
- [ ] Observe a fresh user/browser search after the final Render deployment and confirm HTTP 200 suggestions on-device; no request was present in Render logs after the final deploy at last inspection.
- [ ] Verify search suggestions and language toggle on a real Android phone and desktop browser.


## Phase 11 — Shareable website identity and social previews — 25 December 2026

- The homepage and 404 fallback keep RAVEN23 site name, title, description and canonical URL in their initial HTML.
- Replace the Open Graph/Twitter image reference with the existing JPEG RAVEN23 app screenshot; retain the SVG favicon for browser tabs.
- Add explicit Open Graph JPEG type, secure URL and accessible image text, plus Twitter image alt metadata.
- Dynamic movie/series/season/episode previews are server-rendered by the Backend Phase 18 routes; the static Pages site remains the branded canonical landing experience.
- Automated checks now require crawler-readable image metadata on both the homepage and fallback HTML. Actual WhatsApp cache refresh and device acceptance remain pending.


### Phase 11 automated acceptance — 25 December 2026

Website source SHA: 9e7b0d22074fde7c3aadf51fc171abeaff281615
- [x] Website checks #51811938957 SUCCESS.
- [x] GitHub Pages build/deployment #51811937061 SUCCESS.
- [x] index.html and 404.html expose initial-HTML Open Graph and Twitter metadata using a JPEG social image and RAVEN23 brand identity.
- [x] The per-item preview responsibility is handled by Backend Phase 18; GitHub Pages remains the canonical destination.
- [ ] Real WhatsApp preview refresh and device display/tap-through remain to be checked on the owner's phone.
