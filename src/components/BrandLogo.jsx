import React from 'react';

/**
 * Renders the adapted Chetrefyl brand mark ("chetrefyl© — işler çetrefilleşti?")
 * extracted cleanly from the original logo and harmonized into warm cream/gold & deep espresso.
 */
export default function BrandLogo({
  variant = 'cream', // 'cream' (for dark espresso backgrounds) | 'espresso' (for light cream backgrounds)
  size = 'nav', // 'nav' | 'splash' | 'footer'
  href,
  onClick,
  className = '',
}) {
  const src =
    variant === 'espresso'
      ? '/media/logo-espresso.png'
      : '/media/logo-cream.png';

  const content = (
    <img
      src={src}
      alt="chetrefyl — işler çetrefilleşti?"
      className={`cf-brand-img cf-brand-img--${size}`}
      decoding="async"
      draggable={false}
    />
  );

  if (href) {
    return (
      <a
        href={href}
        className={`cf-logo-btn ${className}`}
        onClick={(e) => {
          if (
            onClick &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.shiftKey &&
            !e.altKey &&
            e.button === 0
          ) {
            e.preventDefault();
            onClick(e);
          }
        }}
        aria-label="chetrefyl Ana Sayfa"
      >
        {content}
      </a>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        className={`cf-logo-btn ${className}`}
        onClick={onClick}
        aria-label="chetrefyl Ana Sayfa"
      >
        {content}
      </button>
    );
  }

  return <div className={`cf-logo-static ${className}`}>{content}</div>;
}
