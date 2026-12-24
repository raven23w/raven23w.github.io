# Status

Updated: 2026-12-25

## Phase 01 — Static website and URL resolver

IN PROGRESS

- [x] Confirm owner repository and `main`.
- [x] Review the supplied FlixQuest HTML reference.
- [x] Record RAVEN23 routes and security boundaries.
- [x] Add static homepage, browser route shell and custom 404 fallback.
- [x] Add Node route-contract tests.
- [ ] Run CI on the committed website SHA.
- [ ] Enable GitHub Pages from `main` root.
- [ ] Verify `/`, `/m/550`, `/t/1396`, `/list/{code}` over HTTPS.

## External integration blockers

- Backend public media metadata endpoint and `TMDB_API_KEY` environment variable are not yet confirmed live.
- Backend CORS must allow only `https://raven23w.github.io`.
- Android App Links require the exact signing certificate SHA-256 before publishing `assetlinks.json`.
- Per-title social crawler previews cannot be completed by GitHub Pages alone; see W-005.

No paid resource or custom domain has been created.
