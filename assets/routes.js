const ID = /^\d{1,12}$/;
const CHANNEL_ID = /^[A-Za-z0-9_-]{1,64}$/;
const COUPON_CODE = /^[A-Za-z0-9][A-Za-z0-9-]{2,39}$/;
const SHARE_CODE = /^fq-[A-Z0-9]{10}$/i;

/**
 * Parse the public RAVEN23 URL contract. Unknown and malformed paths are
 * rejected rather than guessed. The app and this site must stay in sync.
 */
export function parseRoute(pathname, search = '') {
  let decoded;
  try {
    decoded = pathname.split('/').filter(Boolean).map((part) => decodeURIComponent(part));
  } catch {
    return { type: 'not-found' };
  }

  if (decoded.length === 0) return { type: 'home' };

  if (decoded.length === 2 && decoded[0] === 'm' && ID.test(decoded[1])) {
    return { type: 'movie', id: Number(decoded[1]) };
  }

  if (decoded.length === 2 && decoded[0] === 't') {
    const match = /^(\d{1,12})(?:\.(\d{1,3})(?:\.(\d{1,4}))?)?$/.exec(decoded[1]);
    if (!match) return { type: 'not-found' };
    return {
      type: match[3] !== undefined ? 'episode' : match[2] !== undefined ? 'season' : 'tv',
      id: Number(match[1]),
      ...(match[2] !== undefined ? { season: Number(match[2]) } : {}),
      ...(match[3] !== undefined ? { episode: Number(match[3]) } : {}),
    };
  }

  if (decoded.length === 2 && decoded[0] === 'l' && CHANNEL_ID.test(decoded[1])) {
    const params = new URLSearchParams(search);
    const name = (params.get('name') || '').trim().slice(0, 100);
    return { type: 'channel', id: decoded[1], ...(name ? { name } : {}) };
  }

  if (decoded.length === 2 && decoded[0] === 'c' && COUPON_CODE.test(decoded[1])) {
    return { type: 'coupon', code: decoded[1].toUpperCase() };
  }

  if (decoded.length === 2 && decoded[0] === 'list' && SHARE_CODE.test(decoded[1])) {
    return { type: 'list', code: decoded[1].toUpperCase() };
  }

  if (decoded.length === 2 && decoded[0] === 'auth' && decoded[1] === 'action') {
    return { type: 'auth-action' };
  }

  return { type: 'not-found' };
}
