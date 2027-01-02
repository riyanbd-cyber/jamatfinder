'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { PRAYERS, formatJamaat, num, timeToMinutes, type PrayerKey } from '@/lib/mosqueInfo';
import type { TabProps } from './Dashboard';
import { NoteBox, Section, inputClass, mainButton, plainButton } from './ui';

// Each prayer only offers hours it can fall in, so morning and evening cannot be mixed up.
const HOURS: Record<PrayerKey, number[]> = {
  fajr_jamat: [3, 4, 5, 6], dhuhr_jamat: [12, 13, 14], asr_jamat: [15, 16, 17],
  maghrib_jamat: [17, 18, 19], isha_jamat: [18, 19, 20, 21, 22], jummah_jamat: [12, 13, 14],
};
const COPY = {
  en: {
    title: 'Jamaat times', hint: 'People plan their journey by these times. Saving confirms them and shows them to everyone. Leave one empty if you are not sure.', waiting: 'Visitors cannot see any times for this mosque yet. Enter the real times and save them.',
    save: 'Confirm and save times', busy: 'Saving...', saved: 'Saved. The new times are on your page now.', hour: 'hour', minute: 'minute',
    reports: 'Visitors say a time is wrong', now: 'Your page says', says: 'Visitor says', close: 'Checked', empty: 'no time',
  },
  bn: {
    title: 'জামাতের সময়', hint: 'এই সময় দেখে মানুষ মসজিদে আসেন। সংরক্ষণ করলে সময়গুলো নিশ্চিত হয় এবং সবাই দেখতে পান। নিশ্চিত না হলে ঘরটি খালি রাখুন।', waiting: 'দর্শনার্থীরা এখনো এই মসজিদের কোনো সময় দেখতে পাচ্ছেন না। সঠিক সময় দিয়ে সংরক্ষণ করুন।',
    save: 'সময় নিশ্চিত করে সংরক্ষণ করুন', busy: 'সংরক্ষণ হচ্ছে...', saved: 'সংরক্ষণ হয়েছে। নতুন সময় এখন আপনার পাতায় দেখা যাচ্ছে।', hour: 'ঘণ্টা', minute: 'মিনিট',
    reports: 'দর্শনার্থীরা জানিয়েছেন সময় ভুল আছে', now: 'আপনার পাতায় আছে', says: 'দর্শনার্থী বলেছেন', close: 'দেখা হয়েছে', empty: 'সময় নেই',
  },
};
type Report = { id: string; prayer: PrayerKey; suggested_time: string | null; note: string | null };

export default function TimesTab({ mosque, lang, save, busy, note, extended }: TabProps) {
  const t = COPY[lang];
  const [times, setTimes] = useState<Record<PrayerKey, string>>(
    () => Object.fromEntries(PRAYERS.map((p) => [p.key, !mosque.times_confirmed_at || timeToMinutes(mosque[p.key]) === null ? '' : mosque[p.key].slice(0, 5)])) as Record<PrayerKey, string>
  );
  const [reports, setReports] = useState<Report[]>([]);

  const loadReports = useCallback(async () => {
    if (!extended) return;
    const { data } = await supabase.from('time_reports').select('id, prayer, suggested_time, note').eq('mosque_id', mosque.id).eq('resolved', false).order('created_at');
    setReports((data as Report[]) ?? []);
  }, [extended, mosque.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request finishes
    loadReports();
  }, [loadReports]);

  return (
    <>
      {reports.length > 0 && (
        <Section title={t.reports}>
          <ul className="space-y-3">
            {reports.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 rounded-xl bg-amber-50 p-4 text-sm">
                <div>
                  <p className="font-bold">{PRAYERS.find((p) => p.key === r.prayer)?.[lang]}</p>
                  <p>{t.now}: {formatJamaat(mosque[r.prayer], r.prayer, lang) ?? t.empty}</p>
                  {r.suggested_time && <p>{t.says}: {formatJamaat(r.suggested_time, r.prayer, lang)}</p>}
                  {r.note && <p className="mt-1 text-[#5a4338]">{r.note}</p>}
                </div>
                <button
                  type="button"
                  className={plainButton}
                  onClick={async () => {
                    await supabase.from('time_reports').update({ resolved: true }).eq('id', r.id);
                    loadReports();
                  }}
                >
                  {t.close}
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section title={t.title} hint={t.hint}>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const given = PRAYERS.some((p) => times[p.key]);
            save({
              ...Object.fromEntries(PRAYERS.map((p) => [p.key, `${times[p.key] || '00:00'}:00`])),
              times_confirmed_at: given ? new Date().toISOString() : null,
            }, t.saved);
          }}
        >
          {!mosque.times_confirmed_at && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">{t.waiting}</p>}
          {PRAYERS.map((p) => {
            const [h, m] = times[p.key] ? times[p.key].split(':') : ['', ''];
            const hours = h && !HOURS[p.key].includes(Number(h)) ? [Number(h), ...HOURS[p.key]] : HOURS[p.key];
            const set = (hour: string, minute: string) => setTimes({ ...times, [p.key]: hour ? `${hour}:${minute || '00'}` : '' });
            return (
              <div key={p.key} className="grid grid-cols-[4.5rem_1fr_5.5rem] items-center gap-2">
                <span className="font-semibold">{p[lang]}</span>
                <select aria-label={`${p[lang]} ${t.hour}`} value={h} onChange={(e) => set(e.target.value, m)} className={inputClass}>
                  <option value="">—</option>
                  {hours.map((x) => (
                    <option key={x} value={String(x).padStart(2, '0')}>
                      {lang === 'bn' ? `${p.partBn} ${num(x % 12 || 12, lang)}টা` : `${x % 12 || 12} ${x < 12 ? 'AM' : 'PM'}`}
                    </option>
                  ))}
                </select>
                <select aria-label={`${p[lang]} ${t.minute}`} value={m} disabled={!h} onChange={(e) => set(h, e.target.value)} className={`${inputClass} disabled:opacity-40`}>
                  {!h && <option value="">—</option>}
                  {Array.from({ length: 60 }, (_, x) => String(x).padStart(2, '0')).map((x) => (
                    <option key={x} value={x}>{num(x, lang)}</option>
                  ))}
                </select>
              </div>
            );
          })}
          <NoteBox note={note} />
          <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.busy : t.save}</button>
        </form>
      </Section>
    </>
  );
}
