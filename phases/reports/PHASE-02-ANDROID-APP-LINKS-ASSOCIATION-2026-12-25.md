# Android App Links association file

Date: 25 December 2026  
Website repository: `raven23w/raven23w.github.io`  
Branch: `main`

## Evidence used

- GitHub Actions run `51643177303` produced APK artifact `17792880357` from the CI release build.
- The APK's audit log recorded actual signing SHA-1 `5f5910d24c0328b2ae71ab4ec4c24340fd961610`, matching the CI APK SHA-1 previously observed by the project owner.
- The APK Signature Scheme v2 signing block was parsed to extract the signing certificate DER. The DER SHA-1 reproduced the audit-log digest exactly.
- SHA-256 was computed from the same certificate DER and independently confirmed with OpenSSL.

## Published association

- Package: `com.m5ham3ds.raven23`
- SHA-256: `1B:DB:47:1F:43:E2:C9:74:B3:D0:E8:04:7E:47:97:EC:06:C4:15:20:D8:16:5D:94:D2:27:53:71:91:9C:47:7F`
- Relation: `delegate_permission/common.handle_all_urls`
- File: `/.well-known/assetlinks.json`

## Boundary

The fingerprint belongs to the current CI development/debug signing certificate. It allows the app build signed with that same key to be associated with the website. If a production release is signed with a different keystore, its SHA-256 must be added as an additional fingerprint. GitHub Pages deployment workflow success does not itself prove Android's on-device domain verification; that remains a device acceptance test.
