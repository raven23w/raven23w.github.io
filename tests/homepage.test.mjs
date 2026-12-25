import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const homepage = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const fallback = readFileSync(new URL('../404.html', import.meta.url), 'utf8');
const stylesheet = readFileSync(new URL('../assets/site.css', import.meta.url), 'utf8');
const client = readFileSync(new URL('../assets/site.js', import.meta.url), 'utf8');

test('the homepage describes the actual RAVEN23 entertainment categories', () => {
  for (const category of ['movies', 'series', 'anime', 'live TV', 'manga', 'manhwa', 'manhua']) {
    assert.match(homepage.toLowerCase(), new RegExp(category.toLowerCase()));
  }
});

test('the homepage documents core playback, reading and device capabilities', () => {
  for (const feature of ['HLS', 'DASH', 'MP4', 'SRT', 'VTT', 'offline', 'Android TV', 'RTL']) {
    assert.ok(homepage.toLowerCase().includes(feature.toLowerCase()), 'missing feature: '+feature);
  }
});

test('the landing page preserves the browser share and not-found mount points', () => {
  for (const document of [homepage, fallback]) {
    assert.match(document, /id="share-view"/);
    assert.match(document, /id="not-found"/);
    assert.match(document, /src="\/assets\/config\.js"/);
    assert.match(document, /src="\/assets\/site\.js\?v=20261225-search-rtl-fix2"/);
    assert.match(document, /id="year"/);
  }
});

test('homepage and fallback expose crawler-ready JPEG Open Graph previews', () => {
  for (const document of [homepage, fallback]) {
    assert.match(document, /property="og:site_name" content="RAVEN23"/);
    assert.match(document, /property="og:image" content="https:\/\/raven23w\.github\.io\/assets\/screenshots\/movies-home\.jpg"/);
    assert.match(document, /property="og:image:type" content="image\/jpeg"/);
    assert.match(document, /property="og:image:alt" content="RAVEN23/);
    assert.match(document, /name="twitter:card" content="summary_large_image"/);
    assert.match(document, /name="twitter:image" content="https:\/\/raven23w\.github\.io\/assets\/screenshots\/movies-home\.jpg"/);
    assert.match(document, /name="twitter:image:alt" content="RAVEN23/);
  }
});

test('the 404 fallback shares the redesigned landing experience and metadata', () => {
  assert.ok(fallback.includes('Every story.'));
  assert.ok(fallback.includes('One place.'));
  assert.ok(fallback.includes('application/ld+json'));
  assert.ok(fallback.includes('assets/screenshots/movies-home.jpg'));
});

test('brand styling uses the app accent and Figtree typography', () => {
  assert.match(stylesheet, /--accent:\s*#ff0000/i);
  assert.match(stylesheet, /Figtree/);
  assert.match(stylesheet, /prefers-reduced-motion/);
  assert.match(stylesheet, /max-width:\s*700px/);
});

test('the homepage does not advertise a non-existent latest APK download', () => {
  assert.doesNotMatch(homepage, /\/releases\/latest\/download/i);
  assert.match(homepage, /signed GitHub Release/i);
  assert.match(homepage, /does not host or upload video content/i);
});

test('the existing read-only route client remains connected without credentials', () => {
  assert.match(client, /credentials:\s*'omit'/);
  assert.match(client, /\/shared-lists\//);
  assert.match(client, /\/public\/media\/movie\//);
  assert.match(client, /\/public\/media\/tv\//);
});
