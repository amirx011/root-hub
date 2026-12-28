import { Fragment } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { PRODUCT_BY_ID } from '../data/products.js';
import { prettyVersion } from '../lib/releases.js';
import { ArrowDown } from './Icons.jsx';

export function SignalBar({ releases }) {
  const { t } = useI18n();
  const latest = releases.slice(0, 2);

  return (
    <aside className="signal-bar" aria-label={t('signal.aria')}>
      <div className="container signal-bar__inner">
        <span className="signal-bar__label">
          <span className="pulse-dot" aria-hidden="true" />
          {t('signal.latest')}
        </span>

        <div className="signal-bar__items">
          {latest.length > 0 ? (
            latest.map((release, index) => (
              <Fragment key={`${release.productId}-${release.tag}`}>
                {index > 0 && (
                  <span className="signal-bar__sep" aria-hidden="true">
                    /
                  </span>
                )}
                <a className="signal-bar__item" href="#releases">
                  {t('signal.released', {
                    name: PRODUCT_BY_ID[release.productId]?.name ?? release.name,
                    version: prettyVersion(release.tag),
                  })}
                </a>
              </Fragment>
            ))
          ) : (
            <span className="signal-bar__item">{t('signal.empty')}</span>
          )}
        </div>

        <a className="signal-bar__all" href="#releases">
          {t('signal.feed')}
          <ArrowDown size={13} />
        </a>
      </div>
    </aside>
  );
}
