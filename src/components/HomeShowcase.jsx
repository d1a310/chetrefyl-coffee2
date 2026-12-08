import React from 'react';
import { ArrowRight, ShoppingBag, Snowflake, Flame, HelpCircle, GraduationCap } from 'lucide-react';
import {
  COFFEE_PRODUCTS,
  PASTRY_PRODUCTS,
  FAQ_ITEMS,
} from '../data/products';
import TastingProfileBars from './TastingProfileBars';
import RoastScheduleRibbon from './RoastScheduleRibbon';
import PairingConcierge from './PairingConcierge';

/**
 * Curated Below-the-Fold Home Page Sections right underneath the 430vh 3D Coffee Scroll Stage.
 * Keeps the Home DOM sleek & fast while connecting smoothly into Kahve, Pastalar, Hakkımızda & S.S.S.
 */
export default function HomeShowcase({
  onNavigate,
  onAddToCart,
  onAddBundle,
  onOpenSampleModal,
}) {
  const featuredCoffees = COFFEE_PRODUCTS.filter((p) => p.featuredHome);
  const featuredPastries = PASTRY_PRODUCTS.filter((p) => p.featuredHome);

  return (
    <div className="cf-home-below">
      {/* 1. SIGNATURE COFFEE & BARISTA HIGHLIGHTS */}
      <section className="cf-home-band cf-home-band--cream">
        <div className="cf-container">
          <RoastScheduleRibbon onOpenSampleModal={onOpenSampleModal} />

          <div className="cf-band-head">
            <div>
              <span className="cf-eyebrow cf-eyebrow--mocha">
                LARANTE COFFEE • TAZE KAVRUM
              </span>
              <h2 className="cf-shop-title">İMZA KAHVE HARMANLARIMIZ.</h2>
            </div>
            <button
              type="button"
              className="cf-btn cf-btn--dark"
              onClick={() => onNavigate('kahve')}
            >
              <span>Tüm Kahve &amp; Şurupları Gör</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="cf-home-mini-grid cf-home-mini-grid--3">
            {featuredCoffees.map((coffee) => (
              <article key={coffee.id} className="cf-mini-card">
                <div className="cf-mini-card__top">
                  <span className="cf-product-badge">{coffee.badge}</span>
                  <span className="cf-mini-weight">{coffee.weightLabel}</span>
                </div>
                <h3>{coffee.name}</h3>
                <p className="cf-product-notes">{coffee.subtitle}</p>
                <p className="cf-mini-desc">{coffee.description}</p>
                {coffee.tastingProfile && (
                  <TastingProfileBars
                    profile={coffee.tastingProfile}
                    compact
                  />
                )}
                <div className="cf-mini-card__foot">
                  <strong>{coffee.price.toLocaleString('tr-TR')} ₺</strong>
                  <button
                    type="button"
                    className="cf-add-btn"
                    onClick={() =>
                      onAddToCart({
                        cartKey: `${coffee.id}-Çekirdek (Öğütülmemiş)`,
                        id: coffee.id,
                        name: coffee.name,
                        weight: coffee.weightLabel,
                        grind: 'Çekirdek (Öğütülmemiş)',
                        price: coffee.price,
                        accent: coffee.accent,
                      })
                    }
                  >
                    <ShoppingBag size={15} />
                    <span>Sepete Ekle</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 2. ARTISAN PATISSERIE SHOWCASE (Real Studio Cutout Photos!) */}
      <section className="cf-home-band cf-home-band--oat">
        <div className="cf-container">
          <div className="cf-band-head">
            <div>
              <span className="cf-eyebrow cf-eyebrow--mocha">
                GASTRO CAKE • SOĞUK ZİNCİR PATISSERIE
              </span>
              <h2 className="cf-shop-title">ESPRESSONUN EN TATLI EŞLİKÇİSİ.</h2>
            </div>
            <button
              type="button"
              className="cf-btn cf-btn--dark"
              onClick={() => onNavigate('pastalar')}
            >
              <span>38 Çeşit Pastayı İncele</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="cf-home-mini-grid cf-home-mini-grid--4">
            {featuredPastries.map((pastry) => (
              <article
                key={pastry.id}
                className="cf-mini-pastry-card"
              >
                <div className="cf-mini-pastry-card__img">
                  <span className="cf-product-badge">{pastry.badge}</span>
                  <img
                    src={pastry.image}
                    alt={pastry.name}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="cf-mini-pastry-card__body">
                  <small>
                    {pastry.boxCount} {pastry.unitType} •{' '}
                    <Snowflake size={12} style={{ verticalAlign: '-2px' }} />{' '}
                    {pastry.fridgeLife}
                  </small>
                  <h3>{pastry.name}</h3>
                  <p>{pastry.ingredients}</p>
                  <div className="cf-mini-card__foot">
                    <div>
                      <strong>{pastry.price.toLocaleString('tr-TR')} ₺</strong>
                      <span className="cf-unit-hint">
                        {' '}
                        ({Math.round(pastry.price / pastry.boxCount)} ₺/adet)
                      </span>
                    </div>
                    <button
                      type="button"
                      className="cf-icon-add"
                      onClick={() =>
                        onAddToCart({
                          cartKey: `${pastry.id}-kutu`,
                          id: pastry.id,
                          name: pastry.name,
                          weight: `${pastry.boxCount} ${pastry.unitType} / Kutu`,
                          grind: pastry.portionWeight,
                          price: pastry.price,
                          accent: '#7D3522',
                        })
                      }
                      title="Sepete Ekle"
                    >
                      <ShoppingBag size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5 INTERACTIVE 15-SECOND COFFEE & PASTRY PAIRING CONCIERGE */}
      <PairingConcierge onAddBundle={onAddBundle} />

      {/* 3. BARISTA ACADEMY SPOTLIGHT */}
      <section className="cf-home-band cf-home-band--cream">
        <div className="cf-container">
          <div className="cf-academy-banner">
            <div className="cf-academy-banner__copy">
              <span className="cf-eyebrow cf-eyebrow--sand">
                <GraduationCap size={14} style={{ verticalAlign: '-2px' }} />{' '}
                CHETREFYL BARİSTA AKADEMİSİ • SERTİFİKALI EĞİTİM
              </span>
              <h2>Çekirdekten Latte Art&apos;a Uygulamalı Barista Eğitimi.</h2>
              <p>
                Kendi kavurma evimiz ve profesyonel espresso barımızda bireysel
                katılımcılara ve kafe/otel ekiplerine %85 makine başı pratikle
                temel, ileri seviye latte art ve kurumsal bar yönetimi eğitimi
                veriyoruz.
              </p>
              <div className="cf-cta-row">
                <button
                  type="button"
                  className="cf-btn cf-btn--cream"
                  onClick={() => onNavigate('egitim')}
                >
                  <span>Eğitim Programlarını İncele</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
            <div className="cf-academy-banner__media">
              <img
                src="/media/latte-team.jpg"
                alt="Chetrefyl Barista Eğitimi ve Latte Art Pratiği"
                style={{ objectPosition: '50% 82%' }}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. ROASTERY STORY & FAQ TEASER SPLIT */}
      <section className="cf-home-band cf-home-band--dark">
        <div className="cf-container cf-home-split-teaser">
          <div className="cf-roastery-teaser-card">
            <div className="cf-roastery-teaser-card__media">
              <img
                src="/media/roaster-front.jpg"
                alt="Chetrefyl GOLDEN Kahve Kavurma Atölyesi"
                style={{ objectPosition: '50% 45%' }}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="cf-roastery-teaser-card__body">
              <span className="cf-eyebrow cf-eyebrow--sand">
                <Flame size={13} style={{ verticalAlign: '-2px' }} /> KENDİ
                KAVURMA EVİMİZ
              </span>
              <h3>GOLDEN Tamburda Haftalık Taze Kavrum.</h3>
              <p>
                Aracı değil, üreticiyiz. Atölyemizin canlı kavrum videosunu, PLC
                kalite kontrol sürecimizi ve hikayemizi keşfedin.
              </p>
              <button
                type="button"
                className="cf-btn cf-btn--cream"
                onClick={() => onNavigate('hakkimizda')}
              >
                <span>Hakkımızda &amp; Atölye Videosu</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="cf-faq-teaser-card">
            <span className="cf-eyebrow cf-eyebrow--sand">
              <HelpCircle size={13} style={{ verticalAlign: '-2px' }} /> SIKÇA
              SORULAN SORULAR
            </span>
            <h3>Aklınıza Takılanları Hızlıca Yanıtlayalım.</h3>
            <ul className="cf-faq-mini-list">
              {FAQ_ITEMS.slice(0, 3).map((f) => (
                <li key={f.q}>
                  <strong>{f.q}</strong>
                  <p>{f.a}</p>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="cf-btn cf-btn--ghost-light"
              onClick={() => onNavigate('sss')}
            >
              <span>Tüm S.S.S. &amp; Kurumsal Tedarik Formu</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
