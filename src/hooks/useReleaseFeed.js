import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import bundled from '../data/releases.json';
import { OWNER, PRODUCTS } from '../data/products.js';
import { flattenReleases, normalizeApiRelease } from '../lib/releases.js';

const CACHE_KEY = 'root-store:release-feed:v1';
const CACHE_TTL = 5 * 60 * 1000;
const TRACKED_PRODUCTS = PRODUCTS.filter((product) => product.releaseLimit > 0);

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.checkedAt || !parsed?.feed?.products) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(feed, checkedAt) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ checkedAt, feed }));
  } catch {
    /* Storage can be unavailable in private mode — the live state still works. */
  }
}

async function fetchProductReleases(product, signal) {
  const response = await fetch(
    `https://api.github.com/repos/${OWNER}/${product.repo}/releases?per_page=30`,
    {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal,
    },
  );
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
  return { latestTag: releases[0].tag, releases };
}

/**
 * The bundled JSON is the offline source of truth. On top of it, the hook asks
 * GitHub for the newest releases so a fresh tag shows up even before the next
 * scheduled sync commits it to the repository.
 */
export function useReleaseFeed() {
  const cached = useMemo(() => readCache(), []);
  const [feed, setFeed] = useState(() => cached?.feed ?? bundled);
  const [status, setStatus] = useState(() => (cached ? 'cached' : 'checking'));
  const [lastChecked, setLastChecked] = useState(() => cached?.checkedAt ?? null);
  const [isChecking, setIsChecking] = useState(false);
  const inFlight = useRef(false);
  const abortRef = useRef(null);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setIsChecking(true);
    setStatus('checking');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const results = await Promise.allSettled(
        TRACKED_PRODUCTS.map((product) => fetchProductReleases(product, controller.signal)),
      );
      const fulfilled = results.filter((result) => result.status === 'fulfilled');
      if (!fulfilled.length) throw new Error('GitHub is unreachable');

      const freshProducts = {};
      TRACKED_PRODUCTS.forEach((product, index) => {
        const result = results[index];
        if (result.status === 'fulfilled') freshProducts[product.id] = result.value;
      });

      const checkedAt = new Date().toISOString();
      setFeed((previous) => {
        const next = {
          ...previous,
          source: 'github-releases-api',
          products: { ...previous.products, ...freshProducts },
        };
        writeCache(next, checkedAt);
        return next;
      });
      setLastChecked(checkedAt);
      setStatus('live');
    } catch {
      setStatus('offline');
    } finally {
      inFlight.current = false;
      setIsChecking(false);
      abortRef.current = null;
    }
  }, []);

  useEffect(() => {
    const cache = readCache();
    const isFresh = cache && Date.now() - new Date(cache.checkedAt).getTime() < CACHE_TTL;
    if (isFresh) {
      setFeed(cache.feed);
      setStatus('cached');
      setLastChecked(cache.checkedAt);
      return undefined;
    }
    refresh();
    return () => abortRef.current?.abort();
  }, [refresh]);

  const releases = useMemo(() => flattenReleases(feed), [feed]);

  return { feed, releases, status, lastChecked, isChecking, refresh };
}
