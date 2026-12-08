import React, { useState, useEffect } from 'react';
import { ShoppingBag, Sparkles, ArrowRight, Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

const NAV_ITEMS = [
  { id: 'home', path: '/', label: 'Ana Sayfa' },
  { id: 'kahve', path: '/kahve', label: 'Kahve & Barista' },
  { id: 'pastalar', path: '/pastalar', label: 'Artisan Pastalar' },
  { id: 'egitim', path: '/barista-egitimi', label: 'Barista Eğitimi' },
  { id: 'hakkimizda', path: '/hakkimizda', label: 'Hakkımızda' },
  { id: 'sss', path: '/sss', label: 'S.S.S.' },
];

export default function Navbar({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  lightMode,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleNav = (pageId) => {
    setMobileMenuOpen(false);
    onNavigate(pageId);
  };

  const handleLinkClick = (e, pageId) => {
    if (
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      e.button === 0
    ) {
      e.preventDefault();
      handleNav(pageId);
    }
  };

  return (
    <header className={`cf-navbar ${lightMode ? 'cf-navbar--light' : ''}`}>
      <div className="cf-navbar__inner">
        <BrandLogo
          variant={lightMode ? 'espresso' : 'cream'}
          size="nav"
          href="/"
          onClick={() => handleNav('home')}
        />

        <nav className="cf-nav-links" aria-label="Ana Menü">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.path}
              className={activePage === item.id ? 'is-current' : ''}
              aria-current={activePage === item.id ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="cf-nav-actions">
          <a
            href="/pastalar"
            className="cf-icon-pill cf-hide-sm"
            onClick={(e) => handleLinkClick(e, 'pastalar')}
          >
            <Sparkles size={14} />
            <span>Pasta Kataloğu</span>
          </a>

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
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav className="cf-mobile-nav-sheet" aria-label="Mobil Menü">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.path}
              className={activePage === item.id ? 'is-current' : ''}
              aria-current={activePage === item.id ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, item.id)}
            >
              <span>{item.label}</span>
              <ArrowRight size={15} />
            </a>
          ))}
        </nav>
      )}

      {/* Floating Promo Pill on Home Hero Top-Right */}
      <div
        className={`cf-new-in-wrap ${
          activePage !== 'home' || lightMode ? 'is-hidden' : ''
        }`}
      >
        <a
          href="/pastalar"
          className="cf-new-in-pill"
          onClick={(e) => handleLinkClick(e, 'pastalar')}
        >
          <span>YENİ • 38 ÇEŞİT ARTISAN PASTA</span>
          <ArrowRight size={13} />
        </a>
      </div>
    </header>
  );
}
