import React, { useMemo } from 'react';
import { Flame, Gift, ShieldCheck, ArrowRight } from 'lucide-react';
import { getNextRoastSchedule } from '../data/brandConfig';

/**
 * Gerçek tarihe göre sıradaki Salı veya Cuma GOLDEN tambur kavrum gününü canlı gösteren
 * tazelik şeridi ve 1 dokunuşta HoReCa Ücretsiz Tadım Kutusu çağrısı.
 */
export default function RoastScheduleRibbon({ onOpenSampleModal, variant = 'light' }) {
  const schedule = useMemo(() => getNextRoastSchedule(), []);

  return (
    <div
      className={`cf-roast-ribbon ${
        variant === 'dark' ? 'cf-roast-ribbon--dark' : ''
      }`}
    >
      <div className="cf-roast-ribbon__left">
        <span
          className={`cf-roast-status ${schedule.isToday ? 'is-live' : ''}`}
        >
          <span className="cf-roast-dot" aria-hidden="true" />
          <Flame size={13} />
          {schedule.statusTag}
        </span>

        <div className="cf-roast-copy">
          <strong>
            GOLDEN Tambur Kavrum Takvimi: <em>{schedule.dateFormatted}</em>
          </strong>
          <span>
            {schedule.urgencyText} •{' '}
            <ShieldCheck size={13} style={{ verticalAlign: '-2px' }} /> Valfli
            ambalajda %100 taze sevk
          </span>
        </div>
      </div>

      {onOpenSampleModal && (
        <button
          type="button"
          className="cf-roast-cta"
          onClick={onOpenSampleModal}
        >
          <Gift size={15} />
          <span>Ücretsiz Tadım Kutusu İste</span>
          <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}
