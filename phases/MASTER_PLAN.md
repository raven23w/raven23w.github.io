[object Object]

## Phase 09 — Bilingual catalogue search and localization

Add live TMDB-backed search for movies and TV in English and Arabic, including bounded spelling correction, title-token matching, result suggestions and responsive keyboard-accessible interactions. Keep TMDB credentials exclusively in the Laravel runtime; the public website calls only the read-only Laravel proxy. English remains the default site language; Arabic must translate the complete homepage, shared media pages, search states and navigation, apply RTL direction and Arabic typography, and persist language choice. Preserve share routes, app deep links, public-list privacy boundaries, free GitHub Pages hosting and the existing app-repository privacy boundary. Completion requires website CI/Pages deployment, all four backend CI gates on one SHA, explicit Render deployment authorization and browser/device acceptance.


## Phase 09 operational boundary

The TMDB search endpoint indexes movies and TV titles (including anime when catalogued by TMDB). It does not index manga/manhwa/manhua; those need a separate reading-catalogue source. Browser access requires the exact Pages origin `https://raven23w.github.io` in Render `CORS_ALLOWED_ORIGINS`. Do not use wildcard CORS or expose the TMDB key to the website.


## Phase09 backend CI acceptance — 25 December 2026

Backend search API main SHA `649cc48ffd5b6cf287c83908fad989ecc66a36c1` passed all four backend gates: Docker #51711927119, Authentication #51711927130, Pint #51711927116 and Security #51711927122. The website UI is published, but search results remain dependent on an explicit Render deployment, exact-origin CORS allowlisting, and live browser verification.


## Phase 10 — Search burst prevention and RTL viewport stability

Render logs verified that the prior 380ms search debounce plus a 20/min route throttle caused 99 of 100 requests in an inspected minute to receive HTTP 429. The browser now debounces at 650ms, enforces a 1.3s minimum interval, caches successful queries for two minutes, suppresses Arabic IME partial requests, and displays localized Retry-After guidance. Backend throttle is 60/min and deployed to Render on `27fb64f`.

Arabic layout now clips horizontal page overflow, constrains flexible content to the viewport, scales Arabic headings on narrow devices, keeps root scrollbar direction stable while the body is RTL, and restores scrollY after font and route reflow. Website checks and Pages deployment passed on `6c460ca`; all four backend CI gates passed on `27fb64f`. Final end-user request observation remains open because no fresh request appeared in Render logs after the last deploy.
