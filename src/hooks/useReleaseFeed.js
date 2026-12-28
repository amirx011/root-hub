import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import bundled from '../data/releases.json';
import { OWNER, PRODUCTS } from '../data/products.js';
import { flattenReleases, normalizeApiRelease } from '../lib/releases.js';

/**
 * GitHub is the source of truth. The bundled JSON is the offline fallback that
 * CI refreshes regularly, while every page load revalidates against the GitHub
 * Releases API using conditional requests (ETag), and re-checks periodically
 * while the page stays open. A 304 response costs no API rate-limit budget.
 */
const STORAGE_KEY = 'root-store:github:releases:v3';
const TRACKED_PRODUCTS = PRODUCTS.filter((product) => product.releaseLimit > 0);
const POLL_INTERVAL_MS = 2 * 60 * 1000;
const MIN_RECHECK_MS = 30 * 1000;
const FAILURE_BACKOFF_MS = 5 * 60 * 1000;

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed;
  } catch {
    return {};
  }
}

function writeStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* Storage can be unavailable in private mode — live state still works. */
  }
}

function latestTime(entry) {
  const released = entry?.releases?.[0]?.publishedAt;
  return released ? new Date(released).getTime() : 0;
}

function initialFeed() {
  const store = readStore();
  const products = {};
  for (const product of TRACKED_PRODUCTS) {
    const fromBundle = bundled.products?.[product.id] ?? { latestTag: null, releases: [] };
    const cached = store[product.id];
    const cachedEntry =
      cached?.releases?.length > 0
        ? {
            etag: cached.etag ?? null,
            latestTag: cached.latestTag ?? cached.releases[0].tag,
            releases: cached.releases,
          }
        : null;
    products[product.id] =
      cachedEntry && latestTime(cachedEntry) >= latestTime(fromBundle) ? cachedEntry : fromBundle;
  }

  return {
    syncedAt: bundled.syncedAt ?? null,
    source: 'bundled',
    products,
  };
}

async function fetchProductReleases(product, cached, signal) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (cached?.etag) headers['If-None-Match'] = cached.etag;

  const response = await fetch(
    `https://api.github.com/repos/${OWNER}/${product.repo}/releases?per_page=30`,
    { headers, cache: 'no-store', signal },
  );

  if (response.status === 304) {
    if (!cached?.releases?.length) throw new Error(`${product.repo}: 304 without cached data`);
    return {
      etag: cached.etag,
      latestTag: cached.latestTag ?? cached.releases[0].tag,
      releases: cached.releases,
    };
  }

  if (!response.ok) throw new Error(`${product.repo}: ${response.status}`);
  const raw = await response.json();
  if (!Array.isArray(raw)) throw new Error(`${product.repo}: unexpected response`);

  const releases = raw
    .filter((release) => !release.draft && release.tag_name && release.published_at)
    .map((release) => normalizeApiRelease(product, release))
    .filter(Boolean)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, product.releaseLimit);

  if (!releases.length) throw new Error(`${product.repo}: no releases`);

  return {
    etag: response.headers.get('ETag') || cached?.etag || null,
    latestTag: releases[0].tag,
    releases,
  };
}

export function useReleaseFeed() {
  const [feed, setFeed] = useState(initialFeed);
  const [status, setStatus] = useState('checking');
  const [lastChecked, setLastChecked] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const inFlight = useRef(false);
  const abortRef = useRef(null);
  const lastRunRef = useRef(0);
  const lastFailureRef = useRef(0);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    lastRunRef.current = Date.now();
    setIsChecking(true);
    setStatus('checking');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const store = readStore();
      const results = await Promise.allSettled(
        TRACKED_PRODUCTS.map((product) =>
          // On a first visit there is no localStorage entry yet; fall back to
          // the ETag shipped with the bundled feed so the very first check is
          // conditional (a 304 doesn't consume GitHub's rate limit).
          fetchProductReleases(
            product,
            store[product.id] ?? bundled.products?.[product.id],
            controller.signal,
          ),
        ),
      );
      if (controller.signal.aborted) return;

      const fulfilled = results.filter((result) => result.status === 'fulfilled');
      if (!fulfilled.length) throw new Error('GitHub is unreachable');

      const checkedAt = new Date().toISOString();
      const freshProducts = {};
      const nextStore = { ...store };

      TRACKED_PRODUCTS.forEach((product, index) => {
        const result = results[index];
        if (result.status !== 'fulfilled') return;
        const { etag, latestTag, releases } = result.value;
        freshProducts[product.id] = { latestTag, releases };
        nextStore[product.id] = { etag, latestTag, releases, checkedAt };
      });

      writeStore(nextStore);
      setFeed((previous) => ({
        ...previous,
        source: 'github-releases-api',
        checkedAt,
        products: { ...previous.products, ...freshProducts },
      }));
      setLastChecked(checkedAt);
      setStatus('live');
      lastFailureRef.current = 0;
    } catch {
      if (!controller.signal.aborted) {
        setStatus('offline');
        lastFailureRef.current = Date.now();
      }
    } finally {
      inFlight.current = false;
      setIsChecking(false);
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, []);

  useEffect(() => {
    refresh();

    const revalidate = (force = false) => {
      if (document.visibilityState === 'hidden' || inFlight.current) return;
      const now = Date.now();
      if (now - lastRunRef.current < MIN_RECHECK_MS) return;
      if (!force && lastFailureRef.current && now - lastFailureRef.current < FAILURE_BACKOFF_MS) {
        return;
      }
      refresh();
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') revalidate();
    };
    const onOnline = () => revalidate(true);

    const timer = window.setInterval(() => revalidate(), POLL_INTERVAL_MS);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    window.addEventListener('focus', onVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('focus', onVisibility);
      abortRef.current?.abort();
    };
  }, [refresh]);

  const releases = useMemo(() => flattenReleases(feed), [feed]);

  return { feed, releases, status, lastChecked, isChecking, refresh };
}
