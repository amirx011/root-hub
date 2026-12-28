import { CURATED_RELEASES } from '../data/curated.js';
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

function stripMarkdown(body = '') {
  return body
    .split('\n')
    .filter((line) => !/full changelog|^compare\b|^#{1,6}\s*$/i.test(line.trim()))
    .map((line) =>
      line
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/^#{1,6}\s+/, '')
        .replace(/^\s*[-*+]\s+/, '')
        .replace(/[*_`>]/g, '')
        .trim(),
    )
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text, max = 210) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : max).trim()}…`;
}

const FALLBACK_SUMMARY = {
  'darky-android': {
    en: 'A fresh Android build with arm64-v8a and x86_64 APKs plus SHA-256 checksums.',
    fa: 'نسخهٔ تازهٔ اندروید با APKهای arm64-v8a و x86_64 و چک‌سام‌های SHA-256.',
  },
  infinit: {
    en: 'A new cross-platform build for Linux, Windows and Android, ready to download.',
    fa: 'نسخهٔ جدید چندسکویی برای لینوکس، ویندوز و اندروید، آمادهٔ دانلود.',
  },
  darky: {
    en: 'A maintenance update for the native Linux terminal, with x86_64 and aarch64 packages.',
    fa: 'به‌روزرسانی نگه‌داری برای ترمینال بومی لینوکس، با بسته‌های x86_64 و aarch64.',
  },
};

/**
 * Returns a localized summary and (optionally) three highlights for a release.
 * Curated copy wins for the releases we know by heart; everything else is
 * derived from the GitHub release body so new tags read well automatically.
 */
export function describeRelease(release, productId, lang) {
  const curated = CURATED_RELEASES[productId]?.[release.tag];
  if (curated) {
    return {
      summary: curated.summary[lang],
      highlights: curated.highlights.map((item) => item[lang]),
      curated: true,
    };
  }

  const body = release.body || '';
  const study = body.match(/Study library:\*\*\s*`([^`]+)`/i);

  if (study && productId === 'infinit') {
    const version = study[1];
    return {
      summary:
        lang === 'fa'
          ? `کتابخانهٔ مطالعهٔ میزبانی‌شده به ${version} برای نسخه‌های لینوکس، ویندوز و اندروید به‌روزرسانی می‌کند.`
          : `Refreshes the hosted Study Library to ${version} across Linux, Windows and Android builds.`,
      highlights: [],
      curated: false,
    };
  }

  const clean = stripMarkdown(body);
  if (clean.length >= 48) {
    return { summary: truncate(clean), highlights: [], curated: false };
  }

  const fallback = FALLBACK_SUMMARY[productId] ?? {
    en: 'A new release is available on GitHub.',
    fa: 'نسخهٔ جدید در گیت‌هاب در دسترس است.',
  };
  return { summary: fallback[lang], highlights: [], curated: false };
}

/* ------------------------------------------------------------------ */
/* Asset classification                                                */
/* ------------------------------------------------------------------ */

const HINT = {
  arm64: { en: 'Phones & tablets', fa: 'گوشی‌ها و تبلت‌ها' },
  x86_64: { en: 'Emulators & Waydroid', fa: 'شبیه‌سازها و Waydroid' },
  universal: { en: 'All 64-bit devices', fa: 'همهٔ دستگاه‌های ۶۴بیتی' },
  checksums: { en: 'Verify your download', fa: 'بررسی سلامت دانلود' },
  setup: { en: 'Setup · 64-bit', fa: 'نصبی · ۶۴بیتی' },
  portable: { en: 'No install needed', fa: 'بدون نیاز به نصب' },
  portableLinux: { en: 'Portable · x86_64', fa: 'قابل حمل · x86_64' },
  deb: { en: 'Debian · Ubuntu · Mint', fa: 'دبیان · اوبونتو · Mint' },
  rpm: { en: 'Fedora · RHEL · openSUSE', fa: 'فدورا · RHEL · openSUSE' },
  tarball: { en: 'Portable folder', fa: 'پوشهٔ قابل حمل' },
  sbom: { en: 'Software bill of materials', fa: 'فهرست اجزای نرم‌افزار' },
  notices: { en: 'Third-party licenses', fa: 'مجوزهای شخص ثالث' },
};

const HINT_DISTRO = {
  'Debian package': { en: 'Debian · Ubuntu', fa: 'دبیان · اوبونتو' },
  'Fedora package': { en: 'Fedora · RHEL · openSUSE', fa: 'فدورا · RHEL · openSUSE' },
  AppImage: { en: 'Portable', fa: 'قابل حمل' },
  'Portable tarball': { en: 'Portable', fa: 'قابل حمل' },
  'Arch package': { en: 'Arch Linux', fa: 'آرچ لینوکس' },
  'Alpine package': { en: 'Alpine Linux', fa: 'آلپاین لینوکس' },
  'Void package': { en: 'Void Linux', fa: 'وید لینوکس' },
  'Solus package': { en: 'Solus', fa: 'سولوس' },
  'Gentoo package': { en: 'Gentoo', fa: 'جنتو' },
  'Nix package': { en: 'Nix / NixOS', fa: 'نیکس / NixOS' },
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
      hint: arch ? { en: arch, fa: arch } : null,
      order: 20,
    };
  }

  const [, badge, title, order] = format;
  const recommended = arch === 'x86_64' && order <= 3;
  const distro = HINT_DISTRO[title] ?? { en: 'Linux', fa: 'لینوکس' };
  return {
    group: recommended ? 'recommended' : 'more',
    badge,
    title,
    hint: arch
      ? { en: `${arch} · ${distro.en}`, fa: `${arch} · ${distro.fa}` }
      : distro,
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

const localeOf = (lang) => (lang === 'fa' ? 'fa-IR' : 'en-US');

export function formatDate(iso, lang, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(localeOf(lang), options).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function dateParts(iso, lang) {
  if (!iso) return { day: '', month: '', year: '' };
  try {
    const parts = new Intl.DateTimeFormat(localeOf(lang), {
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
      month: date.toLocaleString('en-US', { month: 'short' }),
      year: String(date.getFullYear()),
    };
  }
}

export function formatNumber(value, lang, options) {
  try {
    return new Intl.NumberFormat(localeOf(lang), options).format(value);
  } catch {
    return String(value);
  }
}

export function formatFileSize(bytes, lang, units = { mb: 'MB', kb: 'KB' }) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes >= 1024 * 1024) {
    const value = formatNumber(bytes / (1024 * 1024), lang, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return `${value} ${units.mb}`;
  }
  const value = formatNumber(Math.max(1, Math.round(bytes / 1024)), lang, { maximumFractionDigits: 0 });
  return `${value} ${units.kb}`;
}

export function daysSince(iso, now = Date.now()) {
  if (!iso) return Infinity;
  return (now - new Date(iso).getTime()) / 86_400_000;
}
