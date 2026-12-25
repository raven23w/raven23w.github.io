# Decisions

## W-001 — GitHub Pages as the no-cost static host

Use the public organization repository `raven23w/raven23w.github.io`, default branch `main`, repository root as source. No custom domain or paid service.

## W-002 — Preserve the existing share URL contract

The site recognizes `/m/{id}`, `/t/{id}[.{season}][.{episode}]`, `/l/{channelId}`, `/c/{couponCode}`, `/list/{shareCode}`, and `/auth/action`. It must not invent stream URLs or account data.

## W-003 — Public playlist read source

Use the existing backend public endpoint `/api/v1/shared-lists/{code}`. The backend generates `fq-` followed by ten alphanumeric characters; site route validation follows this server contract.

## W-004 — Metadata provider boundary

The browser will request movie/TV metadata from a narrow, public, read-only backend endpoint. The TMDB API key remains in backend environment variables and is never included in this repository or browser JavaScript.

## W-005 — Static-hosting Open Graph limitation

GitHub Pages cannot generate per-request server-rendered HTML metadata for arbitrary movie IDs and playlist codes. JavaScript updates page metadata for browsers after the page loads; link preview crawlers without JavaScript receive the generic website metadata. Do not represent this as a complete dynamic social-preview implementation.


## W-006 — Android App Links signing certificate

Publish `/.well-known/assetlinks.json` only with the actual SHA-256 certificate fingerprint extracted from a signed APK. The current published fingerprint is the CI development/debug certificate for `com.m5ham3ds.raven23`; do not treat it as the permanent production signing identity if a separate release keystore is introduced. Device verification must still be tested.


## W-007 — Native RAVEN23 home launch

The primary homepage CTA uses an Android Intent URL resolving to `raven23://home`, an existing `HomeWidgetDeepLink.home` route. The Android manifest registers that VIEW/BROWSABLE URI. If the app is absent, Chrome falls back to the HTTPS website's `#get-app` information section. Non-Android browsers remain on the website. Do not point a button labelled Open app to GitHub or invent an APK download URL.

## W-008 — Public website repository-link boundary

The public landing page exposes one app-repository link in the About & Contact section. Other visible navigation and CTAs must not route visitors to source-code pages. Store product screenshots in the website repository rather than hotlinking the app repository. The GitHub Pages website repository itself must remain public under the current GitHub Free hosting decision.


## W-009 — Exact shared-route app launch

The Open in RAVEN23 action on a browser-side shared page targets the current validated HTTPS share route in an Android Intent URL with package com.m5ham3ds.raven23. The same HTTPS URL is the browser fallback. Non-Android browsers remain on HTTPS. Only existing movie, TV/season/episode, live-channel, coupon, public-list and auth-action path patterns are accepted. The website never creates a second media data model.

## W-010 — Shared-page responsive artwork hierarchy

Shared movie/series pages use a portrait 2:3 poster beside metadata/overview at tablet/desktop and medium phone widths. At compact phone widths the poster is reduced and placed above a full-width details column, not expanded to the content width. Episode stills and records without poster art may use a landscape ratio. Preserve title/metadata/synopsis and attribution order.
