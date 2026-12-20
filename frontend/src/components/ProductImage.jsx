import { useState } from 'react';

/**
 * Product image with a neutral fallback. The mock catalogue points at a
 * placeholder host that no longer resolves, so a failed load is the normal
 * case here and must not leave a broken-image icon.
 */
export default function ProductImage({ src, name, className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div className={`product-image product-image-fallback ${className}`} role="img" aria-label={name}>
        <span aria-hidden="true">{name?.trim().charAt(0).toUpperCase() || '?'}</span>
      </div>
    );
  }
  return (
    <img
      className={`product-image ${className}`}
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
}
