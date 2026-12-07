import React from 'react';
import { X } from 'lucide-react';
import { STORY_PILLARS } from '../data/products';

export default function StoryModal({ isOpen, onClose, onExploreShop }) {
  if (!isOpen) return null;

  return (
    <div className="bt-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="bt-story-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="Bounce Theory Hikayemiz"
      >
        <div className="bt-story-modal__top">
          <span className="bt-eyebrow bt-eyebrow--mocha">BOUNCE THEORY MANİFESTOSU</span>
          <button
            type="button"
            className="bt-close-btn"
            onClick={onClose}
            aria-label="Kapat"
          >
            <X size={20} />
          </button>
        </div>

        <h3>Kahve Sadece Uyanmak İçin Değil, Ritim Yakalamak İçindir.</h3>
        <p className="bt-story-modal__intro">
          Bounce Theory, yüksek irtifa mikro-lot çekirdeklerin doğal meyvemsi ve
          çikolatamsı karakterini yanık tatlarla gölgelemeden fincana taşımak
          için kuruldu. Her kavrum partisi 15 kiloluk döküm tamburlarda,
          saniyelik sıcaklık verisiyle işlenir.
        </p>

        <div className="bt-pillars-grid">
          {STORY_PILLARS.map((pillar) => (
            <div key={pillar.num} className="bt-pillar-card">
              <span>{pillar.num}</span>
              <h4>{pillar.title}</h4>
              <p>{pillar.desc}</p>
            </div>
          ))}
        </div>

        <div className="bt-story-modal__cta">
          <button
            type="button"
            className="bt-btn bt-btn--dark"
            onClick={() => {
              onClose();
              onExploreShop();
            }}
          >
            Taze Kavrumları İncele
          </button>
        </div>
      </div>
    </div>
  );
}
