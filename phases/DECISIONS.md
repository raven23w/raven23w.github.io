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
