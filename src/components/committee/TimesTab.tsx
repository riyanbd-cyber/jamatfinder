'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { PRAYERS, formatJamaat, type PrayerKey } from '@/lib/mosqueInfo';
import type { TabProps } from './Dashboard';
import TimeFields, { startingTimes, timesToSave } from './TimeFields';
import { NoteBox, Section, mainButton, plainButton } from './ui';

const COPY = {
  en: {
    title: 'Jamaat times', hint: 'People plan their journey by these times. Saving confirms them and shows them to everyone. Leave one empty if you are not sure.', waiting: 'Visitors cannot see any times for this mosque yet. Enter the real times and save them.',
    save: 'Confirm and save times', busy: 'Saving...', saved: 'Saved. The new times are on your page now.',
    reports: 'Visitors say a time is wrong', now: 'Your page says', says: 'Visitor says', close: 'Checked', empty: 'no time',
  },
  bn: {
    title: 'জামাতের সময়', hint: 'এই সময় দেখে মানুষ মসজিদে আসেন। সংরক্ষণ করলে সময়গুলো নিশ্চিত হয় এবং সবাই দেখতে পান। নিশ্চিত না হলে ঘরটি খালি রাখুন।', waiting: 'দর্শনার্থীরা এখনো এই মসজিদের কোনো সময় দেখতে পাচ্ছেন না। সঠিক সময় দিয়ে সংরক্ষণ করুন।',
    save: 'সময় নিশ্চিত করে সংরক্ষণ করুন', busy: 'সংরক্ষণ হচ্ছে...', saved: 'সংরক্ষণ হয়েছে। নতুন সময় এখন আপনার পাতায় দেখা যাচ্ছে।',
    reports: 'দর্শনার্থীরা জানিয়েছেন সময় ভুল আছে', now: 'আপনার পাতায় আছে', says: 'দর্শনার্থী বলেছেন', close: 'দেখা হয়েছে', empty: 'সময় নেই',
  },
};
type Report = { id: string; prayer: PrayerKey; suggested_time: string | null; note: string | null };

export default function TimesTab({ mosque, lang, save, busy, note, extended }: TabProps) {
  const t = COPY[lang];
  const [times, setTimes] = useState(() => startingTimes(mosque));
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
            save(timesToSave(times), t.saved);
          }}
        >
          {!mosque.times_confirmed_at && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">{t.waiting}</p>}
          <TimeFields times={times} lang={lang} onChange={setTimes} />
          <NoteBox note={note} />
          <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.busy : t.save}</button>
        </form>
      </Section>
    </>
  );
}
