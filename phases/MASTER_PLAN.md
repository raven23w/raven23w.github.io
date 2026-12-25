[object Object]

## Phase 09 — Bilingual catalogue search and localization

Add live TMDB-backed search for movies and TV in English and Arabic, including bounded spelling correction, title-token matching, result suggestions and responsive keyboard-accessible interactions. Keep TMDB credentials exclusively in the Laravel runtime; the public website calls only the read-only Laravel proxy. English remains the default site language; Arabic must translate the complete homepage, shared media pages, search states and navigation, apply RTL direction and Arabic typography, and persist language choice. Preserve share routes, app deep links, public-list privacy boundaries, free GitHub Pages hosting and the existing app-repository privacy boundary. Completion requires website CI/Pages deployment, all four backend CI gates on one SHA, explicit Render deployment authorization and browser/device acceptance.
