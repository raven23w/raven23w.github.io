# Phase 07 — App launch, repository privacy boundary and responsive interactions

Date: 25 December 2026  
Website repository: `raven23w/raven23w.github.io`  
Application repository: `m5ham3ds/RAVEN23`  
Branches: `main` only

## Audit findings

- The homepage's header, hero and closing call-to-action all pointed to the application GitHub repository despite labels suggesting the app would open.
- The app already implemented `HomeWidgetDeepLink.home` as `raven23://home`, and its native media-link bridge already forwards `ACTION_VIEW` intents to Flutter. The Android manifest did not register that custom scheme/host.
- The website exposed several app/website source-code links, while the requested public boundary is one repository entry in About & Contact.
- Six app screenshots were hotlinked from `raw.githubusercontent.com/m5ham3ds/RAVEN23`; those would stop loading if the app repository became private.
- Mobile navigation was an overflowable link row, not a collapsible menu.

## Implementation

### Native app launch
- Added a dedicated Android VIEW/BROWSABLE intent filter for `raven23://home` on the existing MainActivity. The application ID remains `com.m5ham3ds.raven23`.
- Added a browser helper that uses an Android Intent URL and falls back to the HTTPS website's app information section if the package is absent. Non-Android visitors remain on the website.
- Kept media-share actions unchanged so shared movies, episodes, channels and lists still open their exact app destination.

### Repository/privacy boundary
- Header, hero and closing CTAs now open the app instead of GitHub.
- Retained exactly one app-repository URL in About & Contact, together with the documented support email.
- Removed source-code links from the footer and removed the schema `downloadUrl` that incorrectly identified the source repository as an app binary.
- Copied the six required product screenshots into `assets/screenshots/` within the public website repository; public product imagery no longer depends on app-repository visibility.

### Mobile and motion
- Added an accessible mobile hamburger menu with ARIA expanded/controls state, Escape support, outside-tap close, link-selection close and inert/aria-hidden state while collapsed.
- Refined mobile/tablet breakpoints and layouts for the hero, category rail, media cards, reading illustration, player, downloads, library, device illustration, About panel and share views.
- Added keyboard focus visibility, tactile press response, responsive hover states and reduced-motion-aware scroll reveals.

## Verification
- Node tests are added to the existing `npm test` workflow for Intent URL construction, non-Android fallback, single repository-link placement, mobile menu markup, responsive breakpoints, reduced motion and local screenshot references.
- Existing share route parsing, browser rendering and API configuration remain unchanged.
- Android CI remains the authority for manifest merge, Flutter analysis/tests, ARM64 APK build and package/signer audit.
- The new intent filter is absent from already-installed APKs; install the APK built from the updated app commit before testing launch from Chrome.
- GitHub Pages remains static and free. The app repository can be made private without breaking the copied screenshots; the Pages website repository itself must remain public under the current GitHub Free hosting plan.

## Acceptance checklist
- [x] Use the existing `raven23://home` app route.
- [x] Register the custom URI in Android's VIEW/BROWSABLE intent filter.
- [x] Replace project CTAs with native app launch actions.
- [x] Keep one app-repository link in About & Contact only.
- [x] Copy public-page screenshots into the website repository.
- [x] Add hamburger navigation, responsive refinement and motion/focus/press feedback.
- [x] Preserve existing browser share route logic and read-only data boundary.
- [ ] Website CI and GitHub Pages deployment succeed.
- [ ] Android CI produces a passing APK and package/signing audit.
- [ ] Verify launch, fallback, menu and responsive display on a physical Android device.
