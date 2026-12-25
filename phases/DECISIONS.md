[object Object]

## W-011 — Bilingual public catalogue search and localization

The RAVEN23 website uses a Laravel-only public TMDB search proxy. English (en-US) is the default; Arabic (ar-SA) is supported for search and media detail queries. Suggestions are movies/TV only, exclude adult/person results, and must match at least one query token in localized or original title/name. The API may propose a bounded typo correction based on cached TMDB trending title vocabulary; the UI shows corrected_query as a user-selectable suggestion. No TMDB key may enter the public Pages repository.

The website language toggle persists English/Arabic preference locally and applies a complete translated dictionary, document lang/dir, RTL-aware layout, and Arabic typography. It does not alter the app's local language setting or account preferences. Shared links retain their exact route and can be opened in RAVEN23 using the existing Intent URL behavior.


## W-012 — Search catalogue boundary and exact-origin CORS

The website's TMDB search endpoint searches movies and TV (including anime listed as TV/movie in TMDB); it does not search manga, manhwa or manhua. Those reading formats require a separate catalogue source. Browser use requires the exact Render CORS origin `https://raven23w.github.io`; wildcard origins and browser-visible TMDB keys are prohibited.
