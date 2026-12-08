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
    <div className="bt-home-below">
      {/* 1. SIGNATURE COFFEE & BARISTA HIGHLIGHTS */}
      <section className="bt-home-band bt-home-band--cream">
        <div className="bt-container">
          <RoastScheduleRibbon onOpenSampleModal={onOpenSampleModal} />

          <div className="bt-band-head">
            <div>
              <span className="bt-eyebrow bt-eyebrow--mocha">
                LARANTE COFFEE • TAZE KAVRUM
              </span>
              <h2 className="bt-shop-title">İMZA KAHVE HARMANLARIMIZ.</h2>
            </div>
            <button
              type="button"
              className="bt-btn bt-btn--dark"
              onClick={() => onNavigate('kahve')}
            >
              <span>Tüm Kahve &amp; Şurupları Gör</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="bt-home-mini-grid bt-home-mini-grid--3">
            {featuredCoffees.map((coffee) => (
              <article key={coffee.id} className="bt-mini-card">
                <div className="bt-mini-card__top">
                  <span className="bt-product-badge">{coffee.badge}</span>
                  <span className="bt-mini-weight">{coffee.weightLabel}</span>
                </div>
                <h3>{coffee.name}</h3>
                <p className="bt-product-notes">{coffee.subtitle}</p>
                <p className="bt-mini-desc">{coffee.description}</p>
                {coffee.tastingProfile && (
                  <TastingProfileBars
                    profile={coffee.tastingProfile}
                    compact
                  />
                )}
                <div className="bt-mini-card__foot">
                  <strong>{coffee.price.toLocaleString('tr-TR')} ₺</strong>
                  <button
                    type="button"
                    className="bt-add-btn"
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
      <section className="bt-home-band bt-home-band--oat">
        <div className="bt-container">
          <div className="bt-band-head">
            <div>
              <span className="bt-eyebrow bt-eyebrow--mocha">
                GASTRO CAKE • SOĞUK ZİNCİR PATISSERIE
              </span>
              <h2 className="bt-shop-title">ESPRESSONUN EN TATLI EŞLİKÇİSİ.</h2>
            </div>
            <button
              type="button"
              className="bt-btn bt-btn--dark"
              onClick={() => onNavigate('pastalar')}
            >
              <span>36 Çeşit Pastayı İncele</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="bt-home-mini-grid bt-home-mini-grid--4">
            {featuredPastries.map((pastry) => (
              <article
                key={pastry.id}
                className="bt-mini-pastry-card"
              >
                <div className="bt-mini-pastry-card__img">
                  <span className="bt-product-badge">{pastry.badge}</span>
                  <img
                    src={pastry.image}
                    alt={pastry.name}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="bt-mini-pastry-card__body">
                  <small>
                    {pastry.boxCount} {pastry.unitType} •{' '}
                    <Snowflake size={12} style={{ verticalAlign: '-2px' }} />{' '}
                    {pastry.fridgeLife}
                  </small>
                  <h3>{pastry.name}</h3>
                  <p>{pastry.ingredients}</p>
                  <div className="bt-mini-card__foot">
                    <div>
                      <strong>{pastry.price.toLocaleString('tr-TR')} ₺</strong>
                      <span className="bt-unit-hint">
                        {' '}
                        ({Math.round(pastry.price / pastry.boxCount)} ₺/adet)
                      </span>
                    </div>
                    <button
                      type="button"
                      className="bt-icon-add"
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
      <section className="bt-home-band bt-home-band--cream">
        <div className="bt-container">
          <div className="bt-academy-banner">
            <div className="bt-academy-banner__copy">
              <span className="bt-eyebrow bt-eyebrow--sand">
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
              <div className="bt-cta-row">
                <button
                  type="button"
                  className="bt-btn bt-btn--cream"
                  onClick={() => onNavigate('egitim')}
                >
                  <span>Eğitim Programlarını İncele</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
            <div className="bt-academy-banner__media">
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
      <section className="bt-home-band bt-home-band--dark">
        <div className="bt-container bt-home-split-teaser">
          <div className="bt-roastery-teaser-card">
            <div className="bt-roastery-teaser-card__media">
              <img
                src="/media/roaster-front.jpg"
                alt="Chetrefyl GOLDEN Kahve Kavurma Atölyesi"
                style={{ objectPosition: '50% 45%' }}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="bt-roastery-teaser-card__body">
              <span className="bt-eyebrow bt-eyebrow--sand">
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
                className="bt-btn bt-btn--cream"
                onClick={() => onNavigate('hakkimizda')}
              >
                <span>Hakkımızda &amp; Atölye Videosu</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="bt-faq-teaser-card">
            <span className="bt-eyebrow bt-eyebrow--sand">
              <HelpCircle size={13} style={{ verticalAlign: '-2px' }} /> SIKÇA
              SORULAN SORULAR
            </span>
            <h3>Aklınıza Takılanları Hızlıca Yanıtlayalım.</h3>
            <ul className="bt-faq-mini-list">
              {FAQ_ITEMS.slice(0, 3).map((f) => (
                <li key={f.q}>
                  <strong>{f.q}</strong>
                  <p>{f.a}</p>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="bt-btn bt-btn--ghost-light"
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
