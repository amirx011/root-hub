import { useI18n } from '../i18n/index.jsx';
import { PRODUCTS } from '../data/products.js';
import { assetUrl, repoUrl } from '../lib/asset.js';
import { formatDate, latestForProduct, prettyVersion } from '../lib/releases.js';
import { ArrowRight, ArrowUpRight, Download, Github } from './Icons.jsx';
import { Reveal } from './Reveal.jsx';

function PixiePreview({ label }) {
  const { lang, t } = useI18n();
  const clock = lang === 'fa' ? ['۰۷', '۴۱'] : ['07', '41'];

  return (
    <div className="pixie-preview" role="img" aria-label={label}>
      <img
        className="pixie-preview__bg"
        src={assetUrl('images/pixie-wallpaper.webp')}
        alt=""
        width="1200"
        height="675"
        loading="lazy"
        decoding="async"
      />
      <div className="pixie-preview__veil" aria-hidden="true" />
      <div className="pixie-preview__ui" aria-hidden="true">
        <div className="pixie-preview__clock">
          <span>{clock[0]}</span>
          <span>{clock[1]}</span>
        </div>
        <div className="pixie-preview__card">
          <span className="pixie-preview__avatar">A</span>
          <span className="pixie-preview__who">
            <b>{t('apps.pixieUser')}</b>
            <small>{t('apps.pixieSession')}</small>
          </span>
          <span className="pixie-preview__go">
            <ArrowRight size={14} />
          </span>
        </div>
      </div>
    </div>
  );
}

function ProductMedia({ product, pick }) {
  const { t } = useI18n();

  if (product.media === 'pixie') {
    return <PixiePreview label={t('apps.pixieAria')} />;
  }

  return (
    <img
      className="app-card__image"
      src={assetUrl(product.media)}
      alt={pick(product.mediaAlt)}
      loading="lazy"
      decoding="async"
    />
  );
}

function ProductCard({ product, index, feed, onDownload }) {
  const { t, lang, pick } = useI18n();
  const latest = latestForProduct(feed, product.id);
  const githubUrl = repoUrl(product.repo);
  const showPixieClass = product.media === 'pixie' ? ' app-card__media--pixie' : '';

  return (
    <Reveal
      as="article"
      className={`app-card app-card--${product.span} tone-${product.tone}`}
      delay={(index % 2) * 90}
      style={{ '--accent': product.accent }}
    >
      <div className={`app-card__media${showPixieClass}`}>
        <ProductMedia product={product} pick={pick} />
        <div className="app-card__media-fade" aria-hidden="true" />
      </div>

      <div className="app-card__body">
        <div className="app-card__head">
          <img
            className="app-card__icon"
            src={assetUrl(product.icon)}
            alt=""
            width="56"
            height="56"
            loading="lazy"
            decoding="async"
          />
          <div className="app-card__heading">
            <p className="app-card__category">{pick(product.category)}</p>
            <h3 className="app-card__name">{product.name}</h3>
          </div>
          {latest && <span className="app-card__version">{prettyVersion(latest.tag)}</span>}
        </div>

        <p className="app-card__tagline">{pick(product.tagline)}</p>
        <p className="app-card__desc">{pick(product.description)}</p>

        <ul className="app-card__features">
          {product.features.map((feature, featureIndex) => (
            <li key={featureIndex}>{pick(feature)}</li>
          ))}
        </ul>

        <div className="app-card__footer">
          <div className="app-card__meta">
            <div className="app-card__platforms">
              {product.platforms.map((platform) => (
                <span className="platform-chip" key={platform}>
                  {platform}
                </span>
              ))}
            </div>
            <p className="app-card__release">
              {latest
                ? t('apps.latestRelease', {
                    version: prettyVersion(latest.tag),
                    date: formatDate(latest.publishedAt, lang),
                  })
                : t('apps.sourceOnlyMeta')}
            </p>
          </div>

          <div className="app-card__actions">
            {latest ? (
              <>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => onDownload(product.id, latest.tag)}
                  aria-label={t('apps.opensDialog', { name: product.name })}
                >
                  <Download size={16} />
                  {t('apps.download')}
                </button>
                <a
                  className="icon-button"
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('apps.githubAria', { name: product.name })}
                  title="GitHub"
                >
                  <Github size={18} />
                </a>
              </>
            ) : (
              <a
                className="btn btn--primary btn--sm"
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('apps.viewSource')}
                <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function AppsSection({ feed, onDownload }) {
  const { t } = useI18n();

  return (
    <section className="section apps" id="apps" aria-labelledby="apps-title">
      <div className="container">
        <Reveal className="section-head">
          <div className="section-head__title">
            <p className="section-index">{t('apps.index')}</p>
            <h2 className="section-title" id="apps-title">
              {t('apps.title')}
            </h2>
          </div>
          <p className="section-head__lead">{t('apps.lead')}</p>
        </Reveal>

        <div className="apps-grid">
          {PRODUCTS.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              feed={feed}
              onDownload={onDownload}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
