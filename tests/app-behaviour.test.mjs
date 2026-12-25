import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getOpenAppHref, getOpenSharedHref } from '../assets/app-links.js';
import { t } from '../assets/i18n.js';

const homepage = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const fallback = readFileSync(new URL('../404.html', import.meta.url), 'utf8');
const stylesheet = readFileSync(new URL('../assets/site.css', import.meta.url), 'utf8');
const client = readFileSync(new URL('../assets/site.js', import.meta.url), 'utf8');

test('Android Open RAVEN23 links resolve to the installed package Home route', () => {
  const fallbackUrl = 'https://raven23w.github.io/#get-app';
  assert.equal(
    getOpenAppHref('Mozilla/5.0 (Linux; Android 15) Chrome/159.0 Mobile', fallbackUrl),
    'intent://home#Intent;scheme=raven23;package=com.m5ham3ds.raven23;S.browser_fallback_url=https%3A%2F%2Fraven23w.github.io%2F%23get-app;end',
  );
});

test('non-Android visitors stay on the website rather than hitting a dead app scheme', () => {
  const fallbackUrl = 'https://raven23w.github.io/#get-app';
  assert.equal(getOpenAppHref('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', fallbackUrl), fallbackUrl);
  assert.equal(getOpenAppHref('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', fallbackUrl), fallbackUrl);
});

test('app launch helper refuses unsafe fallback schemes and malformed package IDs', () => {
  assert.throws(() => getOpenAppHref('Android', 'javascript:alert(1)'), /HTTPS/);
  assert.throws(() => getOpenAppHref('Android', 'https://raven23w.github.io', 'not a package'), /application ID/);
});

test('the app repository appears exactly once and only in About & Contact', () => {
  const repoUrl = 'https://github.com/m5ham3ds/RAVEN23';
  assert.equal(homepage.split(repoUrl).length - 1, 1);
  const aboutStart = homepage.indexOf('id="about"');
  const repoLink = homepage.indexOf(repoUrl);
  const getAppStart = homepage.indexOf('id="get-app"');
  assert.ok(aboutStart >= 0 && repoLink > aboutStart && repoLink < getAppStart);
  assert.ok(homepage.includes('mailto:flixquestapp@gmail.com'));
  assert.doesNotMatch(homepage, /github\.com\/raven23w\/raven23w\.github\.io/);
});

test('all product CTAs are native app actions rather than source-code links', () => {
  assert.ok((homepage.match(/data-open-app/g) || []).length >= 3);
  assert.match(homepage, /Open RAVEN23/);
  assert.match(client, /getOpenAppHref/);
  assert.doesNotMatch(homepage, /Explore RAVEN23 project|Open the RAVEN23 project/i);
});

test('the mobile header keeps its brand, open-app action and burger on one row', () => {
  const mobileCssStart = stylesheet.indexOf('@media (max-width: 820px)');
  const mobileCssEnd = stylesheet.indexOf('@media (max-width: 680px)', mobileCssStart);
  assert.ok(mobileCssStart >= 0 && mobileCssEnd > mobileCssStart);
  const mobileCss = stylesheet.slice(mobileCssStart, mobileCssEnd);
  assert.match(mobileCss, /flex-direction: row/);
  assert.match(mobileCss, /width: auto/);
  const navRuleStart = stylesheet.indexOf('.site-header .site-nav');
  const navRuleEnd = stylesheet.indexOf('}', navRuleStart);
  assert.ok(navRuleStart >= 0 && navRuleEnd > navRuleStart);
  const navRule = stylesheet.slice(navRuleStart, navRuleEnd);
  assert.ok(navRule.includes('width: auto;'));
  assert.ok(navRule.includes('flex-wrap: nowrap;'));
  assert.match(homepage, /class="menu-toggle"/);
});

test('mobile navigation is accessible and controlled by the client', () => {
  assert.match(homepage, /class="menu-toggle"/);
  assert.match(homepage, /aria-expanded="false"/);
  assert.match(homepage, /aria-controls="primary-navigation"/);
  assert.match(homepage, /id="primary-navigation"/);
  assert.match(client, /event\.key === 'Escape'/);
  assert.match(client, /siteNav\.inert/);
});

test('responsive and reduced-motion rules are present', () => {
  assert.match(stylesheet, /@media \(max-width: 820px\)/);
  assert.match(stylesheet, /@media \(max-width: 390px\)/);
  assert.match(stylesheet, /prefers-reduced-motion/);
  assert.match(stylesheet, /menu-open \.site-nav/);
  assert.match(client, /IntersectionObserver/);
});

test('screenshots are served locally from the website, independent of app repo visibility', () => {
  for (const name of ['movies-home', 'movie-detail', 'episodes', 'live-tv', 'player', 'downloads']) {
    assert.ok(homepage.includes(`/assets/screenshots/${name}.jpg`), `missing local screenshot: ${name}`);
  }
  assert.doesNotMatch(homepage, /raw\.githubusercontent\.com\/m5ham3ds\/RAVEN23/);
});

test('the 404 fallback retains share routes and the redesigned launch controls', () => {
  assert.match(fallback, /id="share-view"/);
  assert.match(fallback, /id="not-found"/);
  assert.match(fallback, /data-open-app/);
  assert.match(fallback, /primary-navigation/);
});


test('shared movie routes launch the exact HTTPS media destination in Android', () => {
  const target = 'https://raven23w.github.io/m/550';
  assert.equal(
    getOpenSharedHref('Mozilla/5.0 (Linux; Android 15) Chrome/159.0 Mobile', target),
    'intent://raven23w.github.io/m/550#Intent;scheme=https;package=com.m5ham3ds.raven23;S.browser_fallback_url=https%3A%2F%2Fraven23w.github.io%2Fm%2F550;end',
  );
});

test('series, season, episode, channel and public-list shares retain their exact route', () => {
  const routes = [
    '/t/1396',
    '/t/1396.4',
    '/t/1396.4.13',
    '/l/sky-sports_1?name=Sky%20Sports',
    '/list/fq-TR4AYGHK9P',
  ];
  for (const route of routes) {
    const target = 'https://raven23w.github.io' + route;
    const href = getOpenSharedHref('Android', target);
    assert.ok(href.startsWith('intent://raven23w.github.io'), route);
    assert.ok(href.includes('S.browser_fallback_url=' + encodeURIComponent(target)), route);
  }
});

test('shared route links stay as HTTPS in non-Android browsers', () => {
  const target = 'https://raven23w.github.io/t/1396.4.13';
  assert.equal(getOpenSharedHref('Mozilla/5.0 (iPhone)', target), target);
  assert.equal(getOpenSharedHref('Mozilla/5.0 (Windows NT 10.0)', target), target);
});

test('shared app links reject other domains, unsupported paths and unsafe schemes', () => {
  for (const target of [
    'http://raven23w.github.io/m/550',
    'https://evil.example/m/550',
    'https://raven23w.github.io/m/550/extra',
    'https://raven23w.github.io/?redirect=https://evil.example',
    'javascript:alert(1)',
  ]) {
    assert.throws(() => getOpenSharedHref('Android', target), /supported RAVEN23 HTTPS route/);
  }
});

test('shared media page uses an adaptive poster, accessible title and labelled overview', () => {
  const client = readFileSync(new URL('../assets/site.js', import.meta.url), 'utf8');
  const stylesheet = readFileSync(new URL('../assets/site.css', import.meta.url), 'utf8');
  assert.match(client, /section\.setAttribute\('aria-labelledby', 'shared-title'\)/);
  assert.match(client, /titleHeading\.id = 'shared-title'/);
  assert.match(client, /overview-label/);
  assert.match(client, /share-art-wide/);
  assert.match(client, /img\.addEventListener\('error'/);
  assert.match(stylesheet, /grid-template-columns: minmax\(118px, 32%\) minmax\(0, 1fr\)/);
  assert.match(stylesheet, /@media \(max-width: 440px\)/);
  assert.match(stylesheet, /prefers-reduced-motion/);
});

test('the shared page CTA targets the current media URL in the RAVEN23 app', () => {
  const client = readFileSync(new URL('../assets/site.js', import.meta.url), 'utf8');
  assert.match(client, /getOpenSharedHref/);
  assert.match(client, /currentUrl/);
  assert.match(client, /Open this shared RAVEN23 title in the app/);
});


test('English is the default language and Arabic translations cover the main navigation and product', () => {
  assert.equal(t('nav_discover', 'en'), 'Discover');
  assert.equal(t('nav_discover', 'ar'), 'اكتشف');
  assert.equal(t('hero_title', 'ar'), 'كل الحكايات.<br><span>في مكان واحد.</span>');
  assert.equal(t('open_app', 'en'), 'Open RAVEN23');
  assert.equal(t('open_app', 'ar'), 'فتح RAVEN23');
  assert.equal(t('switch_language', 'en'), 'العربية');
  assert.equal(t('switch_language', 'ar'), 'English');
  assert.equal(t('search_placeholder', 'ar'), 'ابحث عن فيلم أو مسلسل أو أنمي…');
});

test('both the homepage and share-route fallback expose the bilingual search and language control', () => {
  for (const document of [homepage, fallback]) {
    assert.match(document, /id="site-search-form"/);
    assert.match(document, /id="site-search-input"/);
    assert.match(document, /role="combobox"/);
    assert.match(document, /id="search-suggestions"/);
    assert.match(document, /id="site-language-toggle"/);
  }
});

test('the site uses the public Laravel search proxy without browser credentials or TMDB keys', () => {
  const config = readFileSync(new URL('../assets/config.js', import.meta.url), 'utf8');
  const appLinks = readFileSync(new URL('../assets/app-links.js', import.meta.url), 'utf8');
  assert.match(client, /public\/media\/search/);
  assert.match(client, /credentials:\s*'omit'/);
  assert.match(client, /AbortController/);
  assert.match(client, /corrected_query/);
  assert.match(client, /matched_terms/);
  assert.match(client, /const SEARCH_DEBOUNCE_MS = 650/);
  assert.match(client, /const SEARCH_MIN_INTERVAL_MS = 1300/);
  assert.match(client, /searchInput\.addEventListener\('compositionstart'/);
  assert.match(client, /searchResponseCache/);
  assert.match(client, /tmdbLocale\(\)/);
  for (const source of [client, config, appLinks]) {
    assert.doesNotMatch(source, /TMDB_API_KEY|api_key\s*[:=]\s*['"][^'"]+/i);
  }
});

test('English and Arabic language selection updates document direction, metadata and stored locale', () => {
  const locale = readFileSync(new URL('../assets/i18n.js', import.meta.url), 'utf8');
  assert.match(locale, /localStorage\.getItem\(LOCALE_KEY\)/);
  assert.match(locale, /localStorage\.setItem\(LOCALE_KEY, value\)/);
  assert.match(locale, /doc\.documentElement\.lang = language/);
  assert.match(locale, /doc\.documentElement\.dir = language === 'ar' \? 'rtl' : 'ltr'/);
  assert.match(locale, /og:title/);
  assert.match(locale, /twitter:title/);
  assert.match(client, /currentLocale = saveLocale/);
  assert.match(client, /openRoute\(activeRoute\)/);
});

test('Arabic mode has a dedicated font, direction-aware layout and responsive search suggestions', () => {
  assert.match(homepage, /Noto\+Sans\+Arabic/);
  assert.match(stylesheet, /html\[dir="rtl"\]/);
  assert.match(stylesheet, /font-family:"Noto Sans Arabic"/);
  assert.match(stylesheet, /@media \(max-width:700px\)[\s\S]*?site-search-region/);
  assert.match(stylesheet, /search-suggestions/);
  assert.match(stylesheet, /prefers-reduced-motion/);
});

test('dynamic shared media pages use the selected TMDB locale and translated labels', () => {
  assert.match(client, /language=\$\{tmdbLocale\(\)\}/);
  assert.match(client, /t\('shared_movie'\)/);
  assert.match(client, /t\('shared_episode'\)/);
  assert.match(client, /t\('overview'\)/);
  assert.match(client, /t\('open_in_app'\)/);
});


test('search requests are paced, cached and provide a localized rate-limit message', () => {
  const locale = readFileSync(new URL('../assets/i18n.js', import.meta.url), 'utf8');
  assert.match(client, /SEARCH_DEBOUNCE_MS = 650/);
  assert.match(client, /SEARCH_MIN_INTERVAL_MS = 1300/);
  assert.match(client, /Retry-After/);
  assert.match(client, /error\?\.status === 429/);
  assert.match(client, /t\('search_rate_limited'\)/);
  assert.match(client, /searchResponseCache\.set/);
  assert.match(locale, /search_rate_limited: 'You are searching too quickly/);
  assert.match(locale, /تجري عمليات البحث بسرعة كبيرة/);
});

test('Arabic composition does not fire partial search requests while the keyboard is composing text', () => {
  assert.match(client, /compositionstart/);
  assert.match(client, /compositionend/);
  assert.match(client, /searchCompositionActive \|\| event\.isComposing/);
});

test('changing language restores the same vertical viewport after RTL reflow', () => {
  assert.match(client, /const previousScrollY = window\.scrollY/);
  assert.match(client, /await openRoute\(activeRoute\)/);
  assert.match(client, /preserveViewportPosition\(previousScrollY\)/);
  assert.match(client, /document\.fonts\?\.ready/);
  assert.match(client, /await document\.fonts\.ready\.catch/);
  assert.match(stylesheet, /html\[dir="rtl"\] \{[\s\S]*?direction:ltr/);
  assert.match(stylesheet, /html\[dir="rtl"\] body \{[\s\S]*?direction:rtl/);
  assert.match(client, /window\.scrollTo\(0, Math\.min\(previousScrollY, maxScrollY\)\)/);
});

test('RTL pages are horizontally contained and headings resize for Arabic on narrow screens', () => {
  assert.match(stylesheet, /html,\s*body\s*\{[\s\S]*?overflow-x:\s*clip/);
  assert.match(stylesheet, /scrollbar-gutter:\s*stable/);
  assert.match(stylesheet, /#main,[\s\S]*?min-inline-size:\s*0/);
  assert.match(stylesheet, /html\[dir="rtl"\] \.hero h1[\s\S]*?font-size:\s*clamp/);
  assert.match(stylesheet, /@media \(max-width: 340px\)/);
  assert.match(stylesheet, /max-inline-size:\s*100%/);
});


test('deployed HTML and nested locale module have explicit cache-busting versions', () => {
  for (const document of [homepage, fallback]) {
    assert.match(document, /site\.css\?v=20261225-search-rtl-fix2/);
    assert.match(document, /site\.js\?v=20261225-search-rtl-fix2/);
  }
  assert.match(client, /i18n\.js\?v=20261225-search-rtl-fix2/);
});
