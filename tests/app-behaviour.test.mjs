import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getOpenAppHref } from '../assets/app-links.js';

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
