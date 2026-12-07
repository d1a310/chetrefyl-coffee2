import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Send, CheckCircle2 } from 'lucide-react';
import { FAQ_ITEMS } from '../data/products';

const FAQ_CATS = [
  { id: 'all', label: 'Tüm Sorular' },
  { id: 'kahve', label: 'Kahve & Kavrum' },
  { id: 'pasta', label: 'Donuk Pasta & Saklama' },
  { id: 'siparis', label: 'Sipariş & Kurumsal Tedarik' },
];

export default function FaqPage() {
  const [activeCat, setActiveCat] = useState('all');
  const [openIndex, setOpenIndex] = useState(0);
  const [formSent, setFormSent] = useState(false);

  const visibleFaqs =
    activeCat === 'all'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCat);

  return (
    <section className="bt-faq-page bt-page-top-pad">
      <div className="bt-container">
        <div className="bt-page-hero-banner">
          <div>
            <span className="bt-eyebrow bt-eyebrow--sand">
              MERAK EDİLENLER &amp; OPERASYON REHBERİ
            </span>
            <h1>Sıkça Sorulan Sorular (S.S.S.)</h1>
            <p>
              Kahve harmanlarımız, öğütme dereceleri, -18°C donuk pasta çözündürme
              süreçleri ve kafe/otel kurumsal tedarik koşullarımız hakkında tüm
              yanıtlar.
            </p>
          </div>
          <div className="bt-page-hero-stats">
            <div>
              <strong>-18°C / 6 Ay</strong>
              <span>Soğuk Zincir Güvencesi</span>
            </div>
            <div>
              <strong>%0 Fire</strong>
              <span>Porsiyonluk Çözündürme</span>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="bt-filter-tabs bt-filter-tabs--spaced">
          {FAQ_CATS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`bt-filter-tab ${
                activeCat === cat.id ? 'is-active' : ''
              }`}
              onClick={() => {
                setActiveCat(cat.id);
                setOpenIndex(0);
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Accordion List + Wholesale Inquiry Card */}
        <div className="bt-faq-layout">
          <div className="bt-faq-list">
            {visibleFaqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className={`bt-faq-item ${isOpen ? 'is-open' : ''}`}
                >
                  <button
                    type="button"
                    className="bt-faq-question"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span className="bt-faq-q-left">
                      <HelpCircle size={18} />
                      <span>{item.q}</span>
                    </span>
                    <ChevronDown
                      size={18}
                      className={`bt-faq-chevron ${isOpen ? 'is-rotated' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="bt-faq-answer">
                      <p>{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* B2B / Direct Contact & Sample Request Box */}
          <aside className="bt-wholesale-card">
            <span className="bt-eyebrow bt-eyebrow--sand">
              KURUMSAL TEDARİK &amp; İLETİŞİM
            </span>
            <h3>Kafeniz veya İşletmeniz İçin Numune &amp; Teklif Alın</h3>
            <p>
              Aylık kahve tüketiminize ve pasta vitrininize özel toptan iskonto,
              barista eğitimi ve düzenli sevkiyat planı için bilgilerinizi
              bırakın.
            </p>

            {formSent ? (
              <div className="bt-wholesale-success">
                <CheckCircle2 size={22} />
                <div>
                  <strong>Talebiniz Alındı!</strong>
                  <span>
                    Satış ekibimiz en kısa sürede sizinle iletişime geçecektir.
                  </span>
                </div>
              </div>
            ) : (
              <form
                className="bt-wholesale-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  setFormSent(true);
                }}
              >
                <input
                  type="text"
                  required
                  placeholder="Adınız / İşletme Adı"
                />
                <input
                  type="tel"
                  required
                  placeholder="Telefon Numaranız"
                />
                <select defaultValue="Toptan Kahve & Pasta Tedariki">
                  <option>Toptan Kahve &amp; Pasta Tedariki</option>
                  <option>Sadece Kahve &amp; Barista Sos Grubu</option>
                  <option>Sadece Donuk Pasta &amp; Cheesecake Grubu</option>
                  <option>Yeni Kafe Kurulum &amp; Menü Danışmanlığı</option>
                </select>
                <textarea
                  rows={3}
                  placeholder="Şehir ve tahmini aylık ihtiyacınız (opsiyonel)..."
                />
                <button type="submit" className="bt-btn bt-btn--cream">
                  <Send size={15} />
                  <span>Teklif &amp; Katalog Talep Et</span>
                </button>
              </form>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
