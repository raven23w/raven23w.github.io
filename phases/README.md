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


## Android App Links association

The site publishes `/.well-known/assetlinks.json` for `com.m5ham3ds.raven23`. Its SHA-256 fingerprint was derived from the signed APK in GitHub Actions artifact `17792880357` (APK Signature Scheme v2) and cross-checked against the existing observed CI APK SHA-1. This is the CI development signing certificate. If a later APK is signed with a separate production keystore, add that certificate fingerprint to the same target before expecting automatic verified links for that build. Device-level verification remains a separate acceptance test.
