# RAVEN23W Website phases

This folder tracks implementation, integration, verification and external prerequisites for the RAVEN23W website. The operating branch is `main`; do not create additional branches.

## Execution rules

- The website is static and must remain deployable on GitHub Pages Free.
- Do not introduce paid hosting, purchased domains, commercial CDN plans or build dependencies without explicit approval.
- Keep shared URL paths aligned with `m5ham3ds/RAVEN23` and `m5ham3ds/RAVEN23-BACKEND`.
- Never expose private list data, account IDs, session tokens, coupon state, or playback stream URLs.
- Never publish `assetlinks.json` with a placeholder fingerprint.
- Every code phase needs tests and a report. A passing build alone does not prove Android App Links or live backend integration.
- Do not claim deployment until GitHub Pages reports the live URL and it has been checked over HTTPS.
