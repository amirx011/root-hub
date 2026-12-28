#!/usr/bin/env node
/**
 * Pulls the latest GitHub Releases for every product in the catalogue and
 * writes src/data/releases.json. Run by the Pages workflow on every deploy and
 * every six hours, so the site always ships a fresh, static release feed.
 *
 * Usage:
 *   node scripts/sync-releases.mjs
 *   GITHUB_TOKEN=$(gh auth token) node scripts/sync-releases.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { OWNER, PRODUCTS } from '../src/data/products.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILE = path.join(ROOT, 'src/data/releases.json');
const TOKEN = process.env.GITHUB_TOKEN || '';
const API = 'https://api.github.com';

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
    throw new Error(`${product.repo}: GitHub API ${response.status} ${detail.slice(0, 160)}`);
  }

  const raw = await response.json();
  const releases = raw
    .filter((release) => !release.draft && release.tag_name && release.published_at)
    .map((release) => sanitizeRelease(product, release))
    .filter(Boolean)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, product.releaseLimit);

  return {
    latestTag: releases[0]?.tag ?? null,
    releases,
  };
}

async function readExisting() {
  try {
    return JSON.parse(await readFile(DATA_FILE, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  const existing = await readExisting();
  const products = {};

  for (const product of PRODUCTS) {
    if (!product.releaseLimit) continue;
    products[product.id] = await fetchReleases(product);
    const count = products[product.id].releases.length;
    console.log(`  ${product.id.padEnd(14)} ${String(count).padStart(2)} releases · latest ${products[product.id].latestTag ?? '—'}`);
  }

  const unchanged = existing && JSON.stringify(existing.products) === JSON.stringify(products);
  if (unchanged) {
    console.log('Release feed is already up to date — nothing to write.');
    return;
  }

  const next = {
    syncedAt: new Date().toISOString(),
    source: 'github-releases-api',
    products,
  };
  await writeFile(DATA_FILE, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${path.relative(ROOT, DATA_FILE)}.`);
}

main().catch((error) => {
  console.error(`Release sync failed: ${error.message}`);
  process.exit(1);
});
