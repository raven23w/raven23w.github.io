# PHASE 08 — Professional shared-media pages

Date: 25 December 2026
Repository: raven23w/raven23w.github.io
Base commit: 0fe23e06da8b71c5ef28bc513381d3a1d46461e5
Branch: main only

## Audit finding

The existing mobile breakpoint changed the media share layout to one full-width column and allowed the poster to grow before the title and information. On the supplied phone capture this made the poster dominate the page and pushed the title and actions too far down. The share CTA also reused the HTTPS URL directly rather than explicitly addressing the installed Android app package from a browser-side share page.

## Design and behavior changes

- Tablet, desktop and medium phone: a contained share card with a portrait poster in a bounded left column and title, date/rating/runtime/genres, overview and actions in a right information column.
- Narrow phone: a compact portrait poster above a full-width information column; buttons stack at the smallest widths and remain comfortably tappable.
- Episode stills and backdrop-only records use a landscape image ratio instead of cropping a wide still into a portrait poster.
- Clear title scale, smaller metadata chips, an OVERVIEW label and less intrusive TMDB attribution.
- Image failure now produces a branded R23 placeholder rather than a broken image.
- Added semantic title association for the share card heading.
- Added subtle entrance/artwork feedback with a reduced-motion override.

## Native app handoff

The primary CTA now uses a validated Android Intent URL targeting the exact current RAVEN23 share route and application package com.m5ham3ds.raven23. It preserves the same HTTPS share page as browser fallback; non-Android browsers continue to use HTTPS. Route validation rejects unknown hosts, unsupported paths, credentials, fragments and non-HTTPS schemes.

The route grammar covers the existing movie, series, season, episode, live-channel, coupon, public-list and account-action paths. The app remains responsible for actual media data and destination screens; the browser page remains read-only.

## Tests

The existing npm test gate gains checks for Android movie/episode/list intent construction, HTTPS fallback on other platforms, rejection of unsafe routes, title and overview semantics, image fallback/wide-art direction and responsive share-page breakpoints.

## Acceptance

- [x] Inspect the existing share route renderer and styles.
- [x] Reduce oversized poster dominance at medium mobile widths.
- [x] Add a compact narrow-phone layout and desktop/tablet balance.
- [x] Preserve image aspect ratio by media type.
- [x] Improve accessibility and missing-image fallback.
- [x] Make Open in RAVEN23 target the exact shared route.
- [x] Add automated tests for the new layout and route behavior.
- [x] Website checks passed (run 51699200565).\n- [x] GitHub Pages build and deployment passed (run 51699198765).
- [ ] Visually verify real browser rendering for movie, series, episode and playlist pages.
- [ ] Confirm exact-item app launch from Chrome with the new APK installed.
