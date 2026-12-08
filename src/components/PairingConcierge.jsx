import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Coffee,
  Flame,
  CakeSlice,
  ShoppingBag,
  RotateCcw,
  Check,
  ArrowRight,
} from 'lucide-react';
import { COFFEE_PRODUCTS, PASTRY_PRODUCTS } from '../data/products';
import TastingProfileBars from './TastingProfileBars';

const STEP_1_BREW = [
  {
    id: 'espresso',
    title: 'Espresso & Sütlü Kahve',
    desc: 'Latte, Flat White, Cortado veya yoğun sek espresso',
    hint: '9 Bar • Krema Odaklı',
  },
  {
    id: 'filter',
    title: 'Filtre, V60 & Cold Brew',
    desc: 'Berrak içimli, aromatik ve uzun demleme ritüelleri',
    hint: '3. Nesil • Berrak Fincan',
  },
  {
    id: 'turkish',
    title: 'Geleneksel Türk Kahvesi',
    desc: 'Bakır cezvede bol köpüklü, nostaljik yoğun lezzet',
    hint: 'Taş Değirmen • Bol Köpük',
  },
];

const STEP_2_PROFILE = [
  {
    id: 'bold',
    title: 'Yoğun, Çikolatalı & Güçlü',
    desc: 'Bitter kakao, kavrulmuş fındık ve süt içinde kaybolmayan gövde',
    hint: 'Yüksek Gövde • Düşük Asidite',
  },
  {
    id: 'balanced',
    title: 'Karamelli, Yumuşak & Dengeli',
    desc: 'Tatlı bitişli, pürüzsüz ve günün her saatine yakışan denge',
    hint: 'İpeksi Denge • Tatlı Bitiş',
  },
  {
    id: 'bright',
    title: 'Meyvemsi, Çiçeksi & Canlı',
    desc: 'Narenciye, kırmızı meyve ve zarif aromatik katmanlar',
    hint: 'Single Origin • Parlak Aroma',
  },
];

const STEP_3_PASTRY = [
  {
    id: 'creamy',
    title: 'Kremamsı & Karamelize',
    desc: 'San Sebastian, Lotus veya süt reçelli ipeksi doku',
    hint: 'Krema & Karamel',
  },
  {
    id: 'pistachio',
    title: 'Antep Fıstığı & Çikolata',
    desc: 'Boz fıstık, bitter ganaj ve yoğun patisserie dokunuşu',
    hint: 'Fıstık & Bitter',
  },
  {
    id: 'fruity',
    title: 'Ferah Meyveli & Narenciye',
    desc: 'Limon, frambuaz veya orman meyveli taze denge',
    hint: 'Meyveli & Ferah',
  },
];

function computePairing(brew, profile, pastryMood) {
  let coffeeId = 'cappadocia-espresso';
  let grind = 'Espresso İnce';

  if (brew === 'turkish') {
    coffeeId = 'turk-habesha';
    grind = 'Türk Kahvesi (Ekstra İnce)';
  } else if (brew === 'filter') {
    grind = 'V60 / Pour Over';
    if (profile === 'bright') coffeeId = 'origin-etiyopya';
    else if (profile === 'bold') coffeeId = 'origin-brezilya';
    else coffeeId = 'origin-kolombiya';
  } else {
    grind = 'Espresso İnce';
    if (profile === 'bold') coffeeId = 'cappadocia-espresso';
    else if (profile === 'balanced') coffeeId = 'kanesh-espresso';
    else coffeeId = 'origin-kolombiya';
  }

  let pastryId = 'pastry-san-sebastian';
  if (pastryMood === 'pistachio') {
    pastryId = profile === 'bold' ? 'pastry-dakuaz' : 'pastry-fistik-ruyasi';
  } else if (pastryMood === 'fruity') {
    pastryId = brew === 'filter' ? 'pastry-limonlu-cheesecake' : 'pastry-orman-cheesecake';
  } else {
    pastryId = profile === 'balanced' ? 'pastry-lotus-cheesecake' : 'pastry-san-sebastian';
  }

  // Özel Türk kahvesi + Dakuaz / Fıstık Rüyası mükemmel uyumu
  if (brew === 'turkish' && pastryMood === 'pistachio') {
    pastryId = 'pastry-fistik-ruyasi';
  } else if (brew === 'turkish' && pastryMood === 'creamy') {
    pastryId = 'pastry-sut-recelli';
  }

  const coffee = COFFEE_PRODUCTS.find((p) => p.id === coffeeId) || COFFEE_PRODUCTS[0];
  const pastry = PASTRY_PRODUCTS.find((p) => p.id === pastryId) || PASTRY_PRODUCTS[0];

  const harmonyNotes = {
    'cappadocia-espresso':
      'Cappadocia’nın bitter çikolata ve kavrulmuş fındık gövdesi, pastanın kremsi dokusunu kesmeden damağı temizler ve uzun bir espresso bitişi bırakır.',
    'kanesh-espresso':
      'Kanesh’in tuzlu karamel ve tatlı kakao notaları, pastanın bisküvi ve krema katmanlarıyla kusursuz bir tatlılık dengesi kurar.',
    'origin-kolombiya':
      'Kolombiya’nın kırmızı erik ve karamel dengesi, patisserie katmanlarındaki tatlılığı parlatarak ferah bir son tat sunar.',
    'origin-etiyopya':
      'Etiyopya’nın yasemin ve bergamot çiçeksi parıltısı, seçtiğin pastanın hafif ve taze aromalarını gölgelemeden yükseltir.',
    'origin-brezilya':
      'Brezilya’nın düşük asiditeli fındık ve sütlü çikolata gövdesi, her yudumda yumuşak ve doyurucu bir tatlı eşliği yaratır.',
    'turk-habesha':
      'Habesha Blend’in kadifemsi çikolatamsı köpüğü, yoğun tatlı dokusunu dengeleyerek klasik kahve-tatlı ritüelini üst seviyeye taşır.',
  };

  return {
    coffee,
    pastry,
    grind,
    harmonyText:
      harmonyNotes[coffee.id] ||
      'Kavurma atölyemiz ve patisserie şeflerimizin tadım notalarına göre dengelenmiş kusursuz kahve-pasta uyumu.',
  };
}

/**
 * 15 Saniyelik İnteraktif "Damak Tadına Göre Kahve & Pasta Eşleştirici"
 */
export default function PairingConcierge({ onAddBundle }) {
  const [step, setStep] = useState(0); // 0, 1, 2 -> 3 (Result)
  const [brew, setBrew] = useState(null);
  const [profile, setProfile] = useState(null);
  const [pastryMood, setPastryMood] = useState(null);
  const [justAdded, setJustAdded] = useState(false);

  const result = useMemo(() => {
    if (step < 3 || !brew || !profile || !pastryMood) return null;
    return computePairing(brew, profile, pastryMood);
  }, [step, brew, profile, pastryMood]);

  const handleSelectStep1 = (id) => {
    setBrew(id);
    setStep(1);
  };

  const handleSelectStep2 = (id) => {
    setProfile(id);
    setStep(2);
  };

  const handleSelectStep3 = (id) => {
    setPastryMood(id);
    setStep(3);
  };

  const handleReset = () => {
    setStep(0);
    setBrew(null);
    setProfile(null);
    setPastryMood(null);
    setJustAdded(false);
  };

  const handleAddPair = () => {
    if (!result || !onAddBundle) return;
    const { coffee, pastry, grind } = result;
    onAddBundle([
      {
        cartKey: `${coffee.id}-${grind}`,
        id: coffee.id,
        name: coffee.name,
        weight: coffee.weightLabel,
        grind,
        price: coffee.price,
        accent: coffee.accent,
      },
      {
        cartKey: `${pastry.id}-kutu`,
        id: pastry.id,
        name: pastry.name,
        weight: `${pastry.boxCount} ${pastry.unitType} / Kutu`,
        grind: pastry.portionWeight,
        price: pastry.price,
        accent: '#7D3522',
      },
    ]);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const activeOptions =
    step === 0 ? STEP_1_BREW : step === 1 ? STEP_2_PROFILE : STEP_3_PASTRY;
  const activeHandler =
    step === 0
      ? handleSelectStep1
      : step === 1
      ? handleSelectStep2
      : handleSelectStep3;

  const stepHeaders = [
    { icon: Coffee, title: '1 / 3 • Kahveni genellikle nasıl demlersin?' },
    { icon: Flame, title: '2 / 3 • Fincanda hangi tat profili seni mutlu eder?' },
    { icon: CakeSlice, title: '3 / 3 • Yanına nasıl bir pasta dokunuşu yakışır?' },
  ];

  return (
    <section className="bt-home-band bt-home-band--pairing" id="damak-eslestirici">
      <div className="bt-container">
        <div className="bt-pairing-shell">
          <div className="bt-pairing-head">
            <div>
              <span className="bt-eyebrow bt-eyebrow--sand">
                <Sparkles size={13} style={{ verticalAlign: '-2px' }} /> 15 SANİYELİK
                SOMMELIER DENEYİMİ
              </span>
              <h2>Damak Tadına Göre Kahve &amp; Pasta Eşleştirici.</h2>
              <p>
                3 hızlı soruda sana veya kafe vitrinine en uyumlu{' '}
                <strong>Larante Coffee</strong> çekirdeğini ve{' '}
                <strong>Gastro Cake</strong> artisan pastasını birlikte önerelim.
              </p>
            </div>

            <div className="bt-pairing-progress" aria-label="Adım göstergesi">
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`bt-pairing-step-pill ${
                    step === idx ? 'is-current' : ''
                  } ${step > idx ? 'is-done' : ''}`}
                  disabled={idx > step}
                  onClick={() => {
                    if (idx < step) setStep(idx);
                  }}
                >
                  {step > idx ? <Check size={12} /> : `0${idx + 1}`}
                </button>
              ))}
            </div>
          </div>

          {step < 3 ? (
            <div className="bt-pairing-stage" key={step}>
              <div className="bt-pairing-question">
                {React.createElement(stepHeaders[step].icon, { size: 18 })}
                <span>{stepHeaders[step].title}</span>
              </div>

              <div className="bt-pairing-options">
                {activeOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="bt-pairing-choice"
                    onClick={() => activeHandler(opt.id)}
                  >
                    <span className="bt-pairing-choice__hint">{opt.hint}</span>
                    <strong>{opt.title}</strong>
                    <p>{opt.desc}</p>
                    <span className="bt-pairing-choice__arrow">
                      Seç <ArrowRight size={14} />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            result && (
              <div className="bt-pairing-result">
                <div className="bt-pairing-cards">
                  {/* Matched Coffee */}
                  <div className="bt-pair-item bt-pair-item--coffee">
                    <span className="bt-pair-tag">ÖNERİLEN ÇEKİRDEK</span>
                    <h3>{result.coffee.name}</h3>
                    <p className="bt-pair-sub">{result.coffee.subtitle}</p>
                    <TastingProfileBars
                      profile={result.coffee.tastingProfile}
                      brewMethods={result.coffee.brewMethods}
                    />
                    <div className="bt-pair-price-row">
                      <span>{result.coffee.weightLabel} • {result.grind}</span>
                      <strong>
                        {result.coffee.price.toLocaleString('tr-TR')} ₺
                      </strong>
                    </div>
                  </div>

                  <div className="bt-pair-plus" aria-hidden="true">
                    ×
                  </div>

                  {/* Matched Pastry */}
                  <div className="bt-pair-item bt-pair-item--pastry">
                    <span className="bt-pair-tag">EŞLEŞEN ARTISAN PASTA</span>
                    <div className="bt-pair-pastry-layout">
                      <img
                        src={result.pastry.image}
                        alt={result.pastry.name}
                        loading="lazy"
                        decoding="async"
                      />
                      <div>
                        <h3>{result.pastry.name}</h3>
                        <p className="bt-pair-sub">{result.pastry.ingredients}</p>
                        <small>
                          {result.pastry.boxCount} {result.pastry.unitType} •{' '}
                          {result.pastry.fridgeLife}
                        </small>
                      </div>
                    </div>
                    <div className="bt-pair-price-row">
                      <span>{result.pastry.portionWeight}</span>
                      <strong>
                        {result.pastry.price.toLocaleString('tr-TR')} ₺
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="bt-pairing-verdict">
                  <div className="bt-pairing-verdict__copy">
                    <span>BAŞ BARİSTA UYUM NOTU</span>
                    <p>{result.harmonyText}</p>
                  </div>

                  <div className="bt-pairing-verdict__actions">
                    <button
                      type="button"
                      className="bt-btn bt-btn--cream"
                      onClick={handleAddPair}
                    >
                      {justAdded ? (
                        <>
                          <Check size={16} />
                          <span>İkili Set Sepete Eklendi</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag size={16} />
                          <span>
                            İkili Seti Sepete Ekle •{' '}
                            {(
                              result.coffee.price + result.pastry.price
                            ).toLocaleString('tr-TR')}{' '}
                            ₺
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="bt-btn bt-btn--ghost-light"
                      onClick={handleReset}
                    >
                      <RotateCcw size={15} />
                      <span>Testi Tekrarla</span>
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
