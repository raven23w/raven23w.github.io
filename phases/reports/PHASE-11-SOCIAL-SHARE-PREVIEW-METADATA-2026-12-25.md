# Phase 11 — Official website social-preview metadata

Date: 25 December 2026
Repository: raven23w/raven23w.github.io
Branch: main only
Related Backend work: Phase 18, server-rendered media share pages

## Objective

Make the official RAVEN23 homepage expose its brand identity and a crawler-friendly image from the original HTML response, without relying on JavaScript or a browser-only metadata update.

## Changes

- Preserve the existing title, description, canonical URL and og:site_name values for RAVEN23.
- Replace the SVG Open Graph and Twitter image target with the existing JPEG app-home screenshot.
- Add og:image:secure_url, og:image:type, og:image:alt and twitter:image:alt.
- Keep the website favicon as SVG; only the social preview image changed.
- Extend homepage tests to enforce the initial HTML metadata for both index.html and 404.html.
- Dynamic per-title movie/TV/season/episode pages are served by Backend Phase 18; static GitHub Pages cannot supply unique initial metadata for arbitrary identifiers.

## Verification

- [ ] Website checks pass on final main SHA.
- [ ] GitHub Pages build and deploy succeed on the same SHA.
- [ ] Actual WhatsApp link preview displays the RAVEN23 site name and image on a physical device.
