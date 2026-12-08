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
      className="cf-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cf-sample-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cf-modal-card">
        <button
          type="button"
          className="cf-modal-close"
          onClick={onClose}
          aria-label="Kapat"
        >
          <X size={20} />
        </button>

        {submitted ? (
          <div className="cf-modal-success">
            <div className="cf-modal-success__icon">
              <CheckCircle2 size={38} />
            </div>
            <h3 id="cf-sample-modal-title">WhatsApp Tadım Talebiniz Hazır!</h3>
            <p>
              <strong>{businessName}</strong> için seçtiğiniz numune paketi
              mesajı doğrudan <strong>{BRAND_CONFIG.displayPhone}</strong>{' '}
              WhatsApp hattımıza yönlendirildi. Pencere otomatik açılmadıysa
              aşağıdaki butonla tek dokunuşta gönderebilirsiniz.
            </p>

            <div className="cf-modal-success__actions">
              <a
                href={buildWhatsAppUrl(buildSampleWhatsAppMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="cf-btn cf-btn--whatsapp"
              >
                <MessageCircle size={17} />
                <span>WhatsApp&apos;tan Gönder</span>
              </a>

              <button
                type="button"
                className="cf-btn cf-btn--outline-dark"
                onClick={handleResetAndClose}
              >
                Kapat
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="cf-modal-head">
              <span className="cf-eyebrow cf-eyebrow--mocha">
                <Gift size={13} style={{ verticalAlign: '-2px' }} /> HORECA • KAFE &amp;
                OTEL TADIM PROGRAMI
              </span>
              <h3 id="cf-sample-modal-title">
                Ücretsiz Tadım &amp; Numune Kutusu İste
              </h3>
              <p>
                Satın almadan önce kendi espresso makinenizde test edin. Kafe,
                restoran ve otel işletmelerine özel taze kavrulmuş tadım kutusu
                gönderiyoruz.
              </p>
            </div>

            <form className="cf-modal-form" onSubmit={handleSubmit}>
              <div className="cf-form-group">
                <label>Kutuda Neler Olsun?</label>
                <div className="cf-sample-checks">
                  {SAMPLE_OPTIONS.map((opt) => {
                    const active = selectedSamples.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`cf-sample-check ${active ? 'is-active' : ''}`}
                        onClick={() => toggleSample(opt.id)}
                      >
                        <span className="cf-sample-check__box">
                          {active && <Check size={12} />}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="cf-form-row-2">
                <div className="cf-form-group">
                  <label htmlFor="cf-sample-biz">İşletme / Kafe Adı</label>
                  <input
                    id="cf-sample-biz"
                    type="text"
                    placeholder="Örn. Roast Lab Coffee"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                  />
                </div>
                <div className="cf-form-group">
                  <label htmlFor="cf-sample-name">Yetkili Ad Soyad</label>
                  <input
                    id="cf-sample-name"
                    type="text"
                    placeholder="Örn. Emre Kaya"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>
              </div>

              <div className="cf-form-row-2">
                <div className="cf-form-group">
                  <label htmlFor="cf-sample-phone">Telefon</label>
                  <input
                    id="cf-sample-phone"
                    type="tel"
                    placeholder="05XX XXX XX XX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="cf-form-group">
                  <label htmlFor="cf-sample-city">Şehir / İlçe</label>
                  <input
                    id="cf-sample-city"
                    type="text"
                    placeholder="Örn. Kayseri / Melikgazi"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
              </div>

              <div className="cf-modal-actions cf-modal-actions--single">
                <button type="submit" className="cf-btn cf-btn--whatsapp cf-submit-full">
                  <MessageCircle size={16} />
                  <span>WhatsApp&apos;tan Ücretsiz Tadım Kutusu İste</span>
                </button>
                <small className="cf-form-direct-note cf-form-direct-note--dark">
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
