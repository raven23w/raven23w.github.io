import { parseRoute } from './routes.js';
import { getOpenAppHref, getOpenSharedHref } from './app-links.js';
import { applyLocale, loadLocale, saveLocale, t } from './i18n.js?v=20261225-search-rtl-fix2';

const config = window.RAVEN23_CONFIG || {};
const apiBase = String(config.apiBaseUrl || '').replace(/\/+$/, '');
const siteUrl = String(config.siteUrl || window.location.origin).replace(/\/+$/, '');
const main = document.getElementById('main');
const landing = document.getElementById('landing');
const shareView = document.getElementById('share-view');
const notFound = document.getElementById('not-found');
const currentUrl = `${window.location.origin}${window.location.pathname}${window.location.search}`;

document.getElementById('year').textContent = String(new Date().getFullYear());

let currentLocale = loadLocale();
applyLocale(currentLocale);
const tmdbLocale = () => currentLocale === 'ar' ? 'ar-SA' : 'en-US';

const languageToggle = document.getElementById('site-language-toggle');
languageToggle?.addEventListener('click', async () => {
  const previousScrollY = window.scrollY;
  currentLocale = saveLocale(currentLocale === 'ar' ? 'en' : 'ar');
  applyLocale(currentLocale);
  hideSearchSuggestions();

  const activeRoute = parseRoute(window.location.pathname, window.location.search);
  if (activeRoute.type !== 'home' && activeRoute.type !== 'not-found') {
    await openRoute(activeRoute);
  }

  const query = searchInput?.value.trim() || '';
  if (query.length >= 2) scheduleSearch(query, { immediate: true });
  preserveViewportPosition(previousScrollY);
});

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
    menuToggle.setAttribute('aria-label', menuOpen ? t('menu_close') : t('menu_open'));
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


// Bilingual live search. The browser calls only the Laravel public proxy;
// the TMDB key and typo-correction vocabulary remain server-side.
const searchForm = document.getElementById('site-search-form');
const searchInput = document.getElementById('site-search-input');
const searchSubmit = document.getElementById('site-search-submit');
const searchSuggestions = document.getElementById('search-suggestions');
const searchStatus = document.getElementById('search-status');
let searchDebounce = null;
let searchController = null;
let lastSearchResults = [];

function setSearchExpanded(expanded) {
  searchInput?.setAttribute('aria-expanded', String(Boolean(expanded)));
}

function hideSearchSuggestions() {
  if (searchSuggestions) {
    searchSuggestions.hidden = true;
    searchSuggestions.replaceChildren();
  }
  if (searchStatus) searchStatus.hidden = true;
  setSearchExpanded(false);
  lastSearchResults = [];
}


function setSearchStatus(message) {
  if (!searchStatus) return;
  searchStatus.textContent = message || '';
  searchStatus.hidden = !message;
}

const SEARCH_DEBOUNCE_MS = 650;
const SEARCH_MIN_INTERVAL_MS = 1300;
const SEARCH_CACHE_TTL_MS = 120000;
let lastSearchStartedAt = 0;
let searchCompositionActive = false;
const searchResponseCache = new Map();

async function preserveViewportPosition(previousScrollY) {
  const root = document.documentElement;
  const oldScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';

  if (document.fonts?.ready) await document.fonts.ready.catch(() => {});
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  const maxScrollY = Math.max(0, root.scrollHeight - window.innerHeight);
  window.scrollTo(0, Math.min(previousScrollY, maxScrollY));
  root.style.scrollBehavior = oldScrollBehavior;
}

function scheduleSearch(rawQuery, { immediate = false } = {}) {
  if (searchDebounce) window.clearTimeout(searchDebounce);

  const query = String(rawQuery || '').trim().replace(/\s+/gu, ' ');
  if (query.length < 2) return;

  const waitForPause = immediate ? 0 : SEARCH_DEBOUNCE_MS;
  searchDebounce = window.setTimeout(() => {
    const elapsed = Date.now() - lastSearchStartedAt;
    const waitForMinimumGap = Math.max(0, SEARCH_MIN_INTERVAL_MS - elapsed);
    searchDebounce = window.setTimeout(() => {
      searchDebounce = null;
      performSearch(query);
    }, waitForMinimumGap);
  }, waitForPause);
}

function searchImage(path) {
  if (typeof path !== 'string' || !path.startsWith('/')) return '';
  return tmdbImage(path, 'w92');
}

function renderSearchResults(payload) {
  if (!searchSuggestions) return;
  searchSuggestions.replaceChildren();
  const query = String(payload.query || '');
  const corrected = typeof payload.corrected_query === 'string' &&
    payload.corrected_query.trim().toLocaleLowerCase() !== query.trim().toLocaleLowerCase()
    ? payload.corrected_query.trim()
    : '';

  if (corrected) {
    const correction = make('button', 'search-correction');
    correction.type = 'button';
    correction.append(
      make('span', '', t('search_did_you_mean') + ':'),
      make('strong', '', corrected),
    );
    correction.addEventListener('click', () => {
      if (searchInput) searchInput.value = corrected;
      performSearch(corrected);
    });
    searchSuggestions.append(correction);
  }

  const results = Array.isArray(payload.results) ? payload.results : [];
  lastSearchResults = results;

  if (results.length === 0) {
    searchSuggestions.append(make('div', 'search-feedback', t('search_empty')));
  } else {
    for (const item of results) {
      if (!item || !Number.isInteger(Number(item.id)) ||
          !['movie', 'tv'].includes(item.media_type)) continue;

      const link = make('a', 'search-suggestion');
      link.href = item.media_type === 'tv' ? '/t/' + item.id : '/m/' + item.id;
      link.setAttribute('role', 'option');
      link.setAttribute('aria-selected', 'false');
      link.dataset.matchedTerms = Array.isArray(item.matched_terms)
        ? item.matched_terms.join(' ')
        : '';

      const poster = make('span', 'search-suggestion-poster');
      const imageUrl = searchImage(item.poster_path);
      if (imageUrl) {
        const image = make('img');
        image.src = imageUrl;
        image.alt = '';
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        image.addEventListener('error', () => { poster.textContent = 'R23'; }, { once: true });
        poster.append(image);
      } else {
        poster.textContent = 'R23';
      }

      const title = item.title || item.name || item.original_title || item.original_name || 'RAVEN23';
      const copy = make('span', 'search-suggestion-copy');
      copy.append(make('span', 'search-suggestion-title', title));
      const date = item.release_date || item.first_air_date || '';
      const year = /^\d{4}/.test(date) ? date.slice(0, 4) : '';
      const kind = item.media_type === 'tv' ? t('search_series') : t('search_movie');
      copy.append(make('span', 'search-suggestion-meta', [kind, year].filter(Boolean).join(' · ')));
      link.append(poster, copy, make('span', 'search-suggestion-kind', kind));
      searchSuggestions.append(link);
    }
    if (!searchSuggestions.querySelector('.search-suggestion')) {
      searchSuggestions.append(make('div', 'search-feedback', t('search_empty')));
    }
  }

  searchSuggestions.hidden = false;
  if (searchStatus) searchStatus.hidden = true;
  setSearchExpanded(true);
}

async function performSearch(rawQuery) {
  const query = String(rawQuery || '').trim().replace(/\s+/gu, ' ');
  if (query.length < 2 || !apiBase) {
    hideSearchSuggestions();
    if (!apiBase && query.length >= 2) setSearchStatus(t('search_error'));
    return;
  }

  const cacheKey = tmdbLocale() + '\u0000' + query.toLocaleLowerCase();
  const cached = searchResponseCache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt < SEARCH_CACHE_TTL_MS) {
    renderSearchResults(cached.payload);
    return;
  }

  if (searchController) searchController.abort();
  searchController = new AbortController();
  const controller = searchController;
  lastSearchStartedAt = Date.now();

  if (searchSuggestions) {
    searchSuggestions.replaceChildren(make('div', 'search-feedback', t('search_loading')));
    searchSuggestions.hidden = false;
  }
  setSearchExpanded(true);
  if (searchStatus) searchStatus.hidden = true;
  if (searchSubmit) searchSubmit.disabled = true;

  const params = new URLSearchParams({ query, language: tmdbLocale(), page: '1' });
  try {
    const response = await fetch(apiBase + '/public/media/search?' + params.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const error = new Error('search_http_' + response.status);
      error.status = response.status;
      error.code = payload?.code || null;
      error.retryAfter = Number(response.headers.get('Retry-After')) || 0;
      throw error;
    }
    if (!payload || payload.success !== true || !Array.isArray(payload.results)) {
      throw new Error('invalid_search_response');
    }
    if (controller.signal.aborted ||
        searchInput?.value.trim().replace(/\s+/gu, ' ') !== query) return;

    searchResponseCache.set(cacheKey, { savedAt: Date.now(), payload });
    if (searchResponseCache.size > 30) {
      const oldestKey = searchResponseCache.keys().next().value;
      if (oldestKey !== undefined) searchResponseCache.delete(oldestKey);
    }
    renderSearchResults(payload);
  } catch (error) {
    if (error?.name === 'AbortError' || controller.signal.aborted) return;

    let message = t('search_network_error');
    if (error?.status === 429) {
      const retryAfter = Math.max(1, Math.min(60, error.retryAfter || 10));
      message = t('search_rate_limited').replace('{seconds}', String(retryAfter));
    } else if (error?.status >= 500 || error?.code === 'metadata_not_configured') {
      message = t('search_service_unavailable');
    } else if (error?.status) {
      message = t('search_error');
    }

    if (searchSuggestions) {
      searchSuggestions.replaceChildren(make('div', 'search-feedback', message));
      searchSuggestions.hidden = false;
      setSearchExpanded(true);
    }
  } finally {
    if (searchController === controller && searchSubmit) searchSubmit.disabled = false;
  }
}
if (searchForm && searchInput) {
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    scheduleSearch(searchInput.value, { immediate: true });
  });
  searchInput.addEventListener('compositionstart', () => {
    searchCompositionActive = true;
    if (searchDebounce) window.clearTimeout(searchDebounce);
  });
  searchInput.addEventListener('compositionend', () => {
    searchCompositionActive = false;
    scheduleSearch(searchInput.value);
  });
  searchInput.addEventListener('input', (event) => {
    const query = searchInput.value.trim();
    if (query.length < 2) {
      if (searchDebounce) window.clearTimeout(searchDebounce);
      if (searchController) searchController.abort();
      hideSearchSuggestions();
      return;
    }
    if (searchCompositionActive || event.isComposing) return;
    scheduleSearch(query);
  });
  searchInput.addEventListener('focus', () => {
    if (lastSearchResults.length && searchSuggestions) {
      searchSuggestions.hidden = false;
      setSearchExpanded(true);
    }
  });
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideSearchSuggestions();
    if (event.key === 'ArrowDown') {
      const first = searchSuggestions?.querySelector('.search-suggestion, .search-correction');
      if (first) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  searchSuggestions?.addEventListener('keydown', (event) => {
    const options = [...searchSuggestions.querySelectorAll('.search-suggestion, .search-correction')];
    const current = options.indexOf(document.activeElement);
    if (event.key === 'Escape') {
      hideSearchSuggestions();
      searchInput.focus();
    } else if (event.key === 'ArrowDown' && current >= 0 && current < options.length - 1) {
      event.preventDefault();
      options[current + 1].focus();
    } else if (event.key === 'ArrowUp' && current > 0) {
      event.preventDefault();
      options[current - 1].focus();
    } else if (event.key === 'ArrowUp' && current === 0) {
      event.preventDefault();
      searchInput.focus();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('#site-search-region')) hideSearchSuggestions();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !searchSuggestions?.hidden) hideSearchSuggestions();
  });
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
  const link = make('a', 'button button-primary', t('open_in_app'));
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
  const link = make('a', 'button button-secondary', t('home_button'));
  link.href = '/';
  return link;
}

function formatDate(value) {
  if (!value || typeof value !== 'string') return '';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(currentLocale === 'ar' ? 'ar' : 'en', { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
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
  copy.append(make('p', 'eyebrow', episode ? t('shared_episode') : season ? t('shared_season') : kind === 'movie' ? t('shared_movie') : t('shared_series')));
  const titleHeading = make('h1', '', pageTitle);
  titleHeading.id = 'shared-title';
  copy.append(titleHeading);
  if (episode) copy.append(make('p', 'subtitle', t('season') + ' ' + (episode.season_number ?? route.season) + ' · ' + t('episode') + ' ' + (episode.episode_number ?? route.episode)));
  else if (season) copy.append(make('p', 'subtitle', t('season') + ' ' + (season.season_number ?? route.season)));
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
  copy.append(make('p', 'overview-label', t('overview')));
  copy.append(make('p', 'overview', summary));
  const actions = make('div', 'share-actions');
  actions.append(openAppLink(), makeHomeLink());
  copy.append(actions);
  section.append(art, copy);
  const attribution = make('p', 'attribution', t('disclaimer'));
  setPageMetadata(pageTitle, summary, primaryImage);
  setShareContent([section, attribution]);
}

function renderList(data, route) {
  const list = data?.list;
  const items = Array.isArray(data?.items) ? data.items : [];
  if (!list || typeof list.name !== 'string') throw new Error('invalid_list_response');
  const section = make('section', 'share-copy');
  section.append(make('p', 'eyebrow', t('public_collection')));
  section.append(make('h1', '', list.name));
  const description = list.description || t('collection_default');
  section.append(make('p', 'subtitle', list.owner_name ? t('shared_by') + ' ' + list.owner_name : items.length + ' ' + t('titles')));
  section.append(make('p', 'overview', description));
  const chips = make('div', 'meta-row');
  chips.append(make('span', 'meta-chip', items.length + ' ' + t('titles')), make('span', 'meta-chip', t('public_read_only')));
  section.append(chips);
  const actions = make('div', 'share-actions');
  actions.append(openAppLink(), makeHomeLink());
  section.append(actions);

  const heading = make('h2', 'list-heading', t('titles_in_collection'));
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
    metadata.push(item.media_type === 'tv' ? t('series_type') : t('movie'));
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
    eyebrow: notFoundResult ? t('not_found') : t('temporarily_unavailable'),
    title: notFoundResult ? t('unavailable_title') : t('load_failed_title'),
    description: notFoundResult
      ? t('unavailable_copy')
      : t('load_failed_copy'),
  });
}

async function openRoute(route) {
  if (route.type === 'home') return;
  if (route.type === 'not-found') {
    landing.hidden = true;
    notFound.hidden = false;
    shareView.hidden = true;
    document.title = t('link_not_found_title') + ' · RAVEN23';
    return;
  }
  shareView.hidden = false;
  landing.hidden = true;

  try {
    if (route.type === 'auth-action') {
      renderMessage({
        eyebrow: t('account_action'),
        title: t('continue_in_app'),
        description: t('account_action_copy'),
      });
      return;
    }
    if (route.type === 'coupon') {
      renderMessage({
        eyebrow: t('plus_code'),
        title: t('redeem_code_title'),
        description: t('code_label') + ': ' + route.code + '. ' + t('redeem_code_copy'),
        chips: [route.code],
      });
      return;
    }
    if (route.type === 'channel') {
      renderMessage({
        eyebrow: t('shared_channel'),
        title: route.name || t('shared_live_title'),
        description: t('channel_reference') + ': ' + route.id + '. ' + t('channel_copy'),
        chips: [t('live_tv'), t('channel_id') + ': ' + route.id],
      });
      return;
    }
    if (route.type === 'list') {
      const data = await getJson(`/shared-lists/${encodeURIComponent(route.code)}`);
      renderList(data, route);
      return;
    }
    if (route.type === 'movie') {
      const data = await getJson(`/public/media/movie/${route.id}?language=${tmdbLocale()}`);
      if (!data?.media) throw new Error('invalid_media_response');
      renderMediaPage({ media: data.media, kind: 'movie', route });
      return;
    }
    if (route.type === 'tv' || route.type === 'season' || route.type === 'episode') {
      const params = new URLSearchParams({ language: tmdbLocale() });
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
