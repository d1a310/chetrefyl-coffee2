import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  MessageCircle,
  Copy,
  Check,
} from 'lucide-react';
import { BRAND_CONFIG, buildWhatsAppUrl } from '../data/brandConfig';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onShowToast,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const buildOrderText = () => {
    const lines = [
      'Merhaba chetrefyl© ekibi, yeni sipariş oluşturmak istiyorum:',
      '',
      ...items.map(
        (item, idx) =>
          `${idx + 1}. *${item.name}* — ${item.qty} adet (${item.weight}${
            item.grind ? ` • ${item.grind}` : ''
          }) = ${(item.price * item.qty).toLocaleString('tr-TR')} ₺`
      ),
      '',
      `*Genel Toplam: ${subtotal.toLocaleString('tr-TR')} ₺*`,
      '',
      'Teslimat ve güncel kavrum bilgisi için dönüşünüzü rica ederim.',
    ];
    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    const text = buildOrderText().replace(/\*/g, '');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onShowToast?.('Sipariş özeti panoya kopyalandı');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onShowToast?.('Kopyalama desteklenmiyor — WhatsApp butonunu kullanabilirsiniz.');
    }
  };

  return (
    <div
      className="cf-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Alışveriş Sepeti"
      onClick={onClose}
    >
      <aside
        className="cf-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cf-drawer__header">
          <div className="cf-drawer__title">
            <ShoppingBag size={20} />
            <h3>chetrefyl Sepetim ({items.reduce((s, i) => s + i.qty, 0)})</h3>
          </div>
          <div className="cf-drawer__head-actions">
            {items.length > 0 && onClearCart && (
              <button
                type="button"
                className="cf-drawer__clear-btn"
                onClick={() => {
                  onClearCart();
                  onShowToast?.('Sepet temizlendi');
                }}
              >
                Temizle
              </button>
            )}
            <button
              type="button"
              className="cf-icon-close"
              onClick={onClose}
              aria-label="Sepeti Kapat"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="cf-drawer__empty">
            <p>Sepetinizde henüz ürün bulunmuyor.</p>
            <span>
              Taze kavrum kahvelerimizi, barista soslarımızı veya 38 çeşit şef
              pastamızı keşfedin.
            </span>
            <button
              type="button"
              className="cf-btn cf-btn--dark"
              onClick={onClose}
            >
              Alışverişe Dön
            </button>
          </div>
        ) : (
          <>
            <div className="cf-shipping-meter">
              <p>
                Taze kavrum kahveler <strong>valfli ambalajla</strong>, pastalar{' '}
                <strong>-18°C soğuk zincirle</strong> sevk edilir.
              </p>
            </div>

            <div className="cf-drawer__items">
              {items.map((item) => (
                <div key={item.cartKey} className="cf-cart-item">
                  <div
                    className="cf-cart-item__swatch"
                    style={{ background: item.accent || '#5C3018' }}
                  />
                  <div className="cf-cart-item__info">
                    <h4>{item.name}</h4>
                    <span className="cf-cart-item__meta">
                      {item.weight} • {item.grind}
                    </span>
                    <div className="cf-cart-item__controls">
                      <div className="cf-qty-box">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartKey, item.qty - 1)}
                          aria-label="Azalt"
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartKey, item.qty + 1)}
                          aria-label="Artır"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <strong>
                        {(item.price * item.qty).toLocaleString('tr-TR')} ₺
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="cf-cart-item__remove"
                    onClick={() => onRemoveItem(item.cartKey)}
                    aria-label="Ürünü Sil"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="cf-drawer__footer">
              <div className="cf-drawer__row cf-drawer__row--total">
                <span>Genel Toplam</span>
                <strong>{subtotal.toLocaleString('tr-TR')} ₺</strong>
              </div>

              <a
                href={buildWhatsAppUrl(buildOrderText())}
                target="_blank"
                rel="noopener noreferrer"
                className="cf-btn cf-btn--whatsapp cf-btn--full"
              >
                <MessageCircle size={17} />
                <span>WhatsApp ile Siparişi Gönder</span>
              </a>

              <button
                type="button"
                className="cf-btn cf-btn--outline-dark cf-btn--full"
                style={{ marginTop: '0.55rem' }}
                onClick={handleCopySummary}
                title="Sipariş özetini kopyala"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>
                  {copied
                    ? 'Sipariş Özeti Kopyalandı'
                    : `Sipariş Özetini Kopyala (${BRAND_CONFIG.displayPhone})`}
                </span>
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
