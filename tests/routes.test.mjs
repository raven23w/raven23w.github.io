import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute } from '../assets/routes.js';

test('root is the landing page', () => {
  assert.deepEqual(parseRoute('/'), { type: 'home' });
});

test('movie ids produce canonical movie routes', () => {
  assert.deepEqual(parseRoute('/m/550'), { type: 'movie', id: 550 });
  assert.deepEqual(parseRoute('/m/0'), { type: 'movie', id: 0 });
});

test('series, season and episode routes preserve all identifiers', () => {
  assert.deepEqual(parseRoute('/t/1396'), { type: 'tv', id: 1396 });
  assert.deepEqual(parseRoute('/t/1396.0'), { type: 'season', id: 1396, season: 0 });
  assert.deepEqual(parseRoute('/t/1396.4.13'), { type: 'episode', id: 1396, season: 4, episode: 13 });
});

test('channel query label is optional and bounded', () => {
  assert.deepEqual(parseRoute('/l/sky-sports_1'), { type: 'channel', id: 'sky-sports_1' });
  assert.deepEqual(parseRoute('/l/51', '?name=Sky%20Sports'), { type: 'channel', id: '51', name: 'Sky Sports' });
});

test('coupon codes are normalized without accepting path separators', () => {
  assert.deepEqual(parseRoute('/c/welcome14'), { type: 'coupon', code: 'WELCOME14' });
  assert.equal(parseRoute('/c/a%2Fb').type, 'not-found');
  assert.equal(parseRoute('/c/a').type, 'not-found');
});

test('shared playlist codes follow the current ten-character backend contract', () => {
  assert.deepEqual(parseRoute('/list/fq-TR4AYGHK9P'), { type: 'list', code: 'FQ-TR4AYGHK9P' });
  assert.equal(parseRoute('/list/fq-TR4AYGHK').type, 'not-found');
});

test('account action tokens are not parsed into page data', () => {
  assert.deepEqual(parseRoute('/auth/action', '?action=reset-password&token=secret'), { type: 'auth-action' });
});

test('malformed routes never guess a content type', () => {
  for (const path of ['/m/abc', '/m/550/extra', '/t/1396.1.1.1', '/l/51/extra', '/list/anything', '/unknown/550']) {
    assert.equal(parseRoute(path).type, 'not-found', path);
  }
});
