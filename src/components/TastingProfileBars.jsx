import React from 'react';

const METRICS = [
  { key: 'body', label: 'Gövde' },
  { key: 'roast', label: 'Kavrum' },
  { key: 'acidity', label: 'Asidite' },
  { key: 'sweetness', label: 'Tatlılık' },
];

/**
 * Nitelikli kahve kartları için 4 eksenli tadım profili çubukları ve demleme yöntemi rozetleri.
 */
export default function TastingProfileBars({
  profile,
  brewMethods,
  compact = false,
}) {
  if (!profile) return null;

  return (
    <div className={`bt-tasting ${compact ? 'is-compact' : ''}`}>
      <div className="bt-tasting__grid">
        {METRICS.map(({ key, label }) => {
          const val = Math.max(1, Math.min(5, profile[key] || 3));
          return (
            <div key={key} className="bt-tasting__row">
              <span className="bt-tasting__label">{label}</span>
              <span
                className="bt-tasting__segs"
                aria-label={`${label} 5 üzerinden ${val}`}
              >
                {[1, 2, 3, 4, 5].map((step) => (
                  <i
                    key={step}
                    className={step <= val ? 'is-on' : ''}
                  />
                ))}
              </span>
            </div>
          );
        })}
      </div>

      {!compact && brewMethods && brewMethods.length > 0 && (
        <div className="bt-brew-tags">
          {brewMethods.map((method) => (
            <span key={method} className="bt-brew-tag">
              {method}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
