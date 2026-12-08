/**
 * Merkezi chetrefyl© Marka, WhatsApp & Haftalık Kavrum Takvimi Yapılandırması.
 *
 * Kendi canlı WhatsApp işletme numaranızı eklemek için aşağıdaki `whatsappPhone`
 * alanını başında + veya 0 olmadan ülke koduyla (örn: '905321234567') doldurmanız yeterli.
 * Boş bırakıldığında WhatsApp hazır sipariş mesajıyla doğrudan paylaşım ekranını açar.
 */
export const BRAND_CONFIG = {
  brandName: 'chetrefyl©',
  tagline: 'işler çetrefilleşti?',
  city: 'Kayseri',
  siteUrl: '', // Canlı domain alınınca eklenecek (örn: 'https://chetrefyl.com')
  email: '', // Kurumsal e-posta hazır olunca buraya eklenecek (boşken footer'da otomatik gizlenir)
  whatsappPhone: '905536265023',
  displayPhone: '0553 626 50 23',
  instagramHandle: '@chetrefyl',
  instagramUrl: 'https://www.instagram.com/chetrefyl/',
  roastMachine: 'GOLDEN Endüstriyel Tambur',
  roastDays: [2, 5], // Salı (2) & Cuma (5)
  roastCutoffHour: 15, // 15:00'e kadar verilen siparişler aynı gün tambura girer
};

/**
 * WhatsApp paylaşım / direkt işletme sohbet URL'i üretir.
 */
export function buildWhatsAppUrl(messageText) {
  const digits = (BRAND_CONFIG.whatsappPhone || '').replace(/\D/g, '');
  const encoded = encodeURIComponent(messageText);
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

const TR_DAYS = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
];

const TR_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

/**
 * Gerçek saat/tarihe göre sıradaki Salı veya Cuma GOLDEN tambur kavrum gününü hesaplar.
 */
export function getNextRoastSchedule(now = new Date()) {
  const roastDays = BRAND_CONFIG.roastDays;
  const currentDay = now.getDay();
  const currentHour = now.getHours();

  let daysAhead = 0;
  for (let offset = 0; offset <= 7; offset += 1) {
    const candidateDay = (currentDay + offset) % 7;
    if (roastDays.includes(candidateDay)) {
      if (offset === 0 && currentHour >= BRAND_CONFIG.roastCutoffHour) {
        continue;
      }
      daysAhead = offset;
      break;
    }
  }

  const targetDate = new Date(now);
  targetDate.setDate(now.getDate() + daysAhead);

  const dayName = TR_DAYS[targetDate.getDay()];
  const dateFormatted = `${targetDate.getDate()} ${TR_MONTHS[targetDate.getMonth()]} ${dayName}`;

  let statusTag = 'SIRADAKİ KAVRUM';
  let urgencyText = `${daysAhead} gün içinde tamburda • Taze sevk`;
  let isToday = false;

  if (daysAhead === 0) {
    statusTag = 'BUGÜN TAMBURDA';
    urgencyText = `Saat ${BRAND_CONFIG.roastCutoffHour}:00'e kadar verilen siparişler bugünkü kavruma dahil`;
    isToday = true;
  } else if (daysAhead === 1) {
    statusTag = 'YARIN KAVRULUYOR';
    urgencyText = 'Yarın sabah GOLDEN tamburda kavrulup valfli pakette sevk edilir';
  }

  return {
    daysAhead,
    isToday,
    dayName,
    dateFormatted,
    statusTag,
    urgencyText,
  };
}
