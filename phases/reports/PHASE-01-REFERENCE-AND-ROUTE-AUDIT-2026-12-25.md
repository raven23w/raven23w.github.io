# Phase 01 — Reference and route-contract audit

Date: 2026-12-25  
Target repository: `raven23w/raven23w.github.io`  
Branch: `main`

## Supplied reference

The uploaded `Pasted text(4).txt` is a rendered HTML document for the homepage `https://flixquest.app/`, not a full source code project or a media-share page template. It includes WordPress/GeneratePress markup, Yoast SEO metadata, Open Graph and Twitter metadata, JSON-LD (`WebSite`, `SoftwareApplication`, `FAQPage`), a download flow, FAQ content and general app information. No dynamic `/m`, `/t`, `/l`, `/c`, `/list` route resolver or public media API contract is present in the supplied page.

Only the functional ideas of canonical URLs, metadata, app download entry points and structured site identity are used. The original CSS, WordPress theme and third-party scripts are not copied.

## Verified RAVEN23 route contracts

- Movie: `/m/{movieId}`.
- TV series: `/t/{seriesId}`.
- Season: `/t/{seriesId}.{seasonNumber}`.
- Episode: `/t/{seriesId}.{seasonNumber}.{episodeNumber}`.
- Live TV channel: `/l/{channelId}`.
- Plus redemption code: `/c/{couponCode}`.
- Public playlist: `/list/{shareCode}`.
- Account actions: `/auth/action` with action query fields.

`PlaylistSharingController` currently creates `fq-` plus ten uppercase alphanumeric characters and exposes a public read-only response at `GET /api/v1/shared-lists/{code}`. The Flutter `MediaLink` parser currently accepts only eight suffix characters; this mismatch is recorded for Phase 03.

The app currently generates `flix.quest` URLs and its Android manifest claims `flix.quest`. The user does not own that domain. The new site domain is `raven23w.github.io`.

## Implementation boundary

This website is static. The route client is written to use the existing shared-list endpoint and the planned narrow, read-only TMDB metadata API. It will not expose authentication tokens, private lists, coupon-use state or stream URLs.

The page updates Open Graph metadata in the browser after data loads. GitHub Pages cannot provide a server-generated HTML response for each arbitrary path; therefore social crawlers that do not run JavaScript will see the generic static OG card, not a per-title preview. This limitation is explicit and is not reported as solved.

## Verification

Pending until commit and Actions runs complete. GitHub Pages must be enabled separately under repository settings. Android App Links remain blocked until the real SHA-256 certificate fingerprint for the installed release APK is confirmed.
