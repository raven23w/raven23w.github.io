[object Object]

## Search and languages

The public website provides bilingual movie/TV search through the Laravel TMDB proxy. English is the default language; Arabic is supported with RTL layout and persistent local website language preference. The browser does not store or receive the TMDB API key. Search suggestions are restricted to movie and TV results and include a bounded spelling-correction hint when the server identifies a close title match.

The search endpoint is GET /api/v1/public/media/search?query=...&language=en-US|ar-SA. It must be deployed to the backend before live website search can return results; see phases/STATUS.md for CI/deployment acceptance.
