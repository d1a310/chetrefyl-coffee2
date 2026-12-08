import React, { useState, useEffect } from 'react';
import {
  X,
  Gift,
  CheckCircle2,
  MessageCircle,
  Check,
} from 'lucide-react';
import { BRAND_CONFIG, buildWhatsAppUrl } from '../data/brandConfig';

const SAMPLE_OPTIONS = [
  {
    id: 'espresso-blends',
    label: 'Larante Espresso Harmanları (Cappadocia & Kanesh)',
  },
  {
    id: 'single-origin',
    label: 'Single Origin Seçkisi (Kolombiya & Etiyopya)',
  },
  {
    id: 'gastro-cake',
    label: 'Gastro Cake Artisan Pasta Tadım Kutusu',
  },
  {
    id: 'barista-syrups',
    label: 'Barista Şurup, Püre & Bar Sos Deneme Seti',
  },
];

/**
 * HoReCa & Kafe Sahipleri için "Ücretsiz Tadım / Numune Kutusu" Talep Penceresi.
 */
export default function SampleBoxModal({ isOpen, onClose, onShowToast }) {
  const [selectedSamples, setSelectedSamples] = useState([
    'espresso-blends',
    'gastro-cake',
  ]);
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleSample = (id) => {
    setSelectedSamples((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const chosenLabels = SAMPLE_OPTIONS.filter((opt) =>
    selectedSamples.includes(opt.id)
  ).map((opt) => `• ${opt.label}`);

  const buildSampleWhatsAppMessage = () =>
    [
      'Merhaba chetrefyl© ekibi,',
      'İşletmemiz için *Ücretsiz Tadım / Numune Kutusu* talep ediyoruz:',
      '',
      `İşletme: ${businessName || '-'}`,
      `Yetkili: ${contactName || '-'}`,
      `Telefon: ${phone || '-'}`,
      `Şehir / İlçe: ${city || '-'}`,
      '',
      '*Talep Edilen Tadım İçeriği:*',
      ...chosenLabels,
    ].join('\n');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!businessName.trim() || !phone.trim()) {
      onShowToast?.('Lütfen işletme adı ve telefon numarası girin.');
      return;
    }
    const url = buildWhatsAppUrl(buildSampleWhatsAppMessage());
    setSubmitted(true);
    window.open(url, '_blank', 'noopener,noreferrer');
    onShowToast?.('Tadım kutusu talebiniz WhatsApp hattımıza yönlendirildi!');
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setBusinessName('');
    setContactName('');
    setPhone('');
    setCity('');
    onClose();
  };

  return (
    <div
      className="bt-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bt-sample-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bt-modal-card">
        <button
          type="button"
          className="bt-modal-close"
          onClick={onClose}
          aria-label="Kapat"
        >
          <X size={20} />
        </button>

        {submitted ? (
          <div className="bt-modal-success">
            <div className="bt-modal-success__icon">
              <CheckCircle2 size={38} />
            </div>
            <h3 id="bt-sample-modal-title">Tadım Kutusu Talebiniz Alındı!</h3>
            <p>
              <strong>{businessName}</strong> için seçtiğiniz numune paketi
              sıradaki taze kavrum gününe planlandı. Ekibimiz{' '}
              <strong>{phone}</strong> numarasından sizinle iletişime geçecektir.
            </p>

            <div className="bt-modal-success__actions">
              <a
                href={buildWhatsAppUrl(buildSampleWhatsAppMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="bt-btn bt-btn--whatsapp"
              >
                <MessageCircle size={17} />
                <span>WhatsApp ile Hızlı Onayla</span>
              </a>

              <button
                type="button"
                className="bt-btn bt-btn--outline-dark"
                onClick={handleResetAndClose}
              >
                Kapat
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="bt-modal-head">
              <span className="bt-eyebrow bt-eyebrow--mocha">
                <Gift size={13} style={{ verticalAlign: '-2px' }} /> HORECA • KAFE &amp;
                OTEL TADIM PROGRAMI
              </span>
              <h3 id="bt-sample-modal-title">
                Ücretsiz Tadım &amp; Numune Kutusu İste
              </h3>
              <p>
                Satın almadan önce kendi espresso makinenizde test edin. Kafe,
                restoran ve otel işletmelerine özel taze kavrulmuş tadım kutusu
                gönderiyoruz.
              </p>
            </div>

            <form className="bt-modal-form" onSubmit={handleSubmit}>
              <div className="bt-form-group">
                <label>Kutuda Neler Olsun?</label>
                <div className="bt-sample-checks">
                  {SAMPLE_OPTIONS.map((opt) => {
                    const active = selectedSamples.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`bt-sample-check ${active ? 'is-active' : ''}`}
                        onClick={() => toggleSample(opt.id)}
                      >
                        <span className="bt-sample-check__box">
                          {active && <Check size={12} />}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bt-form-row-2">
                <div className="bt-form-group">
                  <label htmlFor="bt-sample-biz">İşletme / Kafe Adı</label>
                  <input
                    id="bt-sample-biz"
                    type="text"
                    placeholder="Örn. Roast Lab Coffee"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                  />
                </div>
                <div className="bt-form-group">
                  <label htmlFor="bt-sample-name">Yetkili Ad Soyad</label>
                  <input
                    id="bt-sample-name"
                    type="text"
                    placeholder="Örn. Emre Kaya"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>
              </div>

              <div className="bt-form-row-2">
                <div className="bt-form-group">
                  <label htmlFor="bt-sample-phone">Telefon</label>
                  <input
                    id="bt-sample-phone"
                    type="tel"
                    placeholder="05XX XXX XX XX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="bt-form-group">
                  <label htmlFor="bt-sample-city">Şehir / İlçe</label>
                  <input
                    id="bt-sample-city"
                    type="text"
                    placeholder="Örn. İstanbul / Kadıköy"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>

              <div className="bt-modal-actions bt-modal-actions--single">
                <button type="submit" className="bt-btn bt-btn--whatsapp bt-submit-full">
                  <MessageCircle size={16} />
                  <span>WhatsApp&apos;tan Ücretsiz Tadım Kutusu İste</span>
                </button>
                <small className="bt-form-direct-note bt-form-direct-note--dark">
                  Talebiniz doğrudan {BRAND_CONFIG.displayPhone} WhatsApp hattımıza
                  hazır mesaj olarak açılır.
                </small>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
