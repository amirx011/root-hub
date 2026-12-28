import { useEffect, useMemo, useRef } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { PRODUCT_BY_ID } from '../data/products.js';
import {
  buildAssetGroups,
  formatDate,
  formatFileSize,
  formatNumber,
  prettyVersion,
} from '../lib/releases.js';
import { ArrowUpRight, ChevronDown, Close, Download } from './Icons.jsx';
import { AppIcon } from './ProductArt.jsx';

function DownloadDialogPanel({ product, release, onClose }) {
  const { t } = useI18n();
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const version = prettyVersion(release.tag);

  const groups = useMemo(
    () => buildAssetGroups(product.id, release.assets),
    [product.id, release.assets],
  );

  const units = { mb: t('download.units.mb'), kb: t('download.units.kb') };
  const hasChecksums = groups.some((group) => group.id === 'checksums');

  useEffect(() => {
    const dialog = dialogRef.current;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (dialog) {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }
    document.body.classList.add('has-modal');

    return () => {
      document.body.classList.remove('has-modal');
      if (dialog?.open) dialog.close();
      const previous = previousFocusRef.current;
      if (previous && document.contains(previous)) {
        requestAnimationFrame(() => previous.focus({ preventScroll: true }));
      }
    };
  }, []);

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="download-dialog"
      aria-labelledby="download-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="download-dialog__panel">
        <header className="download-dialog__head">
          <div className="download-dialog__identity">
            <AppIcon
              product={product}
              className="download-dialog__icon"
              width={58}
              height={58}
              loading="eager"
            />
            <div>
              <p className="download-dialog__kicker">{t('download.kicker')}</p>
              <h2 className="download-dialog__title" id="download-title">
                {t('download.title', { name: product.name })}
              </h2>
              <p className="download-dialog__meta">
                {t('download.meta', {
                  version,
                  date: formatDate(release.publishedAt),
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="icon-button download-dialog__close"
            onClick={onClose}
            aria-label={t('download.close')}
            autoFocus
          >
            <Close size={19} />
          </button>
        </header>

        <div className="download-dialog__body">
          {groups.length === 0 && <p className="download-dialog__empty">{t('download.noAssets')}</p>}

          {groups.map((group) => {
            const rows = (
              <ul className="asset-list">
                {group.items.map(({ asset, badge, title, hint }) => (
                  <li key={asset.name}>
                    <a
                      className="asset-row"
                      href={asset.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('download.fileAria', { name: `${title} ${version}` })}
                    >
                      <span className="asset-row__badge" aria-hidden="true">
                        {badge}
                      </span>
                      <span className="asset-row__info">
                        <span className="asset-row__title">{title}</span>
                        <span className="asset-row__hint">
                          {hint && <span>{hint}</span>}
                          {hint && ' · '}
                          <span className="asset-row__file" dir="ltr">
                            {asset.name}
                          </span>
                        </span>
                      </span>
                      <span className="asset-row__size">
                        {formatFileSize(asset.size, units)}
                      </span>
                      <Download size={17} className="asset-row__icon" />
                    </a>
                  </li>
                ))}
              </ul>
            );

            if (group.collapsible) {
              return (
                <details className="asset-group asset-group--collapsible" key={group.id}>
                  <summary className="asset-group__summary">
                    <span className="asset-group__summary-title">{t(group.labelKey)}</span>
                    <span className="asset-group__summary-meta">
                      {t(group.items.length === 1 ? 'download.file' : 'download.files', { count: formatNumber(group.items.length) })}
                      <ChevronDown size={16} className="asset-group__chevron" />
                    </span>
                  </summary>
                  <div className="asset-group__content">{rows}</div>
                </details>
              );
            }

            return (
              <section className="asset-group" key={group.id} aria-labelledby={`asset-group-${group.id}`}>
                <div className="asset-group__head">
                  <h3 id={`asset-group-${group.id}`}>{t(group.labelKey)}</h3>
                  <span>{t(group.items.length === 1 ? 'download.file' : 'download.files', { count: formatNumber(group.items.length) })}</span>
                </div>
                {rows}
              </section>
            );
          })}
        </div>

        <footer className="download-dialog__foot">
          <p>{hasChecksums ? `${t('download.servedBy')} ${t('download.verify')}` : t('download.servedBy')}</p>
          <a className="text-link" href={release.url} target="_blank" rel="noopener noreferrer">
            {t('download.viewRelease')}
            <ArrowUpRight size={15} />
          </a>
        </footer>
      </div>
    </dialog>
  );
}

export function DownloadDialog({ open, feed, onClose }) {
  if (!open) return null;
  const product = PRODUCT_BY_ID[open.productId];
  const release = feed.products?.[open.productId]?.releases.find((item) => item.tag === open.tag);
  if (!product || !release) return null;

  return (
    <DownloadDialogPanel
      key={`${open.productId}-${open.tag}`}
      product={product}
      release={release}
      onClose={onClose}
    />
  );
}
