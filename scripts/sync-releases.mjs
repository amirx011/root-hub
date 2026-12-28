#!/usr/bin/env node
/**
 * Keeps everything Root Store takes from GitHub in sync:
 *
 *   1. src/data/releases.json — latest releases, notes and assets for every app
 *   2. public/images/*.webp + scripts/media-manifest.json — icons, banners and
 *      screenshots re-encoded from the app repositories
 *
 * Run by the Pages workflow on every push, once a day and on manual dispatch.
 * Media files are only rewritten when their source bytes change.
 *
 * Usage:
 *   node scripts/sync-releases.mjs
 *   GITHUB_TOKEN=$(gh auth token) node scripts/sync-releases.mjs
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { OWNER, PRODUCTS } from '../src/data/products.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILE = path.join(ROOT, 'src/data/releases.json');
const MANIFEST_FILE = path.join(ROOT, 'scripts/media-manifest.json');
const IMAGES_DIR = path.join(ROOT, 'public/images');
const TOKEN = process.env.GITHUB_TOKEN || '';
const API = 'https://api.github.com';
const RAW = 'https://raw.githubusercontent.com';

/** Icons, banners and backgrounds mirrored from each app repository. */
const MEDIA = [
  {
    out: 'icon-darky-android.webp',
    repo: 'Darky-Android',
    path: 'assets/icons/128x128.png',
    resize: { width: 128, height: 128, fit: 'contain' },
    quality: 88,
  },
  {
    out: 'darky-android-banner.webp',
    repo: 'Darky-Android',
    path: 'assets/banner.png',
    resize: { width: 1800, withoutEnlargement: true },
    quality: 82,
  },
  {
    out: 'icon-infinit.webp',
    repo: 'infinit',
    path: 'app/assets/branding/infinit-icon-128.png',
    resize: { width: 128, height: 128, fit: 'contain' },
    quality: 88,
  },
  {
    out: 'infinit-overview.webp',
    repo: 'infinit',
    path: 'docs/images/overview.png',
    resize: { width: 1600, withoutEnlargement: true },
    quality: 82,
  },
  {
    out: 'icon-darky.webp',
    repo: 'Darky',
    path: 'assets/icons/128x128.png',
    resize: { width: 128, height: 128, fit: 'contain' },
    quality: 88,
  },
  {
    out: 'darky-desktop.webp',
    repo: 'Darky',
    path: 'docs/screenshots/main.png',
    resize: { width: 980, withoutEnlargement: true },
    quality: 82,
  },
];

function sanitizeRelease(product, raw) {
  const tag = String(raw.tag_name || '').trim();
  if (!tag) return null;

  const assets = (Array.isArray(raw.assets) ? raw.assets : [])
    .filter((asset) => {
      const url = String(asset.browser_download_url || '');
      return url.startsWith(`https://github.com/${OWNER}/${product.repo}/releases/download/`);
    })
    .map((asset) => ({
      name: String(asset.name || ''),
      size: Number(asset.size) || 0,
      downloadUrl: asset.browser_download_url,
    }));

  return {
    id: String(raw.id ?? `${product.id}-${tag}`),
    tag,
    name: String(raw.name || `${product.name} ${tag}`).trim(),
    publishedAt: raw.published_at || raw.created_at || null,
    url: `https://github.com/${OWNER}/${product.repo}/releases/tag/${encodeURIComponent(tag)}`,
    isPrerelease: Boolean(raw.prerelease),
    body: String(raw.body || '').slice(0, 6000),
    assets,
  };
}

async function fetchReleases(product) {
  // Fetch extra rows: some repositories keep untagged draft-like releases in
  // the list, and those should not eat into the number of real releases.
  const url = `${API}/repos/${OWNER}/${product.repo}/releases?per_page=30`;
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'root-store-release-sync',
  };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;

  const response = await fetch(url, { headers });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`GitHub API ${response.status} ${detail.slice(0, 160)}`);
  }

  const raw = await response.json();
  const releases = raw
    .filter((release) => !release.draft && release.tag_name && release.published_at)
    .map((release) => sanitizeRelease(product, release))
    .filter(Boolean)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, product.releaseLimit);

  // GitHub's ETag depends on whether the request is authenticated, so grab
  // the public validator that a browser will see. Seeding it lets the first
  // page view make a conditional request (304s don't use rate-limit budget).
  let etag = null;
  try {
    const publicResponse = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'root-store-release-sync',
      },
    });
    if (publicResponse.ok) {
      // Store the bare validator: GitHub flips between strong and weak forms
      // depending on response compression, and either matches in
      // If-None-Match (weak comparison), so normalizing avoids feed churn.
      etag = publicResponse.headers.get('etag')?.replace(/^W\//, '') ?? null;
      await publicResponse.arrayBuffer();
    }
  } catch {
    /* Without a seeded ETag the browser still revalidates with localStorage. */
  }

  return {
    etag,
    latestTag: releases[0]?.tag ?? null,
    releases,
  };
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

async function exists(file) {
  try {
    await readFile(file);
    return true;
  } catch {
    return false;
  }
}

async function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

async function syncMedia(manifest) {
  await mkdir(IMAGES_DIR, { recursive: true });
  const previous = manifest.sources ?? {};
  const next = {};
  const failures = [];

  for (const spec of MEDIA) {
    const target = path.join(IMAGES_DIR, spec.out);
    try {
      const response = await fetch(`${RAW}/${OWNER}/${spec.repo}/HEAD/${spec.path}`, {
        headers: { 'User-Agent': 'root-store-media-sync' },
      });

      // A deleted source image should remove the mirror so the site falls back
      // to the app logo instead of showing stale artwork forever.
      if (response.status === 404 || response.status === 410) {
        if (await exists(target)) {
          await unlink(target);
          console.log(`  media ${spec.out.padEnd(28)} removed  (source deleted)`);
        } else {
          console.log(`  media ${spec.out.padEnd(28)} absent   (source deleted)`);
        }
        continue;
      }

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const source = Buffer.from(await response.arrayBuffer());
      const hash = await sha256(source);
      const record = previous[spec.out];

      if (record?.sha256 === hash) {
        next[spec.out] = { repo: spec.repo, path: spec.path, sha256: hash };
        if (await exists(target)) {
          console.log(`  media ${spec.out.padEnd(28)} unchanged`);
        } else {
          // Deleting a mirrored file in this repo is intentional: keep it
          // removed (and let the logo fallback show) until its source changes.
          console.log(`  media ${spec.out.padEnd(28)} removed locally — logo fallback active`);
        }
        continue;
      }

      const output = await sharp(source)
        .resize(spec.resize)
        .webp({ quality: spec.quality, effort: 4 })
        .toBuffer();
      await writeFile(target, output);
      next[spec.out] = { repo: spec.repo, path: spec.path, sha256: hash };
      console.log(
        `  media ${spec.out.padEnd(28)} updated  ${(output.length / 1024).toFixed(0)} KB`,
      );
    } catch (error) {
      failures.push(`${spec.out}: ${error.message}`);
      if (previous[spec.out]) next[spec.out] = previous[spec.out];
    }
  }

  const changed = JSON.stringify(previous) !== JSON.stringify(next);
  if (changed) {
    await writeFile(
      MANIFEST_FILE,
      `${JSON.stringify({ syncedAt: new Date().toISOString(), sources: next }, null, 2)}\n`,
      'utf8',
    );
    console.log('  wrote scripts/media-manifest.json');
  }

  return failures;
}

async function main() {
  const existing = await readJson(DATA_FILE, null);
  const manifest = await readJson(MANIFEST_FILE, { sources: {} });
  let failures = 0;
  const tracked = PRODUCTS.filter((product) => product.releaseLimit > 0);

  console.log('Syncing releases from GitHub:');
  const products = {};
  const errors = [];
  for (const product of tracked) {
    try {
      const fetched = await fetchReleases(product);
      // Keep the previous validator if the public ETag probe was rate-limited,
      // so a transient probe failure doesn't churn the committed feed.
      if (!fetched.etag && existing?.products?.[product.id]?.etag) {
        fetched.etag = existing.products[product.id].etag.replace(/^W\//, '');
      }
      products[product.id] = fetched;
      const count = fetched.releases.length;
      console.log(
        `  ${product.id.padEnd(14)} ${String(count).padStart(2)} releases · latest ${products[product.id].latestTag ?? '—'}`,
      );
    } catch (error) {
      const fallback = existing?.products?.[product.id];
      if (fallback) products[product.id] = fallback;
      errors.push(`${product.id}: ${error.message}`);
      console.warn(`  ${product.id.padEnd(14)} sync failed — keeping saved feed (${error.message})`);
      failures += 1;
    }
  }

  const unchanged = existing && JSON.stringify(existing.products) === JSON.stringify(products);
  if (unchanged) {
    console.log('Release feed is already up to date — nothing to write.');
  } else if (Object.keys(products).length) {
    const next = {
      syncedAt: new Date().toISOString(),
      source: 'github-releases-api',
      products,
    };
    await writeFile(DATA_FILE, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
    console.log('Wrote src/data/releases.json.');
  }

  console.log('Syncing app media from GitHub:');
  const mediaFailures = await syncMedia(manifest);
  failures += mediaFailures.length;

  if (!Object.keys(products).length) {
    console.error('Release sync failed for every app and no saved feed exists.');
    process.exitCode = 1;
  } else if (errors.length || mediaFailures.length) {
    console.warn(`Completed with ${errors.length + mediaFailures.length} warning(s):`);
    [...errors, ...mediaFailures].forEach((line) => console.warn(`  - ${line}`));
  }
}

main().catch((error) => {
  console.error(`GitHub sync failed: ${error.message}`);
  process.exit(1);
});
