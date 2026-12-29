import { useI18n } from '../i18n/index.jsx';
import { PRODUCT_BY_ID } from '../data/products.js';
import { describeRelease, formatDate, prettyVersion, releaseKey } from '../lib/releases.js';
import { Close, ArrowRight } from './Icons.jsx';
import { AppIcon } from './ProductArt.jsx';

export function ReleaseToast({ unread, onOpen, onDismiss }) {
  const { t } = useI18n();
  if (!unread.length) return null;

  const release = unread[0];
  const product = PRODUCT_BY_ID[release.productId];
  if (!product) return null;

  const version = prettyVersion(release.tag);
  const { summary } = describeRelease(release, release.productId);
  const extra = unread.length - 1;

  return (
    <aside className="release-toast" aria-label={t('toast.aria')}>
      <button
        type="button"
        className="icon-button release-toast__close"
        onClick={onDismiss}
        aria-label={t('toast.dismiss')}
      >
        <Close size={16} />
      </button>

      <div className="release-toast__head">
        <AppIcon product={product} className="release-toast__icon" width={42} height={42} />
        <div className="release-toast__copy">
          <p className="release-toast__kicker">
            <span className="pulse-dot" aria-hidden="true" />
            {t('toast.kicker')}
            <span className="release-toast__date">{formatDate(release.publishedAt)}</span>
          </p>
          <p className="release-toast__title">
            {t('toast.title', { name: product.name, version })}
          </p>
        </div>
      </div>

      <p className="release-toast__summary">{summary}</p>

      {extra > 0 && (
        <p className="release-toast__more">
          {extra === 1
            ? t('toast.moreOne')
            : t('toast.moreMany', { count: extra })}
        </p>
      )}

      <div className="release-toast__actions">
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => onOpen(releaseKey(release))}
        >
          {t('toast.action')}
          <ArrowRight size={15} />
        </button>
      </div>
    </aside>
  );
}
