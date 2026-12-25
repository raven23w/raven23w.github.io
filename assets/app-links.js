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

  return 'intent://home#Intent;scheme=' + APP_SCHEME +
    ';package=' + packageName +
    ';S.browser_fallback_url=' + encodeURIComponent(fallback.href) + ';end';
}

const SHARE_HOST = 'raven23w.github.io';
const SHARE_PATH = /^\/(?:m\/\d{1,12}|t\/\d{1,12}(?:\.\d{1,3}(?:\.\d{1,4})?)?|l\/[A-Za-z0-9_-]{1,64}|c\/[A-Za-z0-9][A-Za-z0-9-]{2,39}|list\/fq-[A-Za-z0-9]{10}|auth\/action)$/i;

/**
 * Opens the exact shared RAVEN23 route in the installed Android app.
 * The same HTTPS route is kept as the browser fallback and non-Android URL.
 */
export function getOpenSharedHref(userAgent, targetUrl, packageName = DEFAULT_PACKAGE) {
  const target = new URL(targetUrl);
  if (target.protocol !== 'https:' || target.hostname !== SHARE_HOST ||
      target.username || target.password || target.hash || !SHARE_PATH.test(target.pathname)) {
    throw new TypeError('The shared destination is not a supported RAVEN23 HTTPS route.');
  }
  if (!/^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)+$/.test(packageName)) {
    throw new TypeError('Invalid Android application ID.');
  }
  if (!/android/i.test(String(userAgent || ''))) return target.href;

  return 'intent://' + target.host + target.pathname + target.search +
    '#Intent;scheme=https;package=' + packageName +
    ';S.browser_fallback_url=' + encodeURIComponent(target.href) + ';end';
}
