import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { PRODUCTS } from '../data/products.js';
import { formatDate, prettyVersion, releaseKey } from '../lib/releases.js';
import { ArrowUpRight, Close, Search } from './Icons.jsx';
import { AppIcon } from './ProductArt.jsx';

function normalize(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '');
}

function scoreItem(query, item) {
  const target = normalize(item.title);
  const haystack = normalize(item.haystack);
  const tokens = query.split(/\s+/).filter(Boolean);
  if (!tokens.every((token) => haystack.includes(token))) return 0;

  let score = 1;
  if (target === query) score += 100;
  else if (target.startsWith(query)) score += 60;
  else if (target.includes(query)) score += 40;
  tokens.forEach((token) => {
    if (target.includes(token)) score += 10;
  });
  return score + (item.type === 'app' ? 2 : 0);
}

function SearchDialogPanel({ releases, onClose, onOpenRelease }) {
  const { t } = useI18n();
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const previousFocusRef = useRef(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const appItems = useMemo(
    () =>
      PRODUCTS.map((product) => ({
        type: 'app',
        id: product.id,
        title: product.name,
        meta: `${product.category} · ${product.platforms.join(' / ')}`,
        product,
        haystack: [
          product.name,
          product.filterLabel,
          product.category,
          product.tagline,
          product.description,
          ...product.features,
          ...product.platforms,
          product.requirements,
          product.license,
        ].join(' '),
      })),
    [],
  );

  const releaseItems = useMemo(
    () =>
      releases.map((release) => {
        const product = PRODUCTS.find((item) => item.id === release.productId) ?? PRODUCTS[0];
        const version = prettyVersion(release.tag);
        return {
          type: 'release',
          id: releaseKey(release),
          key: releaseKey(release),
          title: `${product.name} ${version}`,
          meta: `${formatDate(release.publishedAt)} · ${release.name}`,
          version,
          product,
          release,
          haystack: [
            product.name,
            release.name,
            release.tag,
            version,
            release.body,
            release.isPrerelease ? 'pre-release' : '',
          ].join(' '),
        };
      }),
    [releases],
  );

  const normalizedQuery = normalize(query).trim();

  const { apps, recent } = useMemo(() => {
    if (!normalizedQuery) {
      return { apps: appItems, recent: releaseItems.slice(0, 4) };
    }
    const rank = (items) =>
      items
        .map((item) => ({ item, score: scoreItem(normalizedQuery, item) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((entry) => entry.item);

    return {
      apps: rank(appItems).slice(0, 4),
      recent: rank(releaseItems).slice(0, 6),
    };
  }, [normalizedQuery, appItems, releaseItems]);

  const flatResults = useMemo(() => [...apps, ...recent], [apps, recent]);
  const active = flatResults.length ? Math.min(activeIndex, flatResults.length - 1) : -1;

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
    inputRef.current?.focus();

    return () => {
      document.body.classList.remove('has-modal');
      if (dialog?.open) dialog.close();
      const previous = previousFocusRef.current;
      if (previous && document.contains(previous)) {
        requestAnimationFrame(() => {
          if (!document.querySelector('dialog[open]')) previous.focus({ preventScroll: true });
        });
      }
    };
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [normalizedQuery]);

  useEffect(() => {
    if (active < 0) return;
    const node = document.getElementById(`search-option-${active}`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const selectItem = (item) => {
    if (!item) return;
    onClose();

    if (item.type === 'app') {
      requestAnimationFrame(() => {
        const target = document.getElementById(`app-${item.id}`);
        target?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'start',
        });
        window.history.replaceState(null, '', `#app-${item.id}`);
      });
      return;
    }

    onOpenRelease?.(item.key);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!flatResults.length) return;
      setActiveIndex((index) => Math.min(index + 1, flatResults.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!flatResults.length) return;
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      selectItem(flatResults[active]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) onClose();
  };

  const renderResult = (item, index) => {
    const isApp = item.type === 'app';
    const isActive = index === active;
    return (
      <button
        key={`${item.type}-${item.id}`}
        id={`search-option-${index}`}
        type="button"
        role="option"
        aria-selected={isActive}
        className={`search-result${isActive ? ' is-active' : ''}`}
        onMouseEnter={() => setActiveIndex(index)}
        onClick={() => selectItem(item)}
      >
        <span className="search-result__icon">
          <AppIcon product={item.product} width={34} height={34} loading="eager" />
        </span>
        <span className="search-result__body">
          <span className="search-result__title">{item.title}</span>
          <span className="search-result__meta">{item.meta}</span>
        </span>
        {isApp ? (
          <ArrowUpRight size={16} className="search-result__arrow" />
        ) : (
          <span className="search-result__version">{item.version}</span>
        )}
      </button>
    );
  };

  const hasQuery = Boolean(normalizedQuery);
  let cursor = 0;
  const appNodes = apps.map((item) => renderResult(item, cursor++));
  const releaseNodes = recent.map((item) => renderResult(item, cursor++));

  return (
    <dialog
      ref={dialogRef}
      className="search-dialog"
      aria-labelledby="search-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="search-dialog__panel">
        <h2 className="sr-only" id="search-title">
          {t('search.title')}
        </h2>

        <div className="search-dialog__field">
          <Search size={19} className="search-dialog__field-icon" />
          <input
            ref={inputRef}
            type="search"
            className="search-dialog__input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('search.placeholder')}
            aria-label={t('search.placeholder')}
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `search-option-${active}` : undefined}
            autoComplete="off"
            spellCheck="false"
          />
          <button
            type="button"
            className="icon-button search-dialog__close"
            onClick={onClose}
            aria-label={t('search.close')}
          >
            <Close size={18} />
          </button>
        </div>

        <div className="search-dialog__body" id="search-results" role="listbox" aria-label={t('search.results')}>
          {flatResults.length === 0 ? (
            <div className="search-empty">
              <Search size={24} />
              <p className="search-empty__title">{t('search.emptyTitle', { query: query.trim() })}</p>
              <p className="search-empty__body">{t('search.emptyBody')}</p>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
              >
                {t('search.clear')}
              </button>
            </div>
          ) : (
            <>
              {appNodes.length > 0 && (
                <section className="search-group" aria-label={t('search.apps')}>
                  <h3 className="search-group__title">{t('search.apps')}</h3>
                  <div className="search-group__list">{appNodes}</div>
                </section>
              )}
              {releaseNodes.length > 0 && (
                <section className="search-group" aria-label={hasQuery ? t('search.releases') : t('search.recent')}>
                  <h3 className="search-group__title">
                    {hasQuery ? t('search.releases') : t('search.recent')}
                  </h3>
                  <div className="search-group__list">{releaseNodes}</div>
                </section>
              )}
            </>
          )}
        </div>

        <div className="search-dialog__foot">
          <span>{t('search.hint')}</span>
        </div>
      </div>
    </dialog>
  );
}

export function SearchDialog({ open, onClose, releases, onOpenRelease }) {
  if (!open) return null;
  return (
    <SearchDialogPanel
      releases={releases}
      onClose={onClose}
      onOpenRelease={onOpenRelease}
    />
  );
}
