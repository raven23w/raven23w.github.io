const DEFAULT_PACKAGE = 'com.m5ham3ds.raven23';
const APP_SCHEME = 'raven23';

/**
 * Open the installed app through its existing HomeWidgetDeepLink.home route.
 * Android Chrome falls back to the HTTPS site section if the package is absent.
 */
export function getOpenAppHref(userAgent, fallbackUrl, packageName = DEFAULT_PACKAGE) {
  const fallback = new URL(fallbackUrl);
  if (fallback.protocol !== 'https:') {
    throw new TypeError('The app-launch fallback must use HTTPS.');
  }
  if (!/^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)+$/.test(packageName)) {
    throw new TypeError('Invalid Android application ID.');
  }
  if (!/android/i.test(String(userAgent || ''))) return fallback.href;

  return `intent://home#Intent;scheme=${APP_SCHEME};package=${packageName};S.browser_fallback_url=${encodeURIComponent(fallback.href)};end`;
}
