import React, { useState, useRef } from 'react';
import {
  GraduationCap,
  Coffee,
  Sparkles,
  Award,
  Users,
  Clock,
  CheckCircle2,
  ArrowRight,
  Flame,
  Sliders,
  CupSoda,
  MessageCircle,
} from 'lucide-react';
import { BRAND_CONFIG, buildWhatsAppUrl } from '../data/brandConfig';

const TRAINING_PROGRAMS = [
  {
    id: 'temel-barista',
    code: 'PROGRAM 01',
    badge: 'BAŞLANGIÇ • UYGULAMALI',
    title: 'Temel Barista & Espresso Bilimi',
    duration: '2 Gün • 12 Saat Pratik',
    audience: 'Bireysel Katılımcılar & Yeni Başlayanlar',
    summary:
      'Sıfırdan profesyonel espresso bar hakimiyeti. Değirmen kalibrasyonu, doğru ekstraksiyon matematiği ve kusursuz süt kreması tekniği.',
    highlights: [
      'Çekirdek botanik yapısı, kavrum profilleri ve tazelik yönetimi',
      'Değirmen ayarı (dial-in), dozaj, tamping ve 9 Bar ekstraksiyon dengesi',
      'Süt buharlama açısı, mikro-köpük ısısı ve klasik espresso bazlı menü',
      'Günlük makine temizliği, bakım ve su filtrasyonu standartları',
    ],
  },
  {
    id: 'ileri-latte-art',
    code: 'PROGRAM 02',
    badge: 'İLERİ SEVİYE • SERTİFİKALI',
    title: 'Latte Art, 3. Nesil Demleme & Cupping',
    duration: '3 Gün • 18 Saat Pratik',
    audience: 'Aktif Baristalar & Nitelikli Kahve Tutkunları',
    summary:
      'İpeksi serbest döküm Latte Art desenleri, V60 / Chemex / Cold Brew reçete mühendisliği ve kavurma laboratuvarında duyusal tadım.',
    highlights: [
      'Kalp, Lale, Rosetta ve Kuğu serbest döküm (free-pour) teknikleri',
      'V60, Chemex, AeroPress ve Cold Brew su/oran reçete tasarımı',
      'GOLDEN kavurma atölyemizde Agtron renk ölçümü ve kör tadım (Cupping)',
      'Ekşi, acı ve dengesiz fincan kusurlarını saniyeler içinde teşhis etme',
    ],
  },
  {
    id: 'isletme-kurulum',
    code: 'PROGRAM 03',
    badge: 'HORECA • İŞLETMEYE ÖZEL',
    title: 'Kafe Ekip Eğitimi & Bar Danışmanlığı',
    duration: 'İşletmenize Özel Program',
    audience: 'Kafe, Otel, Restoran & Yeni Şube Sahipleri',
    summary:
      'Tüm bar ekibinizi tek standartta eğitiyor; makine parkuru, hız barı ergonomisi, imza reçete ve Gastro Cake vitrin eşleştirmesini kuruyoruz.',
    highlights: [
      'Yerinde veya Chetrefyl Akademi barında tüm ekip uygulamalı eğitimi',
      'Yoğun saatlerde hız ve kaliteyi koruyan bar iş akışı (workflow) kurulumu',
      'Larante şurup/püre/soslarla kârlı imza içecek ve pasta eşleşme menüsü',
      'Açılış sonrası gizli müşteri tadımı ve periyodik kalite kalibrasyonu',
    ],
  },
];

const CURRICULUM_PILLARS = [
  {
    num: '01',
    icon: Sliders,
    title: 'Değirmen & Ekstraksiyon Fiziği',
    desc: 'Aynı çekirdekten her gün aynı tatlılık ve gövdeyi almak için öğütme kalınlığı, gramaj, basınç ve akış süresini milimetrik yönetmeyi öğretiyoruz.',
  },
  {
    num: '02',
    icon: Coffee,
    title: 'Süt Tekstürü & Latte Art',
    desc: 'Buhar çubuğu pozisyonu, girdap kontrolü ve 60–65°C ideal sıcaklık aralığında parlak mikro-köpük üretip estetik desenler dökme pratiği.',
  },
  {
    num: '03',
    icon: Flame,
    title: 'Kavrum & Duyusal Tadım (Cupping)',
    desc: 'Kendi GOLDEN kavurma tamburumuzun başında ilk çatlama, gelişim süresi ve 12 farklı yöresel çekirdeğin aroma çarkı çözümlemesi.',
  },
  {
    num: '04',
    icon: CupSoda,
    title: 'İmza Menü & Pasta Eşleşmesi',
    desc: 'Sıcak/soğuk imza bar reçeteleri, maliyet kontrolü ve kahve karakterine uygun artisan pasta eşleştirmeleriyle kârlı menü mimarisi.',
  },
];

export default function BaristaTrainingPage({
  onNavigate,
  onShowToast,
  onOpenSampleModal,
}) {
  const formRef = useRef(null);
  const [selectedProgram, setSelectedProgram] = useState(TRAINING_PROGRAMS[0].id);
  const [participantType, setParticipantType] = useState('bireysel');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState('');

  const handleChooseProgram = (programId) => {
    setSelectedProgram(programId);
    if (programId === 'isletme-kurulum') {
      setParticipantType('kurumsal');
    }
    setSubmitted(false);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      onShowToast?.('Lütfen ad soyad ve telefon bilgisini girin.');
      return;
    }
    const prog = TRAINING_PROGRAMS.find((p) => p.id === selectedProgram);
    const msg = [
      'Merhaba chetrefyl© Barista Akademisi,',
      '*Barista Eğitimi Başvurusu* yapmak istiyorum:',
      '',
      `Katılım Tipi: ${
        participantType === 'kurumsal'
          ? 'Kafe / Ekip Eğitimi (Kurumsal)'
          : 'Bireysel Katılım'
      }`,
      `Program: ${prog?.title || 'Barista Eğitimi'} (${prog?.duration || ''})`,
      `Ad Soyad / İşletme: ${fullName.trim()}`,
      `Telefon: ${phone.trim()}`,
      note.trim() ? `Not: ${note.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = buildWhatsAppUrl(msg);
    setLastWaUrl(waUrl);
    setSubmitted(true);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    onShowToast?.(
      'Eğitim başvurunuz WhatsApp hattımıza yönlendirildi'
    );
  };

  return (
    <section className="bt-training-page bt-page-top-pad">
      <div className="bt-container">
        {/* 1. EDITORIAL ACADEMY HERO */}
        <div className="bt-training-hero">
          <div className="bt-training-hero__copy">
            <span className="bt-eyebrow bt-eyebrow--mocha">
              <GraduationCap size={14} style={{ verticalAlign: '-2px' }} />{' '}
              CHETREFYL BARİSTA AKADEMİSİ • UYGULAMALI EĞİTİM
            </span>
            <h1>
              Sadece Kavurmuyoruz;
              <br />
              Fincanın Ustalarını Yetiştiriyoruz.
            </h1>
            <p>
              Nitelikli çekirdek doğru barista eliyle buluşmadığında potansiyelini
              gösteremez. <strong>chetrefyl© Barista Akademisi</strong>&apos;nde,
              kendi kavurma atölyemiz ve profesyonel espresso barımızda hem
              bireysel kahve tutkunlarına hem de kafe-otel ekiplerine{' '}
              <strong>%85 uygulamalı, sertifikalı barista eğitimleri</strong>{' '}
              veriyoruz.
            </p>

            <div className="bt-training-stats">
              <div>
                <strong>%85</strong>
                <span>Makine Başı Pratik</span>
              </div>
              <div>
                <strong>4 Modül</strong>
                <span>Çekirdekten Latte Art&apos;a</span>
              </div>
              <div>
                <strong>Sertifika</strong>
                <span>Chetrefyl Akademi Onaylı</span>
              </div>
              <div>
                <strong>HoReCa</strong>
                <span>Yerinde Ekip Eğitimi</span>
              </div>
            </div>

            <div className="bt-cta-row" style={{ marginTop: '1.4rem' }}>
              <button
                type="button"
                className="bt-btn bt-btn--dark"
                onClick={() =>
                  formRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  })
                }
              >
                <span>Eğitime Başvur</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="bt-btn bt-btn--outline-dark"
                onClick={() =>
                  onOpenSampleModal
                    ? onOpenSampleModal()
                    : onNavigate('kahve')
                }
              >
                <span>Kafe Tadım Kutusu İste</span>
              </button>
            </div>
          </div>

          <div className="bt-training-hero__media">
            <img
              src="/media/latte-team.jpg"
              alt="Chetrefyl Barista Eğitimi ve Latte Art Uygulaması"
              style={{ objectPosition: '50% 82%' }}
              loading="eager"
              decoding="async"
            />
            <div className="bt-training-media-badge">
              <Award size={18} />
              <div>
                <strong>Birebir Uygulamalı Espresso Bar</strong>
                <span>Sınırlı kontenjanlı atölye &amp; kurumsal takım eğitimleri</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. THREE TRAINING PROGRAMS */}
        <div className="bt-training-section-head">
          <div>
            <span className="bt-eyebrow bt-eyebrow--mocha">
              EĞİTİM PROGRAMLARIMIZ
            </span>
            <h2 className="bt-shop-title">SEVİYENE UYGUN PARKURU SEÇ.</h2>
          </div>
          <p>
            Tüm eğitimlerimizde kendi kavurduğumuz taze <em>Larante Coffee</em>{' '}
            çekirdekleri, ticari çift gruplu espresso makineleri ve profesyonel
            öğütücülerle birebir pratik yapılır.
          </p>
        </div>

        <div className="bt-training-programs-grid">
          {TRAINING_PROGRAMS.map((prog) => {
            const isSelected = selectedProgram === prog.id;
            return (
              <article
                key={prog.id}
                className={`bt-program-card ${isSelected ? 'is-selected' : ''}`}
              >
                <div className="bt-program-card__top">
                  <span className="bt-product-badge">{prog.badge}</span>
                  <span className="bt-program-code">{prog.code}</span>
                </div>

                <h3>{prog.title}</h3>
                <p className="bt-program-summary">{prog.summary}</p>

                <div className="bt-program-meta">
                  <span>
                    <Clock size={14} /> {prog.duration}
                  </span>
                  <span>
                    <Users size={14} /> {prog.audience}
                  </span>
                </div>

                <ul className="bt-program-list">
                  {prog.highlights.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className={`bt-btn ${
                    isSelected ? 'bt-btn--dark' : 'bt-btn--outline-dark'
                  }`}
                  style={{ width: '100%', justifyContent: 'center', marginTop: 'auto' }}
                  onClick={() => handleChooseProgram(prog.id)}
                >
                  <span>
                    {isSelected
                      ? 'Seçili Program — Başvuruya Git'
                      : 'Bu Programı Seç'}
                  </span>
                  <ArrowRight size={15} />
                </button>
              </article>
            );
          })}
        </div>

        {/* 3. PRACTICAL CURRICULUM + REAL WORKSHOP LAB VISUALS */}
        <div className="bt-training-lab-band">
          <div className="bt-training-lab-copy">
            <span className="bt-eyebrow bt-eyebrow--sand">
              <Sparkles size={13} style={{ verticalAlign: '-2px' }} /> MÜFREDAT &amp;
              ATÖLYE DENEYİMİ
            </span>
            <h2>Teoriden Çok Makine Başı Kas Hafızası.</h2>
            <p>
              Slayt okumakla iyi espresso çıkmaz. Eğitimlerimizde katılımcılar
              ilk saatten itibaren değirmen başına geçer, kavurma tamburumuzu
              yakından inceler, farklı kavrum eğrilerini kör tadımla kıyaslar ve
              kendi fincanını kusursuzlaştırır.
            </p>

            <div className="bt-curriculum-grid">
              {CURRICULUM_PILLARS.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div key={mod.num} className="bt-curriculum-item">
                    <div className="bt-curriculum-item__head">
                      <span>{mod.num}</span>
                      <Icon size={18} />
                    </div>
                    <h4>{mod.title}</h4>
                    <p>{mod.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bt-training-lab-gallery">
            <figure className="bt-lab-photo">
              <img
                src="/media/roaster-plc.jpg"
                alt="Kavrum Profili ve Renk Kalibrasyon Laboratuvarı"
                style={{ objectPosition: '50% 56%' }}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                <strong>PLC Isı Eğrisi &amp; Spektrometre Kalibrasyonu</strong>
                <span>Kavrumun fincandaki tat profiline etkisini canlı gözlemle.</span>
              </figcaption>
            </figure>

            <figure className="bt-lab-photo">
              <img
                src="/media/roaster-front.jpg"
                alt="Chetrefyl GOLDEN Kahve Kavurma Tamburu"
                style={{ objectPosition: '50% 44%' }}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                <strong>GOLDEN Tambur Kavurma Atölyesi</strong>
                <span>Yeşil çekirdekten espresso değirmenine kesintisiz süreç.</span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* 4. INTERACTIVE APPLICATION & INQUIRY FORM */}
        <div ref={formRef} className="bt-training-apply-card">
          <div className="bt-training-apply__info">
            <span className="bt-eyebrow bt-eyebrow--mocha">
              KONTENJAN &amp; KAYIT TALEBİ
            </span>
            <h2>Eğitim Takvimi ve Teklif İçin Hemen Ulaş.</h2>
            <p>
              İster barista kariyerine güçlü bir başlangıç yapmak iste, ister
              kafendeki tüm ekibi tek standarda taşımak; programını seç, akademi
              koordinatörümüz aynı gün seni arayıp en yakın atölye tarihini
              planlasın.
            </p>
            <ul className="bt-apply-perks">
              <li>
                <CheckCircle2 size={16} /> Tüm eğitim çekirdekleri, süt ve
                ekipmanlar akademi tarafından sağlanır.
              </li>
              <li>
                <CheckCircle2 size={16} /> Eğitim sonunda imzalı{' '}
                <strong>chetrefyl© Barista Akademisi Sertifikası</strong> verilir.
              </li>
              <li>
                <CheckCircle2 size={16} /> Kafe açacak işletmelere çekirdek +
                pasta tedarikinde özel başlangıç avantajı sunulur.
              </li>
            </ul>
          </div>

          <form className="bt-training-form" onSubmit={handleSubmit}>
            {submitted ? (
              <div className="bt-training-success">
                <Award size={36} />
                <h3>WhatsApp Başvuru Mesajın Hazır!</h3>
                <p>
                  <strong>{fullName}</strong>, eğitim başvuru bilgilerin doğrudan{' '}
                  <strong>{BRAND_CONFIG.displayPhone}</strong> WhatsApp hattımıza
                  yönlendirildi. Pencere açılmadıysa aşağıdaki butonla hemen
                  gönderebilirsin.
                </p>
                <div className="bt-cta-row" style={{ justifyContent: 'center' }}>
                  <a
                    href={lastWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bt-btn bt-btn--whatsapp"
                  >
                    <MessageCircle size={16} />
                    <span>WhatsApp&apos;tan Gönder</span>
                  </a>
                  <button
                    type="button"
                    className="bt-btn bt-btn--outline-dark"
                    onClick={() => {
                      setSubmitted(false);
                      setFullName('');
                      setPhone('');
                      setNote('');
                    }}
                  >
                    Yeni Başvuru
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="bt-form-group">
                  <label>Katılım Tipi</label>
                  <div className="bt-seg-toggle">
                    <button
                      type="button"
                      className={participantType === 'bireysel' ? 'is-active' : ''}
                      onClick={() => setParticipantType('bireysel')}
                    >
                      Bireysel Katılım
                    </button>
                    <button
                      type="button"
                      className={participantType === 'kurumsal' ? 'is-active' : ''}
                      onClick={() => setParticipantType('kurumsal')}
                    >
                      Kafe / Ekip Eğitimi
                    </button>
                  </div>
                </div>

                <div className="bt-form-group">
                  <label htmlFor="bt-prog-select">İlgilendiğin Program</label>
                  <select
                    id="bt-prog-select"
                    value={selectedProgram}
                    onChange={(e) => setSelectedProgram(e.target.value)}
                  >
                    {TRAINING_PROGRAMS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.duration})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bt-form-row-2">
                  <div className="bt-form-group">
                    <label htmlFor="bt-train-name">Ad Soyad / İşletme</label>
                    <input
                      id="bt-train-name"
                      type="text"
                      placeholder="Örn. Ahmet Yılmaz"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="bt-form-group">
                    <label htmlFor="bt-train-phone">Telefon</label>
                    <input
                      id="bt-train-phone"
                      type="tel"
                      placeholder="05XX XXX XX XX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="bt-form-group">
                  <label htmlFor="bt-train-note">Notun (Opsiyonel)</label>
                  <input
                    id="bt-train-note"
                    type="text"
                    placeholder="Kişi sayısı, şehir veya tercih ettiğin günler..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <button type="submit" className="bt-btn bt-btn--whatsapp bt-submit-full">
                  <MessageCircle size={16} />
                  <span>WhatsApp ile Eğitim Başvurusu Gönder</span>
                </button>
                <small className="bt-form-direct-note bt-form-direct-note--dark">
                  Başvuru mesajınız doğrudan {BRAND_CONFIG.displayPhone} WhatsApp
                  hattımıza iletilir.
                </small>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
