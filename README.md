# RAVEN23W Website

Official website and browser-side landing pages for RAVEN23.

- Site: <https://raven23w.github.io>
- App repository: <https://github.com/m5ham3ds/RAVEN23>
- Backend API: <https://raven23-backend.onrender.com>

## Hosting

This is a dependency-light static site intended for GitHub Pages on the `main` branch from the repository root. The repository must stay public for GitHub Free organization Pages.

The root `index.html` is the landing page. `404.html` uses the same application shell so GitHub Pages can hand unknown content paths to the client router. Direct share URLs are `/m/{movieId}`, `/t/{seriesId}[.{season}][.{episode}]`, `/l/{channelId}`, `/c/{couponCode}`, `/list/{fq-XXXXXXXXXX}`, and `/auth/action`.

## Browser data

- Public playlists are read from `GET /api/v1/shared-lists/{code}`.
- Movie and TV metadata are read from the backend's public TMDB metadata routes.
- Channel shares carry the channel identity only. Stream URLs are never sent to this site.
- Coupon and account-action routes are completed in the app; this site does not validate or expose private redemption state or action tokens.

The site does not store user sessions, cookies, watch history, private lists, or playback links.

## Current integration requirements

1. Add `https://raven23w.github.io` as an exact `CORS_ALLOWED_ORIGINS` value on the existing backend service.
2. Add the TMDB API key to the backend's secret environment variables as `TMDB_API_KEY`. Do not commit it here.
3. Enable Pages under repository Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
4. Publish `/.well-known/assetlinks.json` after the SHA-256 fingerprint for the installed release APK is confirmed, then add the host to the app's verified Android App Links filter.

GitHub Pages serves static files. The browser runs this route resolver from `404.html`, but the server returns a 404 status for arbitrary dynamic paths. Client-side metadata can be updated after JavaScript runs; social preview crawlers that do not execute JavaScript will see the generic site card. Per-title server-rendered Open Graph previews require a dynamic HTML response and are not claimed by this static deployment.
