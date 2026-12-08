import React, { useState } from 'react';
import { ShoppingBag, Sparkles, ArrowRight, Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

const NAV_ITEMS = [
  { id: 'home', label: 'Ana Sayfa' },
  { id: 'kahve', label: 'Kahve & Barista' },
  { id: 'pastalar', label: 'Artisan Pastalar' },
  { id: 'egitim', label: 'Barista Eğitimi' },
  { id: 'hakkimizda', label: 'Hakkımızda' },
  { id: 'sss', label: 'S.S.S.' },
];

export default function Navbar({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  lightMode,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (pageId) => {
    setMobileMenuOpen(false);
    onNavigate(pageId);
  };

  return (
    <header className={`cf-navbar ${lightMode ? 'cf-navbar--light' : ''}`}>
      <div className="cf-navbar__inner">
        <BrandLogo
          variant={lightMode ? 'espresso' : 'cream'}
          size="nav"
          onClick={() => handleNav('home')}
        />

        <nav className="cf-nav-links" aria-label="Ana Menü">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={activePage === item.id ? 'is-current' : ''}
              onClick={() => handleNav(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="cf-nav-actions">
          <button
            type="button"
            className="cf-icon-pill cf-hide-sm"
            onClick={() => handleNav('pastalar')}
          >
            <Sparkles size={14} />
            <span>Pasta Kataloğu</span>
          </button>

          <button
            type="button"
            className="cf-cart-btn"
            onClick={onOpenCart}
            aria-label={`Sepeti Aç (${cartCount} ürün)`}
          >
            <ShoppingBag size={16} />
            <span>Sepet</span>
            <span className="cf-cart-badge">{cartCount}</span>
          </button>

          <button
            type="button"
            className="cf-mobile-toggle"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menüyü Aç/Kapat"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="cf-mobile-nav-sheet">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={activePage === item.id ? 'is-current' : ''}
              onClick={() => handleNav(item.id)}
            >
              <span>{item.label}</span>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
      )}

      {/* Floating Promo Pill on Home Hero Top-Right */}
      <div
        className={`cf-new-in-wrap ${
          activePage !== 'home' || lightMode ? 'is-hidden' : ''
        }`}
      >
        <button
          type="button"
          className="cf-new-in-pill"
          onClick={() => handleNav('pastalar')}
        >
          <span>YENİ • 36 ÇEŞİT ARTISAN PASTA</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </header>
  );
}
