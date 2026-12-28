import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { GITHUB_PROFILE, PRODUCTS, PRODUCT_BY_ID } from '../data/products.js';
import { assetUrl } from '../lib/asset.js';
import {
  dateParts,
  daysSince,
  describeRelease,
  formatDate,
  formatNumber,
  prettyVersion,
} from '../lib/releases.js';
import { trackSpotlight } from '../lib/spotlight.js';
import { ArrowDown, ArrowUpRight, Check, Download, Refresh } from './Icons.jsx';
import { Reveal } from './Reveal.jsx';

const PAGE_SIZE = 6;
const NEW_WINDOW_DAYS = 21;

function ReleaseCard({ release, index, isLatest, isNew, onDownload }) {
  const { t } = useI18n();
  const product = PRODUCT_BY_ID[release.productId];
  const parts = dateParts(release.publishedAt);
  const { summary, highlights } = describeRelease(release, release.productId);
  const version = prettyVersion(release.tag);

  return (
    <Reveal
      as="article"
      className={`release-card${index === 0 ? ' release-card--lead' : ''}`}
      delay={Math.min(index, 4) * 55}
      style={{ '--accent': product.accent }}
      onPointerMove={trackSpotlight}
    >
      <div className="release-card__date" aria-hidden="true">
        <span className="release-card__day">{parts.day}</span>
        <span className="release-card__month">{parts.month}</span>
        <span className="release-card__year">{parts.year}</span>
      </div>

      <div className="release-card__main">
        <div className="release-card__top">
          <div className="release-card__app">
            <img
              src={assetUrl(product.icon)}
              alt=""
              width="30"
              height="30"
              loading="lazy"
              decoding="async"
            />
            <span className="release-card__app-name">{product.name}</span>
            <span className="release-card__version">{version}</span>
          </div>

          <div className="release-card__tags">
            {isLatest && <span className="tag tag--latest">{t('releases.latest')}</span>}
            {isNew && <span className="tag tag--new">{t('releases.new')}</span>}
            {release.isPrerelease && <span className="tag tag--muted">{t('releases.prerelease')}</span>}
          </div>
        </div>

        <h3 className="release-card__title">{release.name}</h3>
        <p className="release-card__summary">{summary}</p>

        {highlights.length > 0 && (
          <ul className="release-card__highlights">
            {highlights.map((highlight) => (
              <li key={highlight}>
                <Check size={15} />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="release-card__footer">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => onDownload(release.productId, release.tag)}
            aria-label={t('releases.opensDialog', { name: product.name, version })}
          >
            <Download size={16} />
            {t('releases.download')}
          </button>

          <a
            className="text-link"
            href={release.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('releases.notes')}
            <ArrowUpRight size={15} />
          </a>

          <time className="release-card__time" dateTime={release.publishedAt}>
            {formatDate(release.publishedAt)}
          </time>
        </div>
      </div>
    </Reveal>
  );
}

export function ReleasesSection({ data, onDownload }) {
  const { feed, releases, status, lastChecked, isChecking, refresh } = data;
  const { t } = useI18n();
  const [filter, setFilter] = useState('all');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const counts = useMemo(() => {
    const tally = {};
    releases.forEach((release) => {
      tally[release.productId] = (tally[release.productId] ?? 0) + 1;
    });
    return tally;
  }, [releases]);

  const filterProducts = PRODUCTS.filter((product) => counts[product.id] > 0);

  useEffect(() => {
    if (filter !== 'all' && !counts[filter]) setFilter('all');
  }, [counts, filter]);

  const filtered = useMemo(
    () => (filter === 'all' ? releases : releases.filter((release) => release.productId === filter)),
    [filter, releases],
  );

  const latestTags = useMemo(() => {
    const tags = {};
    Object.entries(feed.products ?? {}).forEach(([productId, entry]) => {
      tags[productId] = entry.releases?.[0]?.tag ?? null;
    });
    return tags;
  }, [feed]);

  const now = useMemo(() => Date.now(), []);
  const visibleReleases = filtered.slice(0, visible);
  const remaining = filtered.length - visibleReleases.length;
  const statusText =
    status === 'checking'
      ? t('releases.statusChecking')
      : status === 'offline'
        ? t('releases.statusOffline')
        : t('releases.statusLive');

  const selectFilter = (next) => {
    setFilter(next);
    setVisible(PAGE_SIZE);
  };

  return (
    <section className="section releases" id="releases" aria-labelledby="releases-title">
      <div className="container">
        <Reveal className="section-head section-head--releases">
          <div className="section-head__title">
            <p className="section-index">{t('releases.index')}</p>
            <h2 className="section-title" id="releases-title">
              {t('releases.title')}
            </h2>
          </div>

          <div className="section-head__aside">
            <p className="section-head__lead">{t('releases.lead')}</p>

            <div className="feed-meta">
              <div className="feed-status" data-status={status} role="status" aria-live="polite">
                <span className="feed-status__dot" aria-hidden="true" />
                <span>{statusText}</span>
              </div>

              <button
                type="button"
                className="icon-button feed-refresh"
                onClick={refresh}
                disabled={isChecking}
                aria-label={isChecking ? t('releases.refreshing') : t('releases.refresh')}
                title={isChecking ? t('releases.refreshing') : t('releases.refresh')}
              >
                <Refresh size={17} className={isChecking ? 'is-spinning' : ''} />
              </button>

              <span className="feed-synced">
                {t(status === 'live' ? 'releases.indexChecked' : 'releases.indexSynced', {
                  date: formatDate(lastChecked || feed.syncedAt),
                })}
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal className="release-filters" delay={70} role="group" aria-label={t('releases.filterLabel')}>
          <button
            type="button"
            className={`filter-chip${filter === 'all' ? ' is-active' : ''}`}
            aria-pressed={filter === 'all'}
            onClick={() => selectFilter('all')}
          >
            {t('releases.all')}
            <span className="filter-chip__count">{formatNumber(releases.length)}</span>
          </button>

          {filterProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              className={`filter-chip${filter === product.id ? ' is-active' : ''}`}
              aria-pressed={filter === product.id}
              onClick={() => selectFilter(product.id)}
            >
              {product.filterLabel}
              <span className="filter-chip__count">{formatNumber(counts[product.id])}</span>
            </button>
          ))}
        </Reveal>

        <div className="release-list" key={filter}>
          {visibleReleases.map((release, index) => {
            const isLatest = latestTags[release.productId] === release.tag;
            const isNew = !isLatest && daysSince(release.publishedAt, now) <= NEW_WINDOW_DAYS;
            return (
              <ReleaseCard
                key={`${release.productId}-${release.id}`}
                release={release}
                index={index}
                isLatest={isLatest}
                isNew={isNew}
                onDownload={onDownload}
              />
            );
          })}
        </div>

        {remaining > 0 ? (
          <div className="release-more">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setVisible((count) => count + PAGE_SIZE)}
            >
              {t('releases.showMore', { count: formatNumber(Math.min(remaining, PAGE_SIZE)) })}
              <ArrowDown size={17} />
            </button>
          </div>
        ) : (
          <div className="release-end">
            <p>{filtered.length ? t('releases.caughtUp') : t('releases.empty')}</p>
            <a
              className="text-link"
              href={`${GITHUB_PROFILE}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('releases.watch')}
              <ArrowUpRight size={15} />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
