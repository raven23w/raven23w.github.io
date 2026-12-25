import { parseRoute } from './routes.js';
import { getOpenAppHref, getOpenSharedHref } from './app-links.js';

const config = window.RAVEN23_CONFIG || {};
const apiBase = String(config.apiBaseUrl || '').replace(/\/+$/, '');
const siteUrl = String(config.siteUrl || window.location.origin).replace(/\/+$/, '');
const main = document.getElementById('main');
const landing = document.getElementById('landing');
const shareView = document.getElementById('share-view');
const notFound = document.getElementById('not-found');
const currentUrl = `${window.location.origin}${window.location.pathname}${window.location.search}`;

document.getElementById('year').textContent = String(new Date().getFullYear());

const appFallbackUrl = `${siteUrl}/#get-app`;
for (const link of document.querySelectorAll('[data-open-app]')) {
  link.href = getOpenAppHref(navigator.userAgent, appFallbackUrl, config.appPackage || 'com.m5ham3ds.raven23');
}

// Accessible mobile navigation: it closes on selection, outside tap and Escape.
const siteHeader = document.querySelector('.site-header');
const siteNav = document.getElementById('primary-navigation');
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenuQuery = window.matchMedia('(max-width: 820px)');
let menuOpen = false;

function setMenuOpen(open, restoreFocus = false) {
  menuOpen = Boolean(open && mobileMenuQuery.matches);
  document.body.classList.toggle('menu-open', menuOpen);
  if (menuToggle) {
    menuToggle.setAttribute('aria-expanded', String(menuOpen));
    menuToggle.setAttribute('aria-label', menuOpen ? 'Close navigation menu' : 'Open navigation menu');
  }
  if (siteNav) {
    siteNav.inert = mobileMenuQuery.matches && !menuOpen;
    siteNav.setAttribute('aria-hidden', String(mobileMenuQuery.matches && !menuOpen));
  }
  if (restoreFocus && menuToggle) menuToggle.focus();
}
if (siteNav && menuToggle) {
  setMenuOpen(false);
  menuToggle.addEventListener('click', () => setMenuOpen(!menuOpen));
  siteNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (menuOpen && siteHeader && !siteHeader.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuOpen) setMenuOpen(false, true);
  });
  window.addEventListener('resize', () => {
    if (!mobileMenuQuery.matches) setMenuOpen(false);
    else {
      siteNav.inert = !menuOpen;
      siteNav.setAttribute('aria-hidden', String(!menuOpen));
    }
  });
}

// Motion is progressive enhancement: content remains visible for reduced-motion
// users and in browsers without IntersectionObserver.
const revealTargets = document.querySelectorAll(
  '.section-heading, .discover-card, .reading-copy, .reading-visual, .player-image, .player-features article, .download-strip, .library-grid article, .device-copy, .device-visual, .about-layout > div, .disclaimer, .closing-cta',
);
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && revealTargets.length) {
  document.documentElement.classList.add('motion-ready');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -42px 0px' });
    revealTargets.forEach((element, index) => {
      element.classList.add('reveal-item');
      element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 65}ms`);
      revealObserver.observe(element);
    });
  } else revealTargets.forEach((element) => element.classList.add('is-visible'));
}

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function setMeta(selector, attribute, value) {
  let node = document.querySelector(selector);
  if (!node) {
    node = document.createElement('meta');
    if (selector.startsWith('meta[property=')) node.setAttribute('property', selector.match(/"([^"]+)"/)[1]);
    else node.setAttribute('name', selector.match(/"([^"]+)"/)[1]);
    document.head.append(node);
  }
  node.setAttribute('content', value);
}

function setPageMetadata(title, description, image = '') {
  const cleanTitle = `${title} · RAVEN23`;
  document.title = cleanTitle;
  setMeta('meta[name="description"]', 'content', description);
  setMeta('meta[property="og:title"]', 'content', cleanTitle);
  setMeta('meta[property="og:description"]', 'content', description);
  setMeta('meta[property="og:url"]', 'content', currentUrl);
  setMeta('meta[name="twitter:title"]', 'content', cleanTitle);
  setMeta('meta[name="twitter:description"]', 'content', description);
  if (image) {
    setMeta('meta[property="og:image"]', 'content', image);
    setMeta('meta[name="twitter:image"]', 'content', image);
  }
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = currentUrl;
}

function tmdbImage(path, size = 'w780') {
  if (!path || typeof path !== 'string' || !path.startsWith('/')) return '';
  return `${config.tmdbImageBaseUrl || 'https://image.tmdb.org/t/p'}/${size}${path}`;
}

function openAppLink() {
  const link = make('a', 'button button-primary', 'Open in RAVEN23');
  link.href = getOpenSharedHref(
    navigator.userAgent,
    currentUrl,
    config.appPackage || 'com.m5ham3ds.raven23',
  );
  link.rel = 'nofollow noopener';
  link.setAttribute('aria-label', 'Open this shared RAVEN23 title in the app');
  return link;
}

function setShareContent(nodes) {
  shareView.replaceChildren(...nodes);
  shareView.hidden = false;
  shareView.setAttribute('aria-busy', 'false');
  landing.hidden = true;
  notFound.hidden = true;
}

function renderMessage({ eyebrow = 'RAVEN23 LINK', title, description, chips = [] }) {
  setPageMetadata(title, description);
  const section = make('section', 'message-panel');
  section.append(make('p', 'eyebrow', eyebrow), make('h1', '', title), make('p', '', description));
  if (chips.length) {
    const row = make('div', 'meta-row');
    for (const chip of chips) row.append(make('span', 'meta-chip', chip));
    section.append(row);
  }
  const actions = make('div', 'share-actions');
  actions.append(openAppLink(), makeHomeLink());
  section.append(actions);
  setShareContent([section]);
}

function makeHomeLink() {
  const link = make('a', 'button button-secondary', 'RAVEN23 home');
  link.href = '/';
  return link;
}

function formatDate(value) {
  if (!value || typeof value !== 'string') return '';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}

function mediaTitle(media, type) {
  if (!media || typeof media !== 'object') return type === 'movie' ? 'Movie' : 'Series';
  return media.title || media.name || media.original_title || media.original_name || (type === 'movie' ? 'Movie' : 'Series');
}

function renderMediaPage({ media, episode = null, season = null, kind, route }) {
  const mainMediaTitle = mediaTitle(media, kind);
  const selectedTitle = episode?.name || season?.name || mainMediaTitle;
  const summary = episode?.overview || season?.overview || media?.overview || 'No description is available for this title.';
  const posterPath = episode?.still_path || season?.poster_path || media?.poster_path;
  const artwork = tmdbImage(posterPath);
  const backdrop = tmdbImage(media?.backdrop_path, 'w1280');
  const primaryImage = artwork || backdrop;
  const wideArtwork = Boolean(episode?.still_path || (!posterPath && media?.backdrop_path));
  const pageTitle = episode
    ? `${mainMediaTitle} · ${selectedTitle}`
    : season
      ? `${mainMediaTitle} · ${selectedTitle}`
      : selectedTitle;
  const section = make('section', 'share-layout');
  section.setAttribute('aria-labelledby', 'shared-title');
  const art = make('div', `share-art${wideArtwork ? ' share-art-wide' : ''}`);
  if (primaryImage) {
    const img = make('img');
    img.src = primaryImage;
    img.alt = `${selectedTitle} artwork`;
    img.loading = 'eager';
    img.decoding = 'async';
    img.fetchPriority = 'high';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      const fallback = make('div', 'no-image', 'R23');
      fallback.setAttribute('role', 'img');
      fallback.setAttribute('aria-label', `${selectedTitle} artwork unavailable`);
      art.replaceChildren(fallback);
    }, { once: true });
    art.append(img);
  } else {
    art.append(make('div', 'no-image', 'R23'));
  }

  const copy = make('div', 'share-copy');
  copy.append(make('p', 'eyebrow', episode ? 'SHARED EPISODE' : season ? 'SHARED SEASON' : kind === 'movie' ? 'SHARED MOVIE' : 'SHARED SERIES'));
  const titleHeading = make('h1', '', pageTitle);
  titleHeading.id = 'shared-title';
  copy.append(titleHeading);
  if (episode) copy.append(make('p', 'subtitle', `Season ${episode.season_number ?? route.season} · Episode ${episode.episode_number ?? route.episode}`));
  else if (season) copy.append(make('p', 'subtitle', `Season ${season.season_number ?? route.season}`));
  const rating = episode?.vote_average ?? media?.vote_average;
  const date = episode?.air_date || season?.air_date || media?.release_date || media?.first_air_date;
  const chips = [];
  if (date) chips.push(formatDate(date));
  if (typeof rating === 'number' && rating > 0) chips.push(`★ ${rating.toFixed(1)} / 10`);
  if (media?.runtime) chips.push(`${media.runtime} min`);
  if (Array.isArray(media?.genres)) chips.push(...media.genres.slice(0, 3).map((item) => item.name).filter(Boolean));
  if (chips.length) {
    const row = make('div', 'meta-row');
    for (const item of chips) row.append(make('span', 'meta-chip', item));
    copy.append(row);
  }
  copy.append(make('p', 'overview-label', 'OVERVIEW'));
  copy.append(make('p', 'overview', summary));
  const actions = make('div', 'share-actions');
  actions.append(openAppLink(), makeHomeLink());
  copy.append(actions);
  section.append(art, copy);
  const attribution = make('p', 'attribution', 'This product uses the TMDB API but is not endorsed or certified by TMDB.');
  setPageMetadata(pageTitle, summary, primaryImage);
  setShareContent([section, attribution]);
}

function renderList(data, route) {
  const list = data?.list;
  const items = Array.isArray(data?.items) ? data.items : [];
  if (!list || typeof list.name !== 'string') throw new Error('invalid_list_response');
  const section = make('section', 'share-copy');
  section.append(make('p', 'eyebrow', 'PUBLIC RAVEN23 COLLECTION'));
  section.append(make('h1', '', list.name));
  const description = list.description || 'A public collection shared from RAVEN23.';
  section.append(make('p', 'subtitle', list.owner_name ? `Shared by ${list.owner_name}` : `${items.length} titles`));
  section.append(make('p', 'overview', description));
  const chips = make('div', 'meta-row');
  chips.append(make('span', 'meta-chip', `${items.length} titles`), make('span', 'meta-chip', 'Public · Read only'));
  section.append(chips);
  const actions = make('div', 'share-actions');
  actions.append(openAppLink(), makeHomeLink());
  section.append(actions);

  const heading = make('h2', 'list-heading', 'Titles in this collection');
  const grid = make('div', 'list-grid');
  for (const item of items) {
    const itemPath = item.media_type === 'tv' ? `/t/${item.media_id}` : `/m/${item.media_id}`;
    const card = make('a', 'list-card');
    card.href = itemPath;
    const poster = tmdbImage(item.poster_path, 'w342');
    if (poster) {
      const img = make('img');
      img.src = poster;
      img.alt = item.title || 'Title artwork';
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      card.append(img);
    } else {
      card.append(make('div', 'no-image', 'R23'));
    }
    const copy = make('span', 'list-card-copy');
    copy.append(make('span', 'list-card-title', item.title || 'Untitled'));
    const metadata = [];
    metadata.push(item.media_type === 'tv' ? 'Series' : 'Movie');
    if (item.release_date) metadata.push(String(item.release_date).slice(0, 4));
    if (typeof item.vote_average === 'number' && item.vote_average > 0) metadata.push(`★ ${item.vote_average.toFixed(1)}`);
    copy.append(make('span', 'list-card-meta', metadata.join(' · ')));
    card.append(copy);
    grid.append(card);
  }
  const descriptionText = `Public RAVEN23 collection “${list.name}” containing ${items.length} titles.`;
  setPageMetadata(list.name, descriptionText, tmdbImage(items[0]?.backdrop_path || items[0]?.poster_path, 'w780'));
  setShareContent([section, heading, grid]);
}

async function getJson(path) {
  if (!apiBase) throw new Error('api_not_configured');
  const response = await fetch(`${apiBase}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'error',
  });
  if (!response.ok) {
    const error = new Error(`api_http_${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

function renderFailure(error) {
  const status = Number(error?.status || 0);
  const notFoundResult = status === 404;
  renderMessage({
    eyebrow: notFoundResult ? 'NOT FOUND' : 'TEMPORARILY UNAVAILABLE',
    title: notFoundResult ? 'This shared item is unavailable.' : 'We could not load this RAVEN23 link.',
    description: notFoundResult
      ? 'The item may have been removed, or the playlist may have been made private.'
      : 'The link is still valid, but its details could not be reached. Open it in RAVEN23 or try again later.',
  });
}

async function openRoute(route) {
  if (route.type === 'home') return;
  if (route.type === 'not-found') {
    landing.hidden = true;
    notFound.hidden = false;
    shareView.hidden = true;
    document.title = 'Link not found · RAVEN23';
    return;
  }
  shareView.hidden = false;
  landing.hidden = true;

  try {
    if (route.type === 'auth-action') {
      renderMessage({
        eyebrow: 'SECURE ACCOUNT ACTION',
        title: 'Continue in RAVEN23.',
        description: 'Password reset and email verification links are completed inside the RAVEN23 app. Use the button below to return to the app. This page does not read or store your action token.',
      });
      return;
    }
    if (route.type === 'coupon') {
      renderMessage({
        eyebrow: 'RAVEN23 PLUS CODE',
        title: 'A code to redeem in RAVEN23.',
        description: `Code: ${route.code}. Open the app to validate and redeem it. This page does not reveal private account or coupon-use information.`,
        chips: [route.code],
      });
      return;
    }
    if (route.type === 'channel') {
      renderMessage({
        eyebrow: 'LIVE TV CHANNEL',
        title: route.name || 'Shared live TV channel',
        description: `Channel reference: ${route.id}. Channel availability and playback details are checked inside RAVEN23. The website never exposes or proxies stream URLs.`,
        chips: ['Live TV', `Channel ID: ${route.id}`],
      });
      return;
    }
    if (route.type === 'list') {
      const data = await getJson(`/shared-lists/${encodeURIComponent(route.code)}`);
      renderList(data, route);
      return;
    }
    if (route.type === 'movie') {
      const data = await getJson(`/public/media/movie/${route.id}?language=en-US`);
      if (!data?.media) throw new Error('invalid_media_response');
      renderMediaPage({ media: data.media, kind: 'movie', route });
      return;
    }
    if (route.type === 'tv' || route.type === 'season' || route.type === 'episode') {
      const params = new URLSearchParams({ language: 'en-US' });
      if (route.season !== undefined) params.set('season', String(route.season));
      if (route.episode !== undefined) params.set('episode', String(route.episode));
      const data = await getJson(`/public/media/tv/${route.id}?${params}`);
      if (!data?.media) throw new Error('invalid_media_response');
      renderMediaPage({ media: data.media, season: data.season || null, episode: data.episode || null, kind: 'tv', route });
    }
  } catch (error) {
    renderFailure(error);
  }
}

const route = parseRoute(window.location.pathname, window.location.search);
openRoute(route);
