# Status

Updated: 2026-12-25

## Phase 01 — Static website and URL resolver

COMPLETED (static site and URL parser)

- [x] Confirm owner repository and `main`.
- [x] Review the supplied FlixQuest HTML reference.
- [x] Record RAVEN23 routes and security boundaries.
- [x] Add static homepage, browser route shell and custom 404 fallback.
- [x] Add Node route-contract tests.
- [x] Run website route checks successfully on commit `adda1add05a3d5170b8ff9433c54f35f34554f96`.
- [x] GitHub Pages build and deployment workflow completed successfully for the website commit.
- [x] GitHub Pages deployment workflow succeeded from `main` root.
- [ ] Verify `/`, `/m/550`, `/t/1396`, `/list/{code}` over public HTTPS from a browser/device. The web inspection endpoint could not access the deployed host, so this is not claimed.

## External integration blockers

- Backend public media metadata endpoint and `TMDB_API_KEY` environment variable are not yet confirmed live.
- Backend CORS must allow only `https://raven23w.github.io`.
- [x] Extract and cross-check the CI APK signing certificate SHA-256 from APK Signature Scheme v2. It matches the previously observed CI APK SHA-1.
- [x] Add `/.well-known/assetlinks.json` for package `com.m5ham3ds.raven23` and the verified CI signing certificate.
- Android App Links device verification is still pending; a separately signed production key would need an additional fingerprint.
- Per-title social crawler previews cannot be completed by GitHub Pages alone; see W-005.

No paid resource or custom domain has been created.


## Phase 02 — Data integration and external setup

IN PROGRESS

- [x] Add browser-side rendering for media and public playlists.
- [x] Add backend read-only TMDB proxy endpoints with a server-side key boundary.
- [x] Preserve public-list no-store behavior for immediate privacy revocation.
- [ ] Wait for backend CI and Render deployment of the corrected HTTP error-status handling.
- [ ] Configure exact-origin CORS and new public playlist URL base on Render.
- [ ] Add `TMDB_API_KEY` directly in Render Dashboard; do not commit or paste it into chat.
- [ ] Verify actual browser requests and media/list routes against the live backend.


## Website download CTA audit — 25 December 2026

- [x] Checked the RAVEN23 GitHub Releases API; there is currently no published release.
- [x] Replaced the broken latest-release links with a valid project repository link and explanatory copy.
- [ ] Add a dedicated APK download CTA only after an actual signed GitHub Release exists.
