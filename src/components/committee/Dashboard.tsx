'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Circle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { localizeMosqueName } from '@/lib/bnMosque';
import { WALLETS, hasLocation, num, timesKnown } from '@/lib/mosqueInfo';
import type { Lang } from '@/lib/useLang';
import TimesTab from './TimesTab';
import PageTab from './PageTab';
import StaffTab from './StaffTab';
import DonateTab from './DonateTab';
import RecordsTab from './RecordsTab';
import { plainButton, type Note } from './ui';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- one row of the mosques table, which has no generated types yet
export type MosqueRow = Record<string, any>;
export type TabProps = {
  mosque: MosqueRow;
  lang: Lang;
  save: (values: Record<string, unknown>, done?: string) => Promise<unknown>;
  busy: boolean;
  note: Note;
  /** True once database change 002 is in place. */
  extended: boolean;
};

const TABS = [
  { key: 'times', en: 'Times', bn: 'সময়', View: TimesTab },
  { key: 'page', en: 'Page', bn: 'পাতা', View: PageTab },
  { key: 'staff', en: 'Staff', bn: 'কর্মী', View: StaffTab },
  { key: 'donate', en: 'Donations', bn: 'দান', View: DonateTab },
  { key: 'records', en: 'Records', bn: 'রেকর্ড', View: RecordsTab },
];

export default function Dashboard({ mosque, lang, onChange }: { mosque: MosqueRow; lang: Lang; onChange: (row: MosqueRow) => void }) {
  const bn = lang === 'bn';
  const [tab, setTab] = useState('times');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  async function save(values: Record<string, unknown>, done?: string) {
    setBusy(true);
    setNote(null);
    const { data, error } = await supabase.from('mosques').update({ ...values, updated_at: new Date().toISOString() }).eq('id', mosque.id).select('*').single();
    if (data) onChange(data);
    if (error || done) setNote(error ? { ok: false, text: errorText(error, lang) } : { ok: true, text: done! });
    setBusy(false);
    return error;
  }

  const steps = [
    { tab: 'times', done: timesKnown(mosque) === 6 && Boolean(mosque.times_confirmed_at), label: bn ? 'সব জামাতের সময় নিশ্চিত করুন' : 'Confirm all jamaat times' },
    { tab: 'page', done: hasLocation(mosque), label: bn ? 'মানচিত্রে অবস্থান দিন' : 'Set the map location' },
    { tab: 'page', done: Boolean(mosque.cover_image_url), label: bn ? 'মসজিদের ছবি দিন' : 'Add a photo of the mosque' },
    { tab: 'donate', done: WALLETS.some((w) => mosque[`${w.key}_number`]) || Boolean(mosque.bank_account_number), label: bn ? 'দানের তথ্য দিন' : 'Add donation details' },
  ];
  const finished = steps.filter((s) => s.done).length;
  const View = TABS.find((x) => x.key === tab)!.View;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1b4332]">{localizeMosqueName(mosque.name, undefined, lang)}</h1>
          <p className="text-sm text-[#6b7280]">{localizeMosqueName(mosque.address || mosque.area, undefined, lang)}</p>
        </div>
        <div className="flex gap-2 text-sm">
          <Link href={`/mosque/${mosque.id}`} className={plainButton}>{bn ? 'পাতা দেখুন' : 'View page'}</Link>
          <Link href={`/mosque/${mosque.id}/poster`} className={plainButton}>{bn ? 'কিউআর পোস্টার' : 'QR poster'}</Link>
        </div>
      </div>

      {finished < steps.length && (
        <section className="rounded-2xl border border-[#c7dfd3] bg-[#e9f2ee] p-4">
          <h2 className="font-bold text-[#1b4332]">
            {bn ? `আপনার পাতা তৈরি করুন: ${num(steps.length, lang)}টির মধ্যে ${num(finished, lang)}টি সম্পন্ন` : `Complete your page: ${finished} of ${steps.length} done`}
          </h2>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {steps.map((s) => (
              <li key={s.label}>
                <button type="button" onClick={() => setTab(s.tab)} className={`flex cursor-pointer items-center gap-2 py-1.5 text-left text-sm ${s.done ? 'text-[#4b5563]' : 'font-semibold underline underline-offset-2'}`}>
                  {s.done ? <Check className="h-4 w-4 text-emerald-700" /> : <Circle className="h-4 w-4" />} {s.label}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="sticky top-0 z-10 grid grid-cols-5 gap-1 rounded-xl bg-[#efe7da] p-1">
        {TABS.map((x) => (
          <button
            key={x.key}
            type="button"
            aria-current={tab === x.key ? 'page' : undefined}
            onClick={() => {
              setTab(x.key);
              setNote(null);
            }}
            className={`cursor-pointer rounded-lg px-0.5 py-3 text-xs font-semibold sm:text-sm ${tab === x.key ? 'bg-white text-[#1b4332] shadow-sm' : 'text-[#6b5d4c]'}`}
          >
            {x[lang]}
          </button>
        ))}
      </nav>
      <View key={`${mosque.id}-${tab}`} mosque={mosque} lang={lang} save={save} busy={busy} note={note} extended={'bkash_name' in mosque} />
    </div>
  );
}
