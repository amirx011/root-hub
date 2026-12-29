import { OWNER } from '../data/products.js';

/* ------------------------------------------------------------------ */
/* Release helpers                                                     */
/* ------------------------------------------------------------------ */

export function prettyVersion(tag = '') {
  return tag.startsWith('v') ? tag : `v${tag}`;
}

export function flattenReleases(feed) {
  const rows = [];
  for (const [productId, entry] of Object.entries(feed?.products ?? {})) {
    (entry.releases ?? []).forEach((release) => {
      rows.push({ ...release, productId });
    });
  }
  return rows.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
}

export function latestForProduct(feed, productId) {
  return feed?.products?.[productId]?.releases?.[0] ?? null;
}

export function normalizeApiRelease(product, raw) {
  const tag = String(raw?.tag_name || '').trim();
  if (!tag) return null;

  const expectedPrefix = `https://github.com/${OWNER}/${product.repo}/releases/download/`;
  const assets = (Array.isArray(raw.assets) ? raw.assets : [])
    .map((asset) => {
      const downloadUrl = String(asset.browser_download_url || '');
      if (!downloadUrl.startsWith(expectedPrefix)) return null;
      return {
        name: String(asset.name || ''),
        size: Number(asset.size) || 0,
        downloadUrl,
      };
    })
    .filter(Boolean);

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

function stripInline(text = '') {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text, max = 210) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 60 ? lastSpace : max).trim()}…`;
}

function parseSectionItems(lines) {
  const items = [];
  let paragraph = [];
  let bullet = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const text = stripInline(paragraph.join(' '));
    if (text) items.push({ type: 'text', text });
    paragraph = [];
  };

  const flushBullet = () => {
    if (bullet === null) return;
    const text = stripInline(bullet);
    if (text) items.push({ type: 'bullet', text });
    bullet = null;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    const match = line.match(/^\s*[-*+]\s+(.*)$/);

    if (match) {
      flushParagraph();
      flushBullet();
      bullet = match[1];
      continue;
    }

    if (!trimmed) {
      if (bullet !== null) flushBullet();
      else flushParagraph();
      continue;
    }

    if (bullet !== null && /^\s{2,}/.test(line)) {
      bullet += ` ${trimmed}`;
      continue;
    }

    flushBullet();
    paragraph.push(trimmed);
  }

  flushParagraph();
  flushBullet();
  return items;
}

function parseReleaseBody(body = '') {
  const lines = String(body)
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => !/^\s*(?:\*\*)?Full Changelog(?:\*\*)?/i.test(line));

  const rawSections = [];
  let current = { title: null, lines: [] };

  for (const line of lines) {
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      if (heading[1].length === 1) continue;
      rawSections.push(current);
      current = { title: stripInline(heading[2]), lines: [] };
      continue;
    }
    const trimmed = line.trim();
    if (/^<!--.*-->$/.test(trimmed)) continue;
    current.lines.push(line);
  }
  rawSections.push(current);

  let intro = '';
  const sections = [];

  for (const raw of rawSections) {
    const items = parseSectionItems(raw.lines);
    if (!items.length) continue;

    if (!raw.title) {
      const firstText = items.find((item) => item.type === 'text');
      if (firstText && !intro) intro = firstText.text;
      const rest = firstText ? items.filter((item) => item !== firstText) : items;
      if (rest.length) sections.push({ title: null, items: rest });
    } else {
      sections.push({ title: raw.title, items });
    }
  }

  const highlightSection = sections.find((section) => /highlight/i.test(section.title ?? ''));
  const highlights = highlightSection
    ? highlightSection.items
        .filter((item) => item.type === 'bullet')
        .map((item) => item.text)
        .filter((item) => item.length >= 4)
        .slice(0, 3)
        .map((item) => truncate(item, 120))
    : [];

  return { intro, highlights, sections };
}

function fnv1a(text = '') {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pickVariant(seed, options) {
  return options[fnv1a(seed) % options.length];
}

function joinList(items) {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function assetTitles(productId, assets = []) {
  const titles = [];
  for (const asset of assets) {
    const info = describeAsset(productId, asset);
    if (info && !titles.includes(info.title)) titles.push(info.title);
  }
  return titles;
}

function assetSummary(productId, assets = [], seed = '') {
  const titles = assetTitles(productId, assets);
  if (!titles.length) {
    return pickVariant(seed, [
      'No files are attached yet; the source and full notes live on GitHub.',
      'Tagged on GitHub with files still to come.',
      'Published without downloadable files for now.',
      'The release is live on GitHub; assets have not been attached yet.',
      'Notes are up on GitHub, with no attached files at this point.',
    ]);
  }

  const list =
    titles.length <= 4
      ? joinList(titles)
      : `${titles.slice(0, 3).join(', ')} and ${titles.length - 3} more file${
          titles.length - 3 === 1 ? '' : 's'
        }`;

  return pickVariant(seed, [
    `Includes ${list}.`,
    `Ships with ${list}.`,
    `Bundles ${list}.`,
    `Comes with ${list}.`,
    `Packs ${list}.`,
  ]);
}

function androidSummary(assets, seed) {
  const names = assets.map((asset) => asset.name);
  const arm64 = names.some((name) => /arm64-v8a\.apk$/i.test(name));
  const x86 = names.some((name) => /x86_64\.apk$/i.test(name));
  const sums = names.some((name) => /SHA256SUMS/i.test(name));
  if (!arm64 || !x86) return null;

  const options = sums
    ? [
        'Two APKs cover phones and emulators — arm64-v8a and x86_64 — with SHA-256 checksums alongside.',
        'Packs arm64-v8a and x86_64 builds for devices and emulators, checksums included.',
        'Install on arm64 hardware or an x86_64 emulator, then verify against the attached checksums.',
        'Arm64-v8a and x86_64 packages arrive together, covered by one SHA-256 manifest.',
        'Choose the arm64-v8a APK for a device or x86_64 for an emulator; checksums are attached for both.',
      ]
    : [
        'Two APKs cover phones and emulators: arm64-v8a and x86_64.',
        'Packs arm64-v8a and x86_64 builds for devices and emulators.',
        'Install on arm64 hardware or an x86_64 emulator.',
        'Arm64-v8a and x86_64 packages arrive together.',
        'Choose the arm64-v8a APK for a device or x86_64 for an emulator.',
      ];

  return pickVariant(seed, options);
}

/**
 * Release copy is derived from the live GitHub data every time — the release
 * body, name, tag and assets — so edits made on GitHub show up on the site
 * without a code change. Nothing here is hand-written per tag.
 */
export function describeRelease(release, productId) {
  const body = release.body || '';
  const assets = release.assets || [];
  const seed = `${productId}:${release.tag}`;
  const { intro, highlights } = parseReleaseBody(body);

  if (productId === 'infinit' && /study\s+library/i.test(body)) {
    return { summary: assetSummary(productId, assets, seed), highlights };
  }

  if (intro.length >= 48) {
    return { summary: truncate(intro, 220), highlights };
  }

  if (productId === 'darky-android') {
    const summary = androidSummary(assets, seed);
    if (summary) return { summary, highlights };
  }

  return {
    summary: assetSummary(productId, assets, seed),
    highlights,
  };
}

/**
 * Full change list for a release, parsed from the same GitHub body that the
 * release cards use. Used by the notification drawer so the notes written on
 * GitHub stay the single source of truth.
 */
export function releaseChanges(release, productId) {
  const { sections, intro } = parseReleaseBody(release.body || '');
  const { summary, highlights } = describeRelease(release, productId);
  return {
    summary,
    highlights,
    sections,
    hasNotes: Boolean(intro || sections.length),
  };
}

export function releaseKey(release) {
  return `${release.productId}:${release.tag}`;
}

export function latestByProduct(releases = []) {
  const map = new Map();
  releases.forEach((release) => {
    if (!map.has(release.productId)) map.set(release.productId, release);
  });
  return map;
}

/* ------------------------------------------------------------------ */
/* Asset classification                                                */
/* ------------------------------------------------------------------ */

const HINT = {
  arm64: 'Phones & tablets',
  x86_64: 'Emulators & Waydroid',
  universal: 'All 64-bit devices',
  checksums: 'Verify your download',
  setup: 'Setup · 64-bit',
  portable: 'No install needed',
  portableLinux: 'Portable · x86_64',
  deb: 'Debian · Ubuntu · Mint',
  rpm: 'Fedora · RHEL · openSUSE',
  tarball: 'Portable folder',
  sbom: 'Software bill of materials',
  notices: 'Third-party licenses',
};

const HINT_DISTRO = {
  'Debian package': 'Debian · Ubuntu',
  'Fedora package': 'Fedora · RHEL · openSUSE',
  AppImage: 'Portable',
  'Portable tarball': 'Portable',
  'Arch package': 'Arch Linux',
  'Alpine package': 'Alpine Linux',
  'Void package': 'Void Linux',
  'Solus package': 'Solus',
  'Gentoo package': 'Gentoo',
  'Nix package': 'Nix / NixOS',
};

function assetForInfinit(name) {
  if (/SHA256SUMS/i.test(name)) {
    return { group: 'checksums', badge: 'TXT', title: 'SHA-256 checksums', hint: HINT.checksums, order: 0 };
  }
  if (/\.cdx\.json$/i.test(name)) {
    return { group: 'extras', badge: 'JSON', title: 'CycloneDX SBOM', hint: HINT.sbom, order: 0 };
  }
  if (/\.spdx\.json$/i.test(name)) {
    return { group: 'extras', badge: 'JSON', title: 'SPDX SBOM', hint: HINT.sbom, order: 1 };
  }
  if (/THIRD_PARTY_NOTICES/i.test(name)) {
    return { group: 'extras', badge: 'MD', title: 'Third-party notices', hint: HINT.notices, order: 2 };
  }
  if (/android-arm64-v8a\.apk$/i.test(name)) {
    return { group: 'android', badge: 'APK', title: 'arm64-v8a APK', hint: HINT.arm64, order: 1 };
  }
  if (/android-x86_64\.apk$/i.test(name)) {
    return { group: 'android', badge: 'APK', title: 'x86_64 APK', hint: HINT.x86_64, order: 2 };
  }
  if (/android\.apk$/i.test(name)) {
    return { group: 'android', badge: 'APK', title: 'Universal APK', hint: HINT.universal, order: 0 };
  }
  if (/Setup\.exe$/i.test(name)) {
    return { group: 'windows', badge: 'EXE', title: 'Windows installer', hint: HINT.setup, order: 0 };
  }
  if (/windows-portable\.zip$/i.test(name)) {
    return { group: 'windows', badge: 'ZIP', title: 'Windows portable', hint: HINT.portable, order: 1 };
  }
  if (/\.AppImage$/i.test(name)) {
    return { group: 'linux', badge: 'APPIMAGE', title: 'AppImage', hint: HINT.portableLinux, order: 0 };
  }
  if (/\.deb$/i.test(name)) {
    return { group: 'linux', badge: 'DEB', title: 'Debian package', hint: HINT.deb, order: 1 };
  }
  if (/\.rpm$/i.test(name)) {
    return { group: 'linux', badge: 'RPM', title: 'Fedora package', hint: HINT.rpm, order: 2 };
  }
  if (/linux-x64\.tar\.gz$/i.test(name)) {
    return { group: 'linux', badge: 'TAR', title: 'Linux tarball', hint: HINT.tarball, order: 3 };
  }
  return null;
}

function assetForDarkyLinux(name) {
  if (/SHA256SUMS/i.test(name)) {
    return { group: 'checksums', badge: 'TXT', title: 'SHA-256 checksums', hint: HINT.checksums, order: 0 };
  }

  const formats = [
    [/\.AppImage$/i, 'APPIMAGE', 'AppImage', 0],
    [/\.deb$/i, 'DEB', 'Debian package', 1],
    [/\.rpm$/i, 'RPM', 'Fedora package', 2],
    [/\.tar\.gz$/i, 'TAR', 'Portable tarball', 3],
    [/\.pkg\.tar\.zst$/i, 'PKG', 'Arch package', 4],
    [/\.eopkg$/i, 'EOPKG', 'Solus package', 5],
    [/\.apk$/i, 'APK', 'Alpine package', 6],
    [/\.xbps$/i, 'XBPS', 'Void package', 7],
    [/\.gpkg\.tar$/i, 'GPKG', 'Gentoo package', 8],
    [/\.nar$/i, 'NAR', 'Nix package', 9],
  ];

  const format = formats.find(([pattern]) => pattern.test(name));
  const arch = /aarch64|arm64/i.test(name) ? 'aarch64' : /x86_64|amd64/i.test(name) ? 'x86_64' : '';

  if (!format) {
    return {
      group: 'more',
      badge: 'FILE',
      title: name,
      hint: arch || null,
      order: 20,
    };
  }

  const [, badge, title, order] = format;
  const recommended = arch === 'x86_64' && order <= 3;
  const distro = HINT_DISTRO[title] ?? 'Linux';
  return {
    group: recommended ? 'recommended' : 'more',
    badge,
    title,
    hint: arch ? `${arch} · ${distro}` : distro,
    order,
  };
}

export function describeAsset(productId, asset) {
  const name = asset.name;

  if (productId === 'darky-android') {
    if (/arm64-v8a\.apk$/i.test(name)) {
      return { group: 'android', badge: 'APK', title: 'arm64-v8a APK', hint: HINT.arm64, order: 0 };
    }
    if (/x86_64\.apk$/i.test(name)) {
      return { group: 'android', badge: 'APK', title: 'x86_64 APK', hint: HINT.x86_64, order: 1 };
    }
    return { group: 'checksums', badge: 'TXT', title: 'SHA-256 checksums', hint: HINT.checksums, order: 0 };
  }

  if (productId === 'infinit') {
    return (
      assetForInfinit(name) ?? {
        group: 'extras',
        badge: 'FILE',
        title: name,
        hint: null,
        order: 10,
      }
    );
  }

  if (productId === 'darky') return assetForDarkyLinux(name);

  return { group: 'extras', badge: 'FILE', title: name, hint: null, order: 0 };
}

const GROUP_ORDER = {
  'darky-android': ['android', 'checksums'],
  infinit: ['linux', 'windows', 'android', 'checksums', 'extras'],
  darky: ['recommended', 'more', 'checksums'],
};

const GROUP_LABEL_KEY = {
  android: 'download.groups.android',
  linux: 'download.groups.linux',
  windows: 'download.groups.windows',
  recommended: 'download.groups.recommended',
  more: 'download.groups.more',
  checksums: 'download.groups.checksums',
  extras: 'download.groups.extras',
};

export function buildAssetGroups(productId, assets = []) {
  const buckets = new Map();
  for (const asset of assets) {
    const info = describeAsset(productId, asset);
    if (!buckets.has(info.group)) buckets.set(info.group, []);
    buckets.get(info.group).push({ ...info, asset });
  }

  return (GROUP_ORDER[productId] ?? [...buckets.keys()])
    .filter((group) => buckets.has(group))
    .map((group) => ({
      id: group,
      labelKey: GROUP_LABEL_KEY[group] ?? 'download.groups.extras',
      collapsible: group === 'more',
      items: buckets.get(group).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
    }));
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

const LOCALE = 'en-US';

export function formatDate(iso, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(LOCALE, options).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function dateParts(iso) {
  if (!iso) return { day: '', month: '', year: '' };
  try {
    const parts = new Intl.DateTimeFormat(LOCALE, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).formatToParts(new Date(iso));
    const get = (type) => parts.find((part) => part.type === type)?.value ?? '';
    return { day: get('day'), month: get('month'), year: get('year') };
  } catch {
    const date = new Date(iso);
    return {
      day: String(date.getDate()).padStart(2, '0'),
      month: date.toLocaleString(LOCALE, { month: 'short' }),
      year: String(date.getFullYear()),
    };
  }
}

export function formatNumber(value, options) {
  try {
    return new Intl.NumberFormat(LOCALE, options).format(value);
  } catch {
    return String(value);
  }
}

export function formatFileSize(bytes, units = { mb: 'MB', kb: 'KB' }) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes >= 1024 * 1024) {
    const value = formatNumber(bytes / (1024 * 1024), {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return `${value} ${units.mb}`;
  }
  const value = formatNumber(Math.max(1, Math.round(bytes / 1024)), { maximumFractionDigits: 0 });
  return `${value} ${units.kb}`;
}

export function daysSince(iso, now = Date.now()) {
  if (!iso) return Infinity;
  return (now - new Date(iso).getTime()) / 86_400_000;
}
