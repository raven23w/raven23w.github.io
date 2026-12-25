[object Object]

## Phase 09 — Bilingual catalogue search and localization

Add live TMDB-backed search for movies and TV in English and Arabic, including bounded spelling correction, title-token matching, result suggestions and responsive keyboard-accessible interactions. Keep TMDB credentials exclusively in the Laravel runtime; the public website calls only the read-only Laravel proxy. English remains the default site language; Arabic must translate the complete homepage, shared media pages, search states and navigation, apply RTL direction and Arabic typography, and persist language choice. Preserve share routes, app deep links, public-list privacy boundaries, free GitHub Pages hosting and the existing app-repository privacy boundary. Website CI/Pages deployment passed on site SHA `6c460ca144d675bb0bc42ae214d51d5200c7c6a2` (later phase-report commit `429f5b8` also passed). Backend search-route main SHA `27fb64fdcb3a33a47bc39f8f6e66d20b7ed155fc` passed Docker #51723394414, Authentication #51723394468, Pint #51723394380 and Security #51723394356; route throttle is 60/minute and Render deploy `dep-dcmut9lckfvc7389hr20` is LIVE. The site now paces live search requests and guards RTL viewport position. Final end-user/browser verification remains open until a fresh HTTP 200 search result is observed.


## Phase 09 operational boundary

The TMDB search endpoint indexes movies and TV titles (including anime when catalogued by TMDB). It does not index manga/manhwa/manhua; those need a separate reading-catalogue source. Browser access requires the exact Pages origin `https://raven23w.github.io` in Render `CORS_ALLOWED_ORIGINS`. Do not use wildcard CORS or expose the TMDB key to the website.


## Phase09 backend CI acceptance — 25 December 2026

Backend search API main SHA `649cc48ffd5b6cf287c83908fad989ecc66a36c1` passed all four backend gates: Docker #51711927119, Authentication #51711927130, Pint #51711927116 and Security #51711927122. The website UI is published; the search endpoint is deployed on Render and the exact-origin CORS response is confirmed. Final acceptance still needs a fresh live browser search request after the last deploy.


## Phase 10 — Search burst prevention and RTL viewport stability

Render logs verified that the prior 380ms search debounce plus a 20/min route throttle caused 99 of 100 requests in an inspected minute to receive HTTP 429. The browser now debounces at 650ms, enforces a 1.3s minimum interval, caches successful queries for two minutes, suppresses Arabic IME partial requests, and displays localized Retry-After guidance. Backend throttle is 60/min and deployed to Render on `27fb64f`.

Arabic layout now clips horizontal page overflow, constrains flexible content to the viewport, scales Arabic headings on narrow devices, keeps root scrollbar direction stable while the body is RTL, and restores scrollY after font and route reflow. Website checks and Pages deployment passed on `6c460ca`; all four backend CI gates passed on `27fb64f`. Final end-user request observation remains open because no fresh request appeared in Render logs after the last deploy.


## Phase 11 — Social preview metadata — 25 December 2026

Keep the official site metadata in static HTML and use a raster JPEG Open Graph image instead of an SVG reference so chat/social crawlers can read a supported preview asset. Keep the SVG favicon. Per-media previews are served by Backend Phase 18 because GitHub Pages cannot inject per-item OG metadata server-side for arbitrary IDs. Website tests and the Pages deployment must pass; real WhatsApp confirmation remains a user-device acceptance step.
