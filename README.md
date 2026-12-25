[object Object]

## Search and languages

The public website provides bilingual movie/TV search through the Laravel TMDB proxy. English is the default language; Arabic is supported with RTL layout and persistent local website language preference. The browser does not store or receive the TMDB API key. Search suggestions are restricted to TMDB movie and TV results (including anime catalogued there) and include a bounded spelling-correction hint when the server identifies a close title match. This search does not index manga/manhwa/manhua reading catalogues.

The search endpoint is GET /api/v1/public/media/search?query=...&language=en-US|ar-SA. It must be deployed to the backend before live website search can return results; see phases/STATUS.md for CI/deployment acceptance.


Render's deployed search endpoint returns the exact `Access-Control-Allow-Origin: https://raven23w.github.io` header. The API route budget is 60 requests/minute; the website debounces, spaces and caches live search queries. Do not use wildcard CORS or expose `TMDB_API_KEY`. A new end-user search request after the latest deploy remains the last live acceptance check.
