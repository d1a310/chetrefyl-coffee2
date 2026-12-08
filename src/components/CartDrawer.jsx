import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
  MessageCircle,
  Copy,
  Check,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/brandConfig';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onShowToast,
}) {
  const [checkedOut, setCheckedOut] = useState(false);
  const [copied, setCopied] = useState(false);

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

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      onClearCart();
      setCheckedOut(false);
      onClose();
    }, 2600);
  };

  return (
    <div className="bt-drawer-backdrop" onClick={onClose}>
      <aside
        className="bt-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="Alışveriş Sepeti"
      >
        <div className="bt-drawer__header">
          <div className="bt-drawer__title">
            <ShoppingBag size={20} />
            <h3>chetrefyl Sepetim ({items.reduce((s, i) => s + i.qty, 0)})</h3>
          </div>
          <button
            type="button"
            className="bt-icon-close"
            onClick={onClose}
            aria-label="Sepeti Kapat"
          >
            <X size={20} />
          </button>
        </div>

        {checkedOut ? (
          <div className="bt-drawer__success">
            <CheckCircle2 size={52} />
            <h4>Sipariş Talebiniz Alındı!</h4>
            <p>
              chetrefyl kavurma ve soğuk zincir sevkiyat ekibimiz siparişinizi
              hazırlamak üzere kayda aldı.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="bt-drawer__empty">
            <p>Sepetinizde henüz ürün bulunmuyor.</p>
            <span>
              Taze kavrum kahvelerimizi, barista soslarımızı veya 36 çeşit şef
              pastamızı keşfedin.
            </span>
            <button
              type="button"
              className="bt-btn bt-btn--dark"
              onClick={onClose}
            >
              Alışverişe Dön
            </button>
          </div>
        ) : (
          <>
            <div className="bt-shipping-meter">
              <p>
                Taze kavrum kahveler <strong>valfli ambalajla</strong>, pastalar{' '}
                <strong>-18°C soğuk zincirle</strong> sevk edilir.
              </p>
            </div>

            <div className="bt-drawer__items">
              {items.map((item) => (
                <div key={item.cartKey} className="bt-cart-item">
                  <div
                    className="bt-cart-item__swatch"
                    style={{ background: item.accent || '#5C3018' }}
                  />
                  <div className="bt-cart-item__info">
                    <h4>{item.name}</h4>
                    <span className="bt-cart-item__meta">
                      {item.weight} • {item.grind}
                    </span>
                    <div className="bt-cart-item__controls">
                      <div className="bt-qty-box">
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
                    className="bt-cart-item__remove"
                    onClick={() => onRemoveItem(item.cartKey)}
                    aria-label="Ürünü Sil"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="bt-drawer__footer">
              <div className="bt-drawer__row bt-drawer__row--total">
                <span>Genel Toplam</span>
                <strong>{subtotal.toLocaleString('tr-TR')} ₺</strong>
              </div>

              <a
                href={buildWhatsAppUrl(buildOrderText())}
                target="_blank"
                rel="noopener noreferrer"
                className="bt-btn bt-btn--whatsapp bt-btn--full"
              >
                <MessageCircle size={17} />
                <span>WhatsApp ile Siparişi Gönder</span>
              </a>

              <div className="bt-drawer__secondary-row">
                <button
                  type="button"
                  className="bt-btn bt-btn--dark"
                  onClick={handleCheckout}
                >
                  <span>Hızlı Kayıt Oluştur</span>
                </button>
                <button
                  type="button"
                  className="bt-btn bt-btn--outline-dark"
                  onClick={handleCopySummary}
                  title="Sipariş özetini kopyala"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? 'Kopyalandı' : 'Özeti Kopyala'}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
