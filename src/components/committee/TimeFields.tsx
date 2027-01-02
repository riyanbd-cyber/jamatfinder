import { PRAYERS, num, timeToMinutes, type PrayerKey } from '@/lib/mosqueInfo';
import type { Lang } from '@/lib/useLang';
import { inputClass } from './ui';

// Each prayer only offers hours it can fall in, so morning and evening cannot be mixed up.
const HOURS: Record<PrayerKey, number[]> = {
  fajr_jamat: [3, 4, 5, 6], dhuhr_jamat: [12, 13, 14], asr_jamat: [15, 16, 17],
  maghrib_jamat: [17, 18, 19], isha_jamat: [18, 19, 20, 21, 22], jummah_jamat: [12, 13, 14],
};
export type TimeValues = Record<PrayerKey, string>;

/** The times to start from. Times nobody confirmed are left out, so they cannot be saved by accident. */
export function startingTimes(mosque?: Partial<Record<PrayerKey | 'times_confirmed_at', string | null>> | null): TimeValues {
  return Object.fromEntries(
    PRAYERS.map((p) => [p.key, !mosque?.times_confirmed_at || timeToMinutes(mosque[p.key]) === null ? '' : mosque[p.key]!.slice(0, 5)])
  ) as TimeValues;
}

export const anyTime = (times: TimeValues) => PRAYERS.some((p) => times[p.key]);

/** What to store. Saving at least one time is what makes a mosque's times visible. */
export function timesToSave(times: TimeValues) {
  return {
    ...Object.fromEntries(PRAYERS.map((p) => [p.key, `${times[p.key] || '00:00'}:00`])),
    times_confirmed_at: anyTime(times) ? new Date().toISOString() : null,
  };
}

export default function TimeFields({ times, lang, onChange }: { times: TimeValues; lang: Lang; onChange: (times: TimeValues) => void }) {
  const bn = lang === 'bn';
  return PRAYERS.map((p) => {
    const [h, m] = times[p.key] ? times[p.key].split(':') : ['', ''];
    const hours = h && !HOURS[p.key].includes(Number(h)) ? [Number(h), ...HOURS[p.key]] : HOURS[p.key];
    const set = (hour: string, minute: string) => onChange({ ...times, [p.key]: hour ? `${hour}:${minute || '00'}` : '' });
    return (
      <div key={p.key} className="grid grid-cols-[4.5rem_1fr_5.5rem] items-center gap-2">
        <span className="font-semibold">{p[lang]}</span>
        <select aria-label={`${p[lang]} ${bn ? 'ঘণ্টা' : 'hour'}`} value={h} onChange={(e) => set(e.target.value, m)} className={inputClass}>
          <option value="">—</option>
          {hours.map((x) => (
            <option key={x} value={String(x).padStart(2, '0')}>
              {bn ? `${p.partBn} ${num(x % 12 || 12, lang)}টা` : `${x % 12 || 12} ${x < 12 ? 'AM' : 'PM'}`}
            </option>
          ))}
        </select>
        <select aria-label={`${p[lang]} ${bn ? 'মিনিট' : 'minute'}`} value={m} disabled={!h} onChange={(e) => set(h, e.target.value)} className={`${inputClass} disabled:opacity-40`}>
          {!h && <option value="">—</option>}
          {Array.from({ length: 60 }, (_, x) => String(x).padStart(2, '0')).map((x) => (
            <option key={x} value={x}>{num(x, lang)}</option>
          ))}
        </select>
      </div>
    );
  });
}
