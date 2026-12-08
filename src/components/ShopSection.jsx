import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Check,
  Flame,
  Award,
  Truck,
  Search,
  Package,
} from 'lucide-react';
import { COFFEE_PRODUCTS, GRIND_OPTIONS } from '../data/products';
import TastingProfileBars from './TastingProfileBars';
import RoastScheduleRibbon from './RoastScheduleRibbon';

function BaristaArtwork({ product }) {
  const kind = product.isBaristaBottle;

  if (kind === 'syrup' || kind === 'puree') {
    const isPuree = kind === 'puree';
    return (
      <svg viewBox="0 0 220 220" className="cf-prod-svg" aria-hidden="true">
        <defs>
          <linearGradient id={`btl-${product.id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={isPuree ? '#6e1723' : '#7a4216'} />
            <stop offset="32%" stopColor={product.accent} />
            <stop offset="72%" stopColor={isPuree ? '#851e2c' : '#965420'} />
            <stop offset="100%" stopColor="#2b1106" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="197" rx="44" ry="9" fill="rgba(34,15,5,0.2)" />
        {/* Bottle Cap & Neck */}
        <rect x="99" y="20" width="22" height="16" rx="3" fill="#1e0d05" />
        <rect x="98" y="34" width="24" height="5" rx="1.5" fill="#d8b274" />
        <path
          d="M101,39 L119,39 L124,68 C138,77 142,88 142,104 L142,186 C142,192 137,196 130,196 L90,196 C83,196 78,192 78,186 L78,104 C78,88 82,77 96,68 Z"
          fill={`url(#btl-${product.id})`}
        />
        {/* Specular glass highlight */}
        <path
          d="M85,92 L92,92 L92,188 L85,188 Z"
          fill="rgba(255,255,255,0.28)"
        />
        {/* Cream Studio Label */}
        <rect x="83" y="102" width="54" height="68" rx="6" fill="#faf4ec" />
        <text
          x="110"
          y="121"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="900"
          fontFamily="Outfit, sans-serif"
          fill="#2b1509"
        >
          LARANTE
        </text>
        <text
          x="110"
          y="132"
          textAnchor="middle"
          fontSize="6.8"
          fontWeight="700"
          fontFamily="Outfit, sans-serif"
          fill="#8c5428"
          letterSpacing="1"
        >
          {isPuree ? 'FRUIT PUREE' : 'BARISTA SYRUP'}
        </text>
        <line x1="91" y1="139" x2="129" y2="139" stroke="#e0cdb8" strokeWidth="1" />
        <text
          x="110"
          y="153"
          textAnchor="middle"
          fontSize="8"
          fontWeight="800"
          fill={product.accent}
        >
          {product.weightLabel}
        </text>
        <text
          x="110"
          y="163"
          textAnchor="middle"
          fontSize="6"
          fontWeight="700"
          fill="#5c351b"
        >
          by chetrefyl
        </text>
      </svg>
    );
  }

  if (kind === 'sauce' || kind === 'base') {
    return (
      <svg viewBox="0 0 220 220" className="cf-prod-svg" aria-hidden="true">
        <defs>
          <linearGradient id={`jug-${product.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={product.accent} />
            <stop offset="100%" stopColor="#221007" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="196" rx="56" ry="10" fill="rgba(34,15,5,0.2)" />
        {/* Pump / Cap */}
        <rect x="96" y="28" width="28" height="14" rx="4" fill="#1e0e06" />
        <path d="M110,22 L134,22 L138,29 L110,29 Z" fill="#d8b274" />
        {/* 2.5 KG Professional Barister Jug */}
        <rect
          x="66"
          y="42"
          width="88"
          height="152"
          rx="16"
          fill={`url(#jug-${product.id})`}
        />
        <rect x="74" y="52" width="10" height="132" rx="5" fill="rgba(255,255,255,0.14)" />
        <rect x="76" y="82" width="68" height="82" rx="8" fill="#faf4ec" />
        <text
          x="110"
          y="104"
          textAnchor="middle"
          fontSize="10"
          fontWeight="900"
          fontFamily="Outfit, sans-serif"
          fill="#2b1509"
        >
          LARANTE
        </text>
        <text
          x="110"
          y="117"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="800"
          fill="#8c5428"
        >
          {kind === 'sauce' ? 'GOURMET BAR SOS' : 'REFRESHER BAZ'}
        </text>
        <line x1="86" y1="125" x2="134" y2="125" stroke="#decbb6" strokeWidth="1.2" />
        <text
          x="110"
          y="143"
          textAnchor="middle"
          fontSize="10"
          fontWeight="900"
          fill={product.accent}
        >
          {product.weightLabel}
        </text>
        <text
          x="110"
          y="156"
          textAnchor="middle"
          fontSize="6.5"
          fontWeight="700"
          fill="#5c351b"
        >
          PROFESYONEL SERİ
        </text>
      </svg>
    );
  }

  // Sculpted Specialty Valve Coffee / Powder / Tea Bag SVG with Macro Shaded Arabica Bean Emblem
  return (
    <svg viewBox="0 0 220 220" className="cf-prod-svg" aria-hidden="true">
      <defs>
        <linearGradient id={`bag-${product.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={product.accent} />
          <stop offset="55%" stopColor="#35190b" />
          <stop offset="100%" stopColor="#1b0b04" />
        </linearGradient>
        <radialGradient id={`bean-${product.id}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#8c4d27" />
          <stop offset="48%" stopColor={product.beanColor || '#3B1B0C'} />
          <stop offset="100%" stopColor="#1c0a03" />
        </radialGradient>
      </defs>
      <ellipse cx="110" cy="195" rx="58" ry="10" fill="rgba(34,15,5,0.22)" />
      <path
        d="M64,34 L156,34 L166,184 C166,190 160,194 152,194 L68,194 C60,194 54,190 54,184 Z"
        fill={`url(#bag-${product.id})`}
      />
      <path
        d="M66,34 L77,34 L71,192 L62,191 Z"
        fill="rgba(255,245,235,0.08)"
      />
      <rect x="63" y="27" width="94" height="11" rx="3" fill="#1a0b04" />
      <line
        x1="66"
        y1="43"
        x2="154"
        y2="43"
        stroke="rgba(219,182,120,0.45)"
        strokeWidth="1.2"
      />
      <circle cx="110" cy="55" r="5.5" fill="rgba(255,245,234,0.2)" />
      <circle cx="110" cy="55" r="2.2" fill="#dbb678" />

      <rect x="70" y="72" width="80" height="95" rx="8" fill="#f8f2ea" />
      <rect
        x="72.5"
        y="74.5"
        width="75"
        height="90"
        rx="6"
        fill="none"
        stroke="#e5d5c3"
        strokeWidth="0.9"
      />
      <text
        x="110"
        y="92"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="900"
        fontFamily="Outfit, sans-serif"
        fill="#2b1509"
      >
        chetrefyl
      </text>
      <text
        x="110"
        y="103"
        textAnchor="middle"
        fontSize="7.5"
        fontWeight="800"
        fontFamily="Outfit, sans-serif"
        fill="#8c5428"
        letterSpacing="1.2"
      >
        LARANTE ROAST
      </text>
      <line x1="82" y1="110" x2="138" y2="110" stroke="#decbb6" strokeWidth="1.2" />

      <g transform="translate(110 131) rotate(-18)">
        <ellipse cx="1.2" cy="2" rx="10.5" ry="14.5" fill="rgba(34,14,4,0.18)" />
        <ellipse cx="0" cy="0" rx="10.2" ry="14.4" fill={`url(#bean-${product.id})`} />
        <ellipse cx="-3.8" cy="-3.2" rx="3" ry="7" fill="rgba(255,220,185,0.2)" />
        <path
          d="M-1,-12.5 C2.6,-4.5 -2.6,4.5 0.8,12.5"
          fill="none"
          stroke="#1a0802"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M-1,-12 C2.4,-4.5 -2.4,4.5 0.8,12"
          fill="none"
          stroke="#e4be90"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
      <text
        x="110"
        y="158"
        textAnchor="middle"
        fontSize="7.5"
        fontWeight="800"
        fill="#5b341a"
      >
        {product.weightLabel}
      </text>
    </svg>
  );
}

export default function ShopSection({
  onAddToCart,
  onOpenSampleModal,
  isStandalonePage = false,
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrinds, setSelectedGrinds] = useState({});
  const [selectedFlavors, setSelectedFlavors] = useState({});
  const [justAddedId, setJustAddedId] = useState(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return COFFEE_PRODUCTS.filter((p) => {
      const catMatch = activeCategory === 'all' || p.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const inTitle =
        p.name.toLocaleLowerCase('tr-TR').includes(q) ||
        p.subtitle.toLocaleLowerCase('tr-TR').includes(q) ||
        p.description.toLocaleLowerCase('tr-TR').includes(q);
      const inFlavors =
        p.flavors &&
        p.flavors.some((f) => f.toLocaleLowerCase('tr-TR').includes(q));
      return inTitle || inFlavors;
    });
  }, [activeCategory, searchQuery]);

  const handleAdd = (product) => {
    const chosenFlavor = product.flavors
      ? selectedFlavors[product.id] || product.flavors[0]
      : null;
    const chosenGrind = product.hasGrind
      ? selectedGrinds[product.id] || GRIND_OPTIONS[0]
      : null;

    const optionDetail = [chosenFlavor, chosenGrind].filter(Boolean).join(' • ') || product.weightLabel;

    onAddToCart({
      cartKey: `${product.id}-${optionDetail}`,
      id: product.id,
      name: chosenFlavor ? `${product.name} (${chosenFlavor})` : product.name,
      weight: product.weightLabel,
      grind: chosenGrind || `Koli İçi: ${product.caseCount} Adet`,
      price: product.price,
      accent: product.accent,
    });

    setJustAddedId(product.id);
    setTimeout(() => {
      setJustAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  return (
    <section
      className={`cf-shop-section ${isStandalonePage ? 'cf-page-top-pad' : ''}`}
      id="kahve-katalog"
    >
      <div className="cf-container">
        {isStandalonePage && (
          <div className="cf-page-hero-banner">
            <div>
              <span className="cf-eyebrow cf-eyebrow--sand">
                CHETREFYL × LARANTE COFFEE • GÜNCEL KATALOG
              </span>
              <h1>Kahve, Barista Sos & İçecek Çözümleri</h1>
              <p>
                Kendi kavurma tamburumuzdan çıkan 1000 gr nitelikli espresso ve
                yöresel çekirdekler, 54 çeşit şurup, 24 meyve püresi, 2.5 kg bar
                sosları ve doğal bitki çayları.
              </p>
            </div>
            <div className="cf-page-hero-stats">
              <div>
                <strong>12 Ülke</strong>
                <span>Single Origin Çekirdek</span>
              </div>
              <div>
                <strong>90+ Çeşit</strong>
                <span>Şurup, Püre & Bar Sos</span>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Weekly GOLDEN Roast Schedule + HoReCa Sample CTA */}
        <RoastScheduleRibbon onOpenSampleModal={onOpenSampleModal} />

        {/* Top Trust Strip */}
        <div className="cf-trust-bar">
          <div className="cf-trust-item">
            <Flame size={18} />
            <span>GOLDEN Tamburda Haftalık Taze Kavrum</span>
          </div>
          <div className="cf-trust-item">
            <Award size={18} />
            <span>Ücretsiz Öğütme & Barista Reçete Desteği</span>
          </div>
          <div className="cf-trust-item">
            <Truck size={18} />
            <span>Bireysel Paket & Kafe Koli Tedarik İmkanı</span>
          </div>
        </div>

        {/* Section Header + Search */}
        <div className="cf-shop-header">
          <div>
            <span className="cf-eyebrow cf-eyebrow--mocha">
              RESMİ ÜRÜN & FİYAT LİSTESİ
            </span>
            <h2 className="cf-shop-title">KAHVE & BARİSTA SEÇKİSİ.</h2>
          </div>

          <div className="cf-search-box">
            <Search size={16} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kahve, yöre veya şurup aroması ara (ör: Yuzu, Cappadocia)..."
              aria-label="Ürün veya aroma ara"
            />
          </div>
        </div>

        <div
          className="cf-filter-tabs cf-filter-tabs--spaced"
          role="tablist"
          aria-label="Kahve ve Barista Kategorileri"
        >
          {[
            { id: 'all', label: 'Tümü' },
            { id: 'harman', label: 'Espresso & Filtre Harman' },
            { id: 'yoresel', label: 'Single Origin (12 Ülke)' },
            { id: 'turk-kahvesi', label: 'Türk & Geleneksel Kahve' },
            { id: 'barista-sos', label: 'Şurup • Püre • Bar Sos' },
            { id: 'toz-cay', label: 'Toz İçecek & Bitki Çayı' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === tab.id}
              className={`cf-filter-tab ${
                activeCategory === tab.id ? 'is-active' : ''
              }`}
              onClick={() => setActiveCategory(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="cf-empty-results" role="status">
            <Search size={28} />
            <h3>Aradığınız kritere uygun ürün bulunamadı.</h3>
            <p>
              Farklı bir kahve yöresi, şurup aroması ya da kategori seçerek
              tüm kataloğu yeniden inceleyebilirsiniz.
            </p>
            <button
              type="button"
              className="cf-btn cf-btn--dark"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
            >
              Filtreleri Temizle
            </button>
          </div>
        ) : (
          <div className="cf-product-grid">
            {filtered.map((product) => {
              const curGrind = selectedGrinds[product.id] || GRIND_OPTIONS[0];
              const curFlavor = product.flavors
                ? selectedFlavors[product.id] || product.flavors[0]
                : '';
              const isAdded = justAddedId === product.id;

              return (
                <article key={product.id} className="cf-product-card">
                  <div className="cf-product-card__visual">
                    <span className="cf-product-badge">{product.badge}</span>
                    <BaristaArtwork product={product} />
                    {product.roastLevel ? (
                      <div
                        className="cf-roast-dots"
                        title={`Kavrum Derecesi: ${product.roastLabel}`}
                      >
                        <span>{product.roastLabel}</span>
                        <div className="cf-roast-dots__row">
                          {[1, 2, 3, 4, 5].map((lvl) => (
                            <i
                              key={lvl}
                              className={
                                lvl <= product.roastLevel ? 'is-filled' : ''
                              }
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="cf-roast-dots">
                        <span>Koli İçi: {product.caseCount} Adet</span>
                      </div>
                    )}
                  </div>

                  <div className="cf-product-card__body">
                    <span className="cf-product-origin">{product.origin}</span>
                    <h3 className="cf-product-name">{product.name}</h3>
                    <p className="cf-product-notes">{product.subtitle}</p>
                    <p className="cf-product-desc">{product.description}</p>

                    {product.tastingProfile && (
                      <TastingProfileBars
                        profile={product.tastingProfile}
                        brewMethods={product.brewMethods}
                      />
                    )}

                    <div className="cf-product-config">
                      {product.flavors && (
                        <label className="cf-select-label">
                          <span>{product.flavorLabel || 'Çeşit Seçin'}:</span>
                          <select
                            className="cf-grind-select"
                            value={curFlavor}
                            onChange={(e) =>
                              setSelectedFlavors((prev) => ({
                                ...prev,
                                [product.id]: e.target.value,
                              }))
                            }
                          >
                            {product.flavors.map((fl) => (
                              <option key={fl} value={fl}>
                                {fl}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      {product.hasGrind && (
                        <label className="cf-select-label">
                          <span>Öğütme Derecesi:</span>
                          <select
                            className="cf-grind-select"
                            value={curGrind}
                            onChange={(e) =>
                              setSelectedGrinds((prev) => ({
                                ...prev,
                                [product.id]: e.target.value,
                              }))
                            }
                          >
                            {GRIND_OPTIONS.map((g) => (
                              <option key={g} value={g}>
                                {g}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      <div className="cf-equip-specs">
                        <Package size={14} />
                        <span>Ambalaj: {product.weightLabel}</span>
                        <span>•</span>
                        <span>Koli: {product.caseCount} Adet</span>
                      </div>
                    </div>

                    <div className="cf-product-card__footer">
                      <div className="cf-price-block">
                        <span className="cf-price">
                          {product.price.toLocaleString('tr-TR')} ₺
                        </span>
                        <small>{product.weightLabel} Birim Fiyatı</small>
                      </div>

                      <button
                        type="button"
                        className={`cf-add-btn ${isAdded ? 'is-added' : ''}`}
                        onClick={() => handleAdd(product)}
                      >
                        {isAdded ? (
                          <>
                            <Check size={16} />
                            <span>Eklendi</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={16} />
                            <span>Sepete Ekle</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
