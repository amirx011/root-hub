import { useEffect, useMemo, useRef } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { PRODUCT_BY_ID } from '../data/products.js';
import {
  formatDate,
  latestByProduct,
  prettyVersion,
  releaseChanges,
  releaseKey,
} from '../lib/releases.js';
import { ArrowUpRight, Close, Download, Refresh } from './Icons.jsx';
import { AppIcon } from './ProductArt.jsx';

function notificationId(key) {
  return `notification-${String(key).replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

function NotificationsDialogPanel({
  releases,
  feed,
  status,
  lastChecked,
  isChecking,
  refresh,
  focusKey,
  newKeys,
  onDownload,
  onClose,
}) {
  const { t } = useI18n();
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const previousFocusRef = useRef(null);
  const newKeySet = useMemo(() => new Set(newKeys ?? []), [newKeys]);
  const latest = useMemo(() => latestByProduct(releases), [releases]);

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

    const frame = requestAnimationFrame(() => {
      if (focusKey) {
        const node = document.getElementById(notificationId(focusKey));
        if (node) {
          node.scrollIntoView({ block: 'start' });
          return;
        }
      }
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
    });

    return () => {
      cancelAnimationFrame(frame);
      document.body.classList.remove('has-modal');
      if (dialog?.open) dialog.close();
      const previous = previousFocusRef.current;
      if (previous && document.contains(previous)) {
        requestAnimationFrame(() => {
          if (!document.querySelector('dialog[open]')) previous.focus({ preventScroll: true });
        });
      }
    };
  }, [focusKey]);

  const statusText =
    status === 'checking'
      ? t('releases.statusChecking')
      : status === 'offline'
        ? t('releases.statusOffline')
        : t('releases.statusLive');

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="notifications-dialog"
      aria-labelledby="notifications-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="notifications-dialog__panel">
        <header className="notifications-dialog__head">
          <div className="notifications-dialog__heading">
            <p className="notifications-dialog__kicker">{t('notifications.kicker')}</p>
            <h2 className="notifications-dialog__title" id="notifications-title">
              {t('notifications.title')}
            </h2>
            <p className="notifications-dialog__lead">{t('notifications.lead')}</p>

            <div className="feed-meta notifications-dialog__sync">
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
                <Refresh size={16} className={isChecking ? 'is-spinning' : ''} />
              </button>

              <span className="feed-synced">
                {t(status === 'live' ? 'releases.indexChecked' : 'releases.indexSynced', {
                  date: formatDate(lastChecked || feed?.syncedAt),
                })}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="icon-button notifications-dialog__close"
            onClick={onClose}
            aria-label={t('notifications.close')}
            autoFocus
          >
            <Close size={19} />
          </button>
        </header>

        <div
          className="notifications-dialog__body"
          ref={bodyRef}
          aria-label={t('notifications.listAria')}
        >
          {releases.length === 0 ? (
            <div className="notifications-empty">
              <p className="notifications-empty__title">{t('notifications.empty')}</p>
              <p className="notifications-empty__body">{t('notifications.emptyHint')}</p>
            </div>
          ) : (
            releases.map((release) => {
              const product = PRODUCT_BY_ID[release.productId];
              if (!product) return null;
              const key = releaseKey(release);
              const version = prettyVersion(release.tag);
              const details = releaseChanges(release, release.productId);
              const isNew = newKeySet.has(key);
              const isLatest = latest.get(release.productId)
                ? releaseKey(latest.get(release.productId)) === key
                : false;
              const isFocused = focusKey === key;

              return (
                <article
                  key={`${release.productId}-${release.id}-${release.tag}`}
                  id={notificationId(key)}
                  className={`notification${isFocused ? ' is-focused' : ''}`}
                  style={{ '--accent': product.accent }}
                >
                  <header className="notification__head">
                    <div className="notification__app">
                      <AppIcon
                        product={product}
                        className="notification__icon"
                        width={38}
                        height={38}
                      />
                      <div className="notification__identity">
                        <p className="notification__app-name">{product.name}</p>
                        <div className="notification__tags">
                          <span className="notification__version">{version}</span>
                          {isNew && <span className="tag tag--new">{t('notifications.new')}</span>}
                          {isLatest && (
                            <span className="tag tag--latest">{t('notifications.latest')}</span>
                          )}
                          {release.isPrerelease && (
                            <span className="tag tag--muted">{t('releases.prerelease')}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <time className="notification__date" dateTime={release.publishedAt}>
                      {formatDate(release.publishedAt)}
                    </time>
                  </header>

                  <h3 className="notification__title">{release.name}</h3>
                  <p className="notification__summary">{details.summary}</p>

                  {details.sections.map((section, sectionIndex) => (
                    <section
                      className="notification__section"
                      key={`${section.title ?? 'notes'}-${sectionIndex}`}
                    >
                      {section.title && <h4>{section.title}</h4>}
                      <ul className="notification__changes">
                        {section.items.map((item, itemIndex) => (
                          <li
                            key={`${item.type}-${itemIndex}`}
                            className={
                              item.type === 'bullet'
                                ? 'notification__bullet'
                                : 'notification__text'
                            }
                          >
                            {item.text}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}

                  {!details.hasNotes && (
                    <p className="notification__no-notes">{t('notifications.noNotes')}</p>
                  )}

                  <footer className="notification__footer">
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => onDownload(release.productId, release.tag)}
                      aria-label={t('notifications.opensDialog', { name: product.name, version })}
                    >
                      <Download size={16} />
                      {t('notifications.download')}
                    </button>
                    <a
                      className="text-link"
                      href={release.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t('notifications.viewRelease')}
                      <ArrowUpRight size={15} />
                    </a>
                  </footer>
                </article>
              );
            })
          )}
        </div>
      </div>
    </dialog>
  );
}

export function NotificationsDialog({
  open,
  focusKey,
  newKeys,
  data,
  onDownload,
  onClose,
}) {
  if (!open) return null;
  return (
    <NotificationsDialogPanel
      releases={data.releases}
      feed={data.feed}
      status={data.status}
      lastChecked={data.lastChecked}
      isChecking={data.isChecking}
      refresh={data.refresh}
      focusKey={focusKey}
      newKeys={newKeys}
      onDownload={onDownload}
      onClose={onClose}
    />
  );
}
