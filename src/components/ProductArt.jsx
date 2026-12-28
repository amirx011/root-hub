import { useState } from 'react';
import { assetUrl } from '../lib/asset.js';
import { RootMark } from './Icons.jsx';

/**
 * Product icons are tiny, so a missing icon falls back to the Root Store mark
 * instead of leaving a broken image in the card, dialog or release row.
 */
export function AppIcon({
  product,
  className,
  width = 52,
  height = 52,
  loading = 'lazy',
}) {
  const [failed, setFailed] = useState(!product.icon);

  if (failed) {
    return (
      <span className={`${className} app-icon app-icon--fallback`} aria-hidden="true">
        <RootMark className="app-icon__mark" />
      </span>
    );
  }

  return (
    <img
      className={className}
      src={assetUrl(product.icon)}
      alt=""
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

/**
 * Wide product artwork with a branded fallback: if the screenshot/banner is
 * missing, the app's logo takes its place; if that is missing too, the Root
 * Store mark does.
 */
export function ProductMedia({ product }) {
  const [mediaFailed, setMediaFailed] = useState(!product.media);
  const [logoFailed, setLogoFailed] = useState(!product.icon);

  if (mediaFailed) {
    return (
      <div
        className="app-card__media-fallback"
        role="img"
        aria-label={`${product.name} logo`}
      >
        {!logoFailed ? (
          <img
            className="app-card__media-fallback-logo"
            src={assetUrl(product.icon)}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <RootMark className="app-card__media-fallback-mark" />
        )}
      </div>
    );
  }

  return (
    <img
      className="app-card__image"
      src={assetUrl(product.media)}
      alt={product.mediaAlt}
      loading="lazy"
      decoding="async"
      onError={() => setMediaFailed(true)}
      onLoad={(event) => {
        if (!event.currentTarget.naturalWidth) setMediaFailed(true);
      }}
    />
  );
}
