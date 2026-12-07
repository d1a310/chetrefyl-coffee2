import React, { useRef, useState } from 'react';
import {
  Flame,
  Snowflake,
  Award,
  Volume2,
  VolumeX,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export default function AboutPage({ onNavigate }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);

  const toggleSound = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !muted;
    setMuted(!muted);
  };

  return (
    <section className="bt-about-page bt-page-top-pad">
      <div className="bt-container">
        {/* Editorial Manifesto Hero */}
        <div className="bt-about-hero">
          <div className="bt-about-hero__copy">
            <span className="bt-eyebrow bt-eyebrow--mocha">
              HAKKIMIZDA • CHETREFYL HİKAYESİ
            </span>
            <h1>
              &ldquo;İşler Çetrefilleşti mi?&rdquo;
              <br />
              En Zor Kısmı Biz Üstleniyoruz.
            </h1>
            <p>
              İyi bir fincan espresso ve yanında ilk çatalda hayran bırakan bir
              pasta sunmak dışarıdan basit görünür; ancak arkasında yeşil
              çekirdek nem analizleri, PLC kontrollü kavrum eğrileri, renk
              kalibrasyonu ve -18°C soğuk zincir pastacılık disiplini yatar.
            </p>
            <p>
              <strong>chetrefyl©</strong> olarak kendi kavurma evimizde{' '}
              <em>Larante Coffee</em> çekirdek ve barista serimizi üretiyor,{' '}
              <em>Gastro Cake</em> mutfağımızda 36 çeşit şef pastasını sıfır fire
              prensibiyle hazırlıyoruz. Kafelere, otellere ve nitelikli lezzet
              tutkunlarına tek çatı altında kusursuz standart sunuyoruz.
            </p>

            <div className="bt-about-metrics">
              <div>
                <strong>12+</strong>
                <span>Yöresel Kahve Ülkesi</span>
              </div>
              <div>
                <strong>36</strong>
                <span>Artisan Pasta &amp; Cup</span>
              </div>
              <div>
                <strong>90+</strong>
                <span>Şurup, Püre &amp; Bar Sos</span>
              </div>
              <div>
                <strong>72 Saat</strong>
                <span>+4°C Vitrin Tazeliği</span>
              </div>
            </div>
          </div>

          {/* Live GOLDEN Coffee Roaster Video Card */}
          <div className="bt-about-video-card">
            <video
              ref={videoRef}
              src="/media/roaster-live.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="bt-roaster-video"
            />
            <div className="bt-video-overlay">
              <div>
                <span className="bt-live-dot" />
                <strong>CANLI ATÖLYE • GOLDEN TAMBUR SOĞUTMA</strong>
              </div>
              <button
                type="button"
                className="bt-sound-btn"
                onClick={toggleSound}
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                <span>{muted ? 'Sesi Aç' : 'Sesi Kapat'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Real Roastery, Quality Lab & Barista Portrait-Aware Gallery Grid */}
        <div className="bt-about-bento">
          <figure className="bt-bento-card">
            <div className="bt-bento-card__media">
              <img
                src="/media/roaster-front.jpg"
                alt="Chetrefyl GOLDEN Endüstriyel Kahve Kavurma Makinesi"
                style={{ objectPosition: '50% 44%' }}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption>
              <strong>Yüksek Kapasiteli Taze Kavrum</strong>
              <span>
                GOLDEN tamburumuzda kavrulan her parti, havalandırmalı soğutma
                tavasında hızla oda sıcaklığına indirilerek aroması kilitlenir.
              </span>
            </figcaption>
          </figure>

          <figure className="bt-bento-card">
            <div className="bt-bento-card__media">
              <img
                src="/media/roaster-plc.jpg"
                alt="PLC Kavrum Profil Ekranı ve Renk Ölçüm Kiti"
                style={{ objectPosition: '50% 56%' }}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption>
              <strong>PLC Isı Eğrisi &amp; Agtron Renk Ölçümü</strong>
              <span>
                Her harmanın kavrum derecesi dijital spektrometre ve PLC reçete
                otomasyonuyla milimetrik olarak doğrulanır.
              </span>
            </figcaption>
          </figure>

          <figure className="bt-bento-card">
            <div className="bt-bento-card__media">
              <img
                src="/media/latte-team.jpg"
                alt="Chetrefyl Barista Kalite Kontrol ve Tadım"
                style={{ objectPosition: '50% 90%' }}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption>
              <strong>Fincanda Canlı Kalite Kontrol</strong>
              <span>
                Sevkiyat öncesi her parti espresso ve süt uyumu açısından kendi
                ekibimiz tarafından fincanda tadım testine tabi tutulur.
              </span>
            </figcaption>
          </figure>

          <figure className="bt-bento-card">
            <div className="bt-bento-card__media">
              <img
                src="/media/cakes-hero.jpg"
                alt="Chetrefyl Artisan Pasta ve Cheesecake Üretimi"
                style={{ objectPosition: '50% 62%' }}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption>
              <strong>Şef İşi Patisserie &amp; Soğuk Zincir Güvencesi</strong>
              <span>
                Boz Antep fıstığından gerçek orman meyvelerine uzanan 36 tatlı
                reçetesi, hazır porsiyonlu yapısıyla vitrininize prestij katar.
              </span>
            </figcaption>
          </figure>
        </div>

        {/* Three Production Pillars */}
        <div className="bt-pillars-grid">
          <div className="bt-pillar-box">
            <Flame size={24} />
            <h3>01 • Bilimsel Kavrum Disiplini</h3>
            <p>
              Yeşil çekirdeğin yoğunluğuna özel ısı transferi uygulayarak yanık
              tatları ortadan kaldırıyor, doğal karamel ve çikolata tatlılığını
              öne çıkarıyoruz.
            </p>
            <ul>
              <li>
                <CheckCircle2 size={15} /> Her partide standart krema ve gövde
              </li>
              <li>
                <CheckCircle2 size={15} /> Valfli 1000 gr koruyucu ambalaj
              </li>
            </ul>
          </div>

          <div className="bt-pillar-box">
            <Snowflake size={24} />
            <h3>02 • Sıfır Fire Donuk Pasta</h3>
            <p>
              Üretimden çıktığı anda -18°C şoklanan pastalarımız 6 ay saklama
              imkanı sunar. Sadece satacağınız kadarını +4°C dolaba alarak fireyi
              tamamen sıfırlarsınız.
            </p>
            <ul>
              <li>
                <CheckCircle2 size={15} /> +4°C vitrinde 72 saat tazelik
              </li>
              <li>
                <CheckCircle2 size={15} /> Hazır dilimli standart porsiyon
              </li>
            </ul>
          </div>

          <div className="bt-pillar-box">
            <Award size={24} />
            <h3>03 • Tek Noktadan Kafe Tedariki</h3>
            <p>
              Çekirdek kahveden 54 çeşit şuruba, 2.5 kg bar soslarından bitki
              çayları ve pastalara kadar tüm menü ihtiyaçlarınızı tek tedarikçi
              güvencesiyle çözün.
            </p>
            <ul>
              <li>
                <CheckCircle2 size={15} /> Menü ve reçete danışmanlığı
              </li>
              <li>
                <CheckCircle2 size={15} /> Hızlı ve planlı sevkiyat ağı
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom CTA Strip */}
        <div className="bt-about-cta-strip">
          <div>
            <h2>Ürünlerimizi ve Güncel Fiyatlarımızı Hemen İnceleyin.</h2>
            <p>
              İster evinize taze kavrum sipariş edin, ister işletmeniz için
              toptan tedarik planlayın.
            </p>
          </div>
          <div className="bt-cta-row">
            <button
              type="button"
              className="bt-btn bt-btn--cream"
              onClick={() => onNavigate('kahve')}
            >
              <span>Kahve &amp; Barista Kataloğu</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="bt-btn bt-btn--ghost-light"
              onClick={() => onNavigate('pastalar')}
            >
              <span>Artisan Pastalar</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
