# PHASE 09 — Bilingual catalogue search and English/Arabic localization

Date: 25 December 2026
Website repository: raven23w/raven23w.github.io
Backend repository: m5ham3ds/RAVEN23-BACKEND
Branches: main only

## Scope

Add public movie/TV search to the website for English and Arabic, correct likely spelling errors safely, filter suggestions by title-token overlap, and localize all website UI including shared work pages into English and Arabic with real RTL behavior.

## Website implementation

- Added a responsive search bar and result dropdown to both index.html and the 404 fallback so it remains accessible on share URLs.
- Search requests debounce keystrokes, abort stale requests, omit credentials, use the configured Laravel API base URL and display poster, localized title, media type and year.
- Typo correction from the backend is shown as an explicit selectable “Did you mean?” suggestion; the visitor can accept it rather than silently replacing their input.
- Suggestions navigate to the existing movie/TV share routes.
- Added a language toggle, persistent website-only locale preference, a complete English/Arabic translation dictionary, page metadata localization and RTL direction.
- Added Noto Sans Arabic typography and RTL adjustments for navigation, hero, sections, reading layout, search controls, share cards, buttons and the mobile experience.
- Dynamic movie/series/season/episode/collection views use translated labels and request TMDB metadata in the selected locale.
- No account preferences, user data or RAVEN23 app locale are modified by this website-level toggle.

## Backend API

- Added GET /api/v1/public/media/search with query/language/page validation and a 20/minute throttle.
- Queries search TMDB in the requested locale and alternate locale; results are merged/deduplicated.
- The endpoint excludes person/adult results, projects public title-card fields, and requires at least one complete normalized query token (or typed prefix) within a localized/original title token. A shorter title fragment that is only a prefix of the query word is rejected.
- Arabic hamza/alef variants, selected ya forms, diacritics and tatweel are normalized before matching.
- When exact search returns fewer than three suggestions, the backend checks cached trending title vocabulary for close edit-distance candidates and retries with a suggested corrected query.
- The API key remains in Laravel runtime config. No browser credential or new database migration/table is introduced.

## Security and privacy

- Browser fetch uses credentials omitted and a public, read-only route only.
- TMDB key is never placed in website assets or JSON responses.
- No private account, library, history, media or account-state data is searched.
- Adult/person search results are excluded.
- Search request and suggestion sizes are bounded; both endpoint and upstream requests are throttled/cached.

## Acceptance

- [x] Add a live search UI to homepage and share-page fallback.
- [x] Add a persistent language toggle with complete English/Arabic site dictionary and RTL.
- [x] Localize dynamic shared-media/collection labels and TMDB detail language.
- [x] Add backend API proxy, contract and tests.
- [x] Keep TMDB credentials server-side.
- [x] Add website and backend automated test coverage.
- [x] Website checks passed on `689734edd98d073ec513d432c1c26addd5e603d0` (run `51709319740`).
- [x] GitHub Pages deployment passed on the same website commit (run `51709318428`).
- [x] Backend Docker/PostgreSQL, Authentication, Security and Pint passed on Backend main SHA `649cc48ffd5b6cf287c83908fad989ecc66a36c1` (Docker #51711927119, Authentication #51711927130, Pint #51711927116, Security #51711927122).
- [x] Render responses confirmed exact-origin CORS for `https://raven23w.github.io`.
- [x] Backend search route was deployed to the existing Render service; latest service deploy `dep-dcmv28om7kps73flrnrg` is LIVE on backend docs SHA `0fa7964c6a6eb62322b69807431fa7df571694de` (search code/60-min route shipped in `27fb64f`).
- [ ] Real-phone and desktop browser acceptance is performed.

## Operational limitation

The Render service currently has Auto Deploy enabled. The updated Laravel search API is deployed and the exact Pages CORS origin is observed in response headers. Render logs showed the old implementation's live search burst (99/100 HTTP 429 under a 20/minute throttle); the API route limit is now 60/minute and the site paces/caches requests. No production database operation, credential value change or paid resource was included. A fresh post-final-deploy user/browser request is still needed to confirm HTTP 200 suggestions end-to-end; no such request had appeared in the logs at report time.


## Phase 10 — Search throttling and stable responsive RTL repair (25 December 2026)

### Root cause verified from Render logs

The browser's 380ms live-search debounce sent requests after short pauses while typing. The Laravel public search route allowed 20 requests per minute. In one inspected minute, Render recorded 100 search requests: 99 returned HTTP 429 with `Retry-After`, and one returned HTTP 200. The response also included the exact CORS allow-origin `https://raven23w.github.io`. This confirms the API route and CORS were reachable; the immediate cause of the reported failure was request throttling, not a missing TMDB key or incorrect API URL.

### Search repair

- [x] Browser debounce increased to 650ms.
- [x] Minimum interval between search request starts set to 1.3 seconds.
- [x] Successful query cache added for 2 minutes, capped at 30 entries.
- [x] IME composition events suppress partial requests while Arabic text is being composed.
- [x] Browser now reads `Retry-After` and shows a localized wait message on 429 rather than a generic failure.
- [x] Backend public search route limit raised from 20 to 60 requests/minute.
- [x] Backend route change deployed to Render on main SHA `27fb64fdcb3a33a47bc39f8f6e66d20b7ed155fc`; deployment `dep-dcmut9lckfvc7389hr20` is Live.

### Responsive/RTL repair

- [x] Root document and body constrained to the viewport with horizontal overflow clipped.
- [x] Flexible containers/images/headings receive zero minimum inline size and a 100% maximum inline size.
- [x] Arabic hero and section headings use smaller fluid font clamps and wrap long words on narrow screens.
- [x] Narrow-device header and search columns are constrained down to 340px.
- [x] Root direction stays LTR to keep the scrollbar gutter on one side; body content becomes RTL. This avoids the browser moving the page's scrollbar/layout origin when `dir` changes.
- [x] Language switching records the old vertical scroll position, waits for the share route and Arabic font to settle, then restores/clamps the previous position without smooth scrolling.

### Verification

- [x] Website tests #51723837963 SUCCESS on `6c460ca144d675bb0bc42ae214d51d5200c7c6a2`.
- [x] GitHub Pages deployment #51723836629 SUCCESS on the same SHA.
- [x] Backend Docker #51723394414, Authentication #51723394468, Security #51723394356 and Pint #51723394380 all SUCCESS on `27fb64fdcb3a33a47bc39f8f6e66d20b7ed155fc`.
- [ ] Observe a new end-user request after final Render deployment. No post-deploy search request was present in the Render logs at the time of this report, so live browser acceptance is not claimed yet.
