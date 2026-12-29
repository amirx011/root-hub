import { useCallback, useMemo, useState } from 'react';
import { latestByProduct, releaseKey } from '../lib/releases.js';

const STORAGE_KEY = 'root-hub:release-notifications:v1';
const SEEN_LIMIT = 200;

function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { seen: [], lastSeenAt: null, exists: false };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { seen: [], lastSeenAt: null, exists: false };
    }
    return {
      seen: Array.isArray(parsed.seen) ? parsed.seen.filter((key) => typeof key === 'string') : [],
      lastSeenAt: typeof parsed.lastSeenAt === 'string' ? parsed.lastSeenAt : null,
      exists: true,
    };
  } catch {
    return { seen: [], lastSeenAt: null, exists: false };
  }
}

function writeState(state) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ seen: state.seen, lastSeenAt: state.lastSeenAt }),
    );
  } catch {
    /* Storage can be unavailable in private mode — unread state still works for this visit. */
  }
}

/**
 * Tracks which releases the visitor has already been notified about.
 *
 * On a first visit every app's latest release counts as new. After that, a
 * release is unread only when it is absent from `seen` and was published after
 * the last time the visitor opened or dismissed notifications. This keeps the
 * older history pulled by the feed from flooding the badge and toast.
 */
export function useReleaseNotifications(releases = []) {
  const [state, setState] = useState(readState);

  const latest = useMemo(() => latestByProduct(releases), [releases]);

  const unread = useMemo(() => {
    if (!releases.length) return [];
    const seen = new Set(state.seen);
    const latestKeys = new Set([...latest.values()].map(releaseKey));
    const lastSeenTime = state.lastSeenAt ? new Date(state.lastSeenAt).getTime() : null;

    if (!state.exists) {
      return releases.filter((release) => latestKeys.has(releaseKey(release)));
    }

    return releases.filter((release) => {
      const key = releaseKey(release);
      if (seen.has(key)) return false;
      // The latest release of an app is always worth surfacing if it has not
      // been acknowledged yet, even when GitHub returned it after the last
      // acknowledgement (for example, a delayed refresh on a slow connection).
      if (latestKeys.has(key)) return true;
      if (lastSeenTime === null) return false;
      const publishedAt = release.publishedAt ? new Date(release.publishedAt).getTime() : 0;
      return publishedAt > lastSeenTime;
    });
  }, [releases, state, latest]);

  const acknowledge = useCallback(() => {
    setState((previous) => {
      const seen = new Set(previous.seen);
      releases.forEach((release) => seen.add(releaseKey(release)));
      const next = {
        seen: [...seen].slice(-SEEN_LIMIT),
        lastSeenAt: new Date().toISOString(),
        exists: true,
      };
      writeState(next);
      return next;
    });
  }, [releases]);

  return { unread, unreadCount: unread.length, acknowledge };
}
