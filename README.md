[object Object]

## Search and languages

The public website provides bilingual movie/TV search through the Laravel TMDB proxy. English is the default language; Arabic is supported with RTL layout and persistent local website language preference. The browser does not store or receive the TMDB API key. Search suggestions are restricted to TMDB movie and TV results (including anime catalogued there) and include a bounded spelling-correction hint when the server identifies a close title match. This search does not index manga/manhwa/manhua reading catalogues.

The search endpoint is GET /api/v1/public/media/search?query=...&language=en-US|ar-SA. It must be deployed to the backend before live website search can return results; see phases/STATUS.md for CI/deployment acceptance.


Before search can run from the public browser, ensure Render's `CORS_ALLOWED_ORIGINS` explicitly contains `https://raven23w.github.io`. Wildcard origins are not permitted. The API must be deployed to Render separately; Auto Deploy is disabled.
