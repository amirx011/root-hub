import { useMemo } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { GITHUB_PROFILE, PRODUCTS, PRODUCT_BY_ID } from '../data/products.js';
import {
  dateParts,
  describeRelease,
  formatDate,
  prettyVersion,
} from '../lib/releases.js';
import { trackSpotlight } from '../lib/spotlight.js';
import { ArrowUpRight, Check, Download, Refresh } from './Icons.jsx';
import { AppIcon } from './ProductArt.jsx';
import { Reveal } from './Reveal.jsx';

function ReleaseCard({ release, index, onDownload }) {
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
            <AppIcon
              product={product}
              className="release-card__icon"
              width={30}
              height={30}
            />
            <span className="release-card__app-name">{product.name}</span>
            <span className="release-card__version">{version}</span>
          </div>

          <div className="release-card__tags">
            <span className="tag tag--latest">{t('releases.latest')}</span>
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

  // Announcements only ever show one release per app, in catalogue order so
  // infinit stays at the top.
  const latestReleases = useMemo(() => {
    const latestByProduct = new Map();
    releases.forEach((release) => {
      if (!latestByProduct.has(release.productId)) {
        latestByProduct.set(release.productId, release);
      }
    });
    return PRODUCTS.map((product) => latestByProduct.get(product.id)).filter(Boolean);
  }, [releases]);

  const statusText =
    status === 'checking'
      ? t('releases.statusChecking')
      : status === 'offline'
        ? t('releases.statusOffline')
        : t('releases.statusLive');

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

        <div className="release-list">
          {latestReleases.map((release, index) => (
            <ReleaseCard
              key={`${release.productId}-${release.id}`}
              release={release}
              index={index}
              onDownload={onDownload}
            />
          ))}
        </div>

        <div className="release-end">
          <p>{latestReleases.length ? t('releases.caughtUp') : t('releases.empty')}</p>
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
      </div>
    </section>
  );
}
