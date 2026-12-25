# RAVEN23W Website

Official RAVEN23 product website and browser-side public sharing pages.

- Site: <https://raven23w.github.io>
- App repository: <https://github.com/m5ham3ds/RAVEN23>
- Backend API: <https://raven23-backend.onrender.com>

## What the site presents

The homepage describes the RAVEN23 Android app: movies, series, anime, live TV, manga, manhwa and manhua; playback and subtitles; supported offline downloads; personal lists and playlists; and Android phone, tablet and TV experiences. Feature descriptions are based on the app repository and its phase records.

The website is a static product and sharing surface. It does not host video content or provide stream URLs. Public shared-list pages are read-only. Private library data, account sessions, playback state and account actions remain in the app.

## Hosting

This is a dependency-light static site intended for GitHub Pages on the `main` branch from the repository root. No paid hosting, custom domain or build framework is required.

The root `index.html` is the product homepage. `404.html` uses the same application shell so GitHub Pages can hand unknown content paths to the client router. Direct share URLs are:

- `/m/{movieId}`
- `/t/{seriesId}[.{season}][.{episode}]`
- `/l/{channelId}`
- `/c/{couponCode}`
- `/list/{fq-XXXXXXXXXX}`
- `/auth/action`

The client-side route resolver is in `assets/routes.js`; browser rendering is in `assets/site.js`.

## Browser data

- Public playlists are read from `GET /api/v1/shared-lists/{code}`.
- Movie and TV metadata are read from the backend's public TMDB metadata routes.
- Channel shares carry the channel identity only. Stream URLs are never sent to this site.
- Coupon and account-action routes are completed in the app; this site does not validate or expose private redemption state or action tokens.
- Requests omit browser credentials and public-list responses retain no-store behavior.

## Integration and privacy

1. Configure `https://raven23w.github.io` as an exact `CORS_ALLOWED_ORIGINS` value on the existing backend service.
2. Keep the TMDB API key in backend secret environment variables as `TMDB_API_KEY`. Never commit it here or expose it in browser JavaScript.
3. Keep GitHub Pages enabled under repository Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
4. Keep `/.well-known/assetlinks.json` aligned with the SHA-256 fingerprint of each signed app certificate that should verify links on Android.

GitHub Pages serves static files. The browser runs the route resolver from `404.html`, but the server returns a 404 status for arbitrary dynamic paths. Client-side metadata can be updated after data loads; social crawlers that do not execute JavaScript will see the generic website card. Per-title server-rendered Open Graph previews require a dynamic HTML response and are not claimed by this static deployment.

## Checks

Run `npm test` with Node.js 22. The GitHub Actions workflow runs the same route and homepage contract tests on pushes and pull requests to `main`.

## Releases

The website does not invent an APK download URL. A dedicated download action should be added only after an actual signed GitHub Release is published.
