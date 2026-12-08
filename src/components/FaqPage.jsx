import React, { useState } from 'react';
import {
  ChevronDown,
  HelpCircle,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react';
import { FAQ_ITEMS } from '../data/products';
import { BRAND_CONFIG, buildWhatsAppUrl } from '../data/brandConfig';

const FAQ_CATS = [
  { id: 'all', label: 'Tüm Sorular' },
  { id: 'kahve', label: 'Kahve & Kavrum' },
  { id: 'pasta', label: 'Donuk Pasta & Saklama' },
  { id: 'siparis', label: 'Sipariş & Kurumsal Tedarik' },
];

export default function FaqPage({ onShowToast }) {
  const [activeCat, setActiveCat] = useState('all');
  const [openIndex, setOpenIndex] = useState(0);
  const [formSent, setFormSent] = useState(false);
  const [bizName, setBizName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Toptan Kahve & Pasta Tedariki');
  const [details, setDetails] = useState('');
  const [lastWaUrl, setLastWaUrl] = useState('');

  const buildInquiryMessage = () =>
    [
      'Merhaba chetrefyl© ekibi,',
      '*Kurumsal Teklif & Katalog Talebi* oluşturuyorum:',
      '',
      `Ad / İşletme: ${bizName || '-'}`,
      `Telefon: ${phone || '-'}`,
      `Konu: ${topic}`,
      details.trim() ? `Not / Aylık İhtiyaç: ${details.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!bizName.trim() || !phone.trim()) {
      onShowToast?.('Lütfen ad/işletme adı ve telefon numarası girin.');
      return;
    }
    const url = buildWhatsAppUrl(buildInquiryMessage());
    setLastWaUrl(url);
    setFormSent(true);
    window.open(url, '_blank', 'noopener,noreferrer');
    onShowToast?.('Teklif talebiniz WhatsApp hattımıza yönlendirildi');
  };

  const visibleFaqs =
    activeCat === 'all'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCat);

  return (
    <section className="cf-faq-page cf-page-top-pad">
      <div className="cf-container">
        <div className="cf-page-hero-banner">
          <div>
            <span className="cf-eyebrow cf-eyebrow--sand">
              MERAK EDİLENLER &amp; OPERASYON REHBERİ
            </span>
            <h1>Sıkça Sorulan Sorular (S.S.S.)</h1>
            <p>
              Kahve harmanlarımız, öğütme dereceleri, -18°C donuk pasta çözündürme
              süreçleri ve kafe/otel kurumsal tedarik koşullarımız hakkında tüm
              yanıtlar.
            </p>
          </div>
          <div className="cf-page-hero-stats">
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
        <div className="cf-filter-tabs cf-filter-tabs--spaced">
          {FAQ_CATS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`cf-filter-tab ${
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
        <div className="cf-faq-layout">
          <div className="cf-faq-list">
            {visibleFaqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className={`cf-faq-item ${isOpen ? 'is-open' : ''}`}
                >
                  <button
                    type="button"
                    className="cf-faq-question"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span className="cf-faq-q-left">
                      <HelpCircle size={18} />
                      <span>{item.q}</span>
                    </span>
                    <ChevronDown
                      size={18}
                      className={`cf-faq-chevron ${isOpen ? 'is-rotated' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="cf-faq-answer">
                      <p>{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* B2B / Direct Contact & Sample Request Box */}
          <aside className="cf-wholesale-card">
            <span className="cf-eyebrow cf-eyebrow--sand">
              KURUMSAL TEDARİK &amp; İLETİŞİM
            </span>
            <h3>Kafeniz veya İşletmeniz İçin Numune &amp; Teklif Alın</h3>
            <p>
              Aylık kahve tüketiminize ve pasta vitrininize özel toptan iskonto,
              barista eğitimi ve düzenli sevkiyat planı için bilgilerinizi
              bırakın.
            </p>

            {formSent ? (
              <div className="cf-wholesale-success cf-wholesale-success--stack">
                <CheckCircle2 size={26} />
                <div>
                  <strong>WhatsApp Mesajınız Hazırlandı!</strong>
                  <span>
                    Talebiniz doğrudan{' '}
                    <strong>{BRAND_CONFIG.displayPhone}</strong> WhatsApp
                    hattımıza yönlendirildi. Pencere açılmadıysa aşağıdaki
                    butonla tek dokunuşta gönderebilirsiniz.
                  </span>
                </div>
                <div className="cf-wholesale-success__actions">
                  <a
                    href={lastWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cf-btn cf-btn--whatsapp"
                  >
                    <MessageCircle size={15} />
                    <span>WhatsApp&apos;ta Aç ({BRAND_CONFIG.displayPhone})</span>
                  </a>
                  <button
                    type="button"
                    className="cf-btn cf-btn--ghost-light"
                    onClick={() => {
                      setFormSent(false);
                      setBizName('');
                      setPhone('');
                      setDetails('');
                    }}
                  >
                    Yeni Talep
                  </button>
                </div>
              </div>
            ) : (
              <form className="cf-wholesale-form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  required
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder="Adınız / İşletme Adı"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Telefon Numaranız"
                />
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  <option>Toptan Kahve &amp; Pasta Tedariki</option>
                  <option>Sadece Kahve &amp; Barista Sos Grubu</option>
                  <option>Sadece Donuk Pasta &amp; Cheesecake Grubu</option>
                  <option>Yeni Kafe Kurulum &amp; Menü Danışmanlığı</option>
                </select>
                <textarea
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Şehir ve tahmini aylık ihtiyacınız (opsiyonel)..."
                />
                <button type="submit" className="cf-btn cf-btn--whatsapp">
                  <MessageCircle size={16} />
                  <span>WhatsApp&apos;tan Teklif &amp; Katalog İste</span>
                </button>
                <small className="cf-form-direct-note">
                  Mesajınız doğrudan {BRAND_CONFIG.displayPhone} WhatsApp
                  hattımıza iletilir.
                </small>
              </form>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
