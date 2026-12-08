import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Check,
  Snowflake,
  Clock,
  Scale,
  Search,
  Sparkles,
} from 'lucide-react';
import { PASTRY_PRODUCTS } from '../data/products';

const PASTRY_TABS = [
  { id: 'all', label: 'Tümü (38 Çeşit)' },
  { id: 'dilimli-pasta', label: 'Bütün Dilimli Pastalar' },
  { id: 'cheesecake', label: 'Cheesecake Serisi' },
  { id: 'mono-pasta', label: 'Mono • Cube • Dome' },
  { id: 'cup', label: 'Magnolia & Kaşık Cup' },
  { id: 'brownie-sufle', label: 'Brownie & Sıcak Sufle' },
];

export default function PastriesPage({ onAddToCart }) {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return PASTRY_PRODUCTS.filter((item) => {
      const catOk = activeTab === 'all' || item.subCategory === activeTab;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.name.toLocaleLowerCase('tr-TR').includes(q) ||
        item.ingredients.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [activeTab, searchQuery]);

  const handleAddPastry = (pastry) => {
    onAddToCart({
      cartKey: `${pastry.id}-kutu`,
      id: pastry.id,
      name: pastry.name,
      weight: `${pastry.boxCount} ${pastry.unitType} / Kutu`,
      grind: pastry.portionWeight,
      price: pastry.price,
      accent: '#7D3522',
    });
    setJustAddedId(pastry.id);
    setTimeout(() => {
      setJustAddedId((prev) => (prev === pastry.id ? null : prev));
    }, 1200);
  };

  return (
    <section className="cf-pastry-page cf-page-top-pad">
      <div className="cf-container">
        {/* Luxury Patisserie Editorial Hero with Real 5-Cake Studio Photo */}
        <div className="cf-pastry-hero">
          <div className="cf-pastry-hero__copy">
            <span className="cf-eyebrow cf-eyebrow--sand">
              CHETREFYL × GASTRO CAKE • ARTISAN PATISSERIE
            </span>
            <h1>Kahvenin Yanına Yakışan Şef İşi Pastalar.</h1>
            <p>
              Gerçek Antep fıstığı, Belçika stili çikolata ve yüksek meyve oranlı
              pürelerle hazırlanan tüm pastalarımız <strong>-18°C şoklama</strong>{' '}
              teknolojisiyle ilk günkü tazeliğinde teslim edilir; vitrinde{' '}
              <strong>+4°C&apos;de 72 saat</strong> sıfır fireyle servis edilir.
            </p>

            <div className="cf-pastry-ColdBadges">
              <div className="cf-cold-pill">
                <Snowflake size={16} />
                <span>-18°C&apos;de 6 Ay Saklama</span>
              </div>
              <div className="cf-cold-pill">
                <Clock size={16} />
                <span>+4°C&apos;de 72 Saat Raf Ömrü</span>
              </div>
              <div className="cf-cold-pill">
                <Sparkles size={16} />
                <span>Hazır Porsiyonlu • 150 ₺ / Adet</span>
              </div>
            </div>
          </div>

          <div className="cf-pastry-hero__media">
            <img
              src="/media/cakes-hero.jpg"
              alt="Chetrefyl Artisan Pasta Koleksiyonu"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="cf-shop-header">
          <div>
            <span className="cf-eyebrow cf-eyebrow--mocha">
              PASTA & TATLI KATALOĞU
            </span>
            <h2 className="cf-shop-title">38 İMZA REÇETE.</h2>
          </div>

          <div className="cf-search-box">
            <Search size={16} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pasta veya içerik ara (ör: Antep fıstığı, Lotus, Vişne)..."
              aria-label="Pasta ara"
            />
          </div>
        </div>

        <div
          className="cf-filter-tabs cf-filter-tabs--spaced"
          role="tablist"
          aria-label="Pasta Kategorileri"
        >
          {PASTRY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`cf-filter-tab ${
                activeTab === tab.id ? 'is-active' : ''
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Studio Cutout Pastry Cards Grid */}
        {filtered.length === 0 ? (
          <div className="cf-empty-results" role="status">
            <Search size={28} />
            <h3>Aradığınız kritere uygun pasta bulunamadı.</h3>
            <p>
              Farklı bir içerik veya kategori deneyebilir ya da tüm 38 çeşit
              artisan pastamızı tekrar listeleyebilirsiniz.
            </p>
            <button
              type="button"
              className="cf-btn cf-btn--dark"
              onClick={() => {
                setSearchQuery('');
                setActiveTab('all');
              }}
            >
              Filtreleri Temizle
            </button>
          </div>
        ) : (
          <div className="cf-product-grid">
            {filtered.map((pastry) => {
              const unitSlicePrice = Math.round(pastry.price / pastry.boxCount);
              const isAdded = justAddedId === pastry.id;

              return (
                <article
                  key={pastry.id}
                  className="cf-product-card cf-product-card--pastry"
                >
                  <div className="cf-product-card__visual cf-pastry-visual">
                    <span className="cf-product-badge">{pastry.badge}</span>
                    <img
                      src={pastry.image}
                      alt={pastry.name}
                      className="cf-pastry-cutout-img"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="cf-roast-dots">
                      <span>
                        Kutu İçi: {pastry.boxCount} {pastry.unitType}
                      </span>
                    </div>
                  </div>

                  <div className="cf-product-card__body">
                    <span className="cf-product-origin">
                      BİRİM MALİYET: {unitSlicePrice} ₺ / {pastry.unitType.toUpperCase()}
                    </span>
                    <h3 className="cf-product-name">{pastry.name}</h3>
                    <p className="cf-product-desc">
                      <strong>İçindekiler:</strong> {pastry.ingredients}
                    </p>

                    <div className="cf-pastry-specs-grid">
                      <div>
                        <Scale size={14} />
                        <span>{pastry.portionWeight}</span>
                      </div>
                      <div>
                        <Snowflake size={14} />
                        <span>{pastry.frozenLife}</span>
                      </div>
                      <div>
                        <Clock size={14} />
                        <span>{pastry.fridgeLife}</span>
                      </div>
                    </div>

                    <div className="cf-product-card__footer">
                      <div className="cf-price-block">
                        <span className="cf-price">
                          {pastry.price.toLocaleString('tr-TR')} ₺
                        </span>
                        <small>
                          {pastry.boxCount}&apos;li Kutu Fiyatı ({unitSlicePrice} ₺/adet)
                        </small>
                      </div>

                      <button
                        type="button"
                        className={`cf-add-btn ${isAdded ? 'is-added' : ''}`}
                        onClick={() => handleAddPastry(pastry)}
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
