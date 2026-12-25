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
- [ ] Verify exact-origin Render CORS for `https://raven23w.github.io`, then obtain deployment approval and verify the public HTTPS API.
- [ ] Real-phone and desktop browser acceptance is performed.

## Operational limitation

The backend's Render Auto Deploy is disabled. The website search source can be published independently, but results cannot work against the live service until the new Laravel API commit is deployed. No Render deployment, production database operation, credential change or paid resource is included in this phase.
