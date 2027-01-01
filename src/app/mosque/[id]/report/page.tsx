'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { confirmedInMonth, monthName, monthsSoFar, peopleGave, thisMonth, type Donation } from '@/lib/donations';
import { localizeMosqueName } from '@/lib/bnMosque';
import { formatDay, taka } from '@/lib/mosqueInfo';
import { useLang } from '@/lib/useLang';
import LanguageToggle from '@/components/LanguageToggle';
import { Field, inputClass, mainButton } from '@/components/committee/ui';

const COPY = {
  en: {
    back: 'Committee page', print: 'Print', month: 'Month', title: 'Donations through JamatFinder', total: 'Total confirmed', by: 'By project', general: 'General donation',
    thanks: 'Donors who shared their name', none: 'No confirmed donations in this month.', login: 'Log in on the committee page to see this report.',
    foot: 'Only donations the committee has confirmed are counted. Every payment went straight to the mosque.', made: 'Report made on', denied: 'This account cannot see this report.',
  },
  bn: {
    back: 'কমিটির পাতা', print: 'প্রিন্ট করুন', month: 'মাস', title: 'জামাত ফাইন্ডারের মাধ্যমে দান', total: 'মোট নিশ্চিত দান', by: 'কাজ অনুযায়ী', general: 'সাধারণ দান',
    thanks: 'যেসব দাতা নাম জানিয়েছেন', none: 'এই মাসে কোনো নিশ্চিত দান নেই।', login: 'প্রতিবেদন দেখতে কমিটির পাতায় লগইন করুন।',
    foot: 'শুধু কমিটির নিশ্চিত করা দান গণনা করা হয়েছে। সব টাকা সরাসরি মসজিদে গেছে।', made: 'প্রতিবেদন তৈরির তারিখ', denied: 'এই অ্যাকাউন্ট থেকে প্রতিবেদনটি দেখা যাবে না।',
  },
};

function Report() {
  const id = useParams()?.id as string;
  const lang = useLang();
  const t = COPY[lang];
  const [month, setMonth] = useState(thisMonth);
  const [name, setName] = useState('');
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [access, setAccess] = useState<'loading' | 'login' | 'denied' | 'ok'>('loading');
  const [result, setResult] = useState<{ month: string; rows: Donation[]; error: unknown } | null>(null);

  useEffect(() => {
    if (!id) return;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return setAccess('login');
      const [may, m, w] = await Promise.all([
        supabase.rpc('can_manage_mosque', { target: id }),
        supabase.from('mosques').select('name').eq('id', id).maybeSingle(),
        supabase.from('mosque_works').select('id, title').eq('mosque_id', id),
      ]);
      setName(m.data?.name ?? '');
      setTitles(Object.fromEntries((w.data ?? []).map((x) => [x.id, x.title])));
      setAccess(may.data ? 'ok' : 'denied');
    });
  }, [id]);
  useEffect(() => {
    if (access !== 'ok' || !month) return;
    let active = true;
    confirmedInMonth(month, id).then((r) => active && setResult({ month, ...r }));
    return () => {
      active = false;
    };
  }, [access, month, id]);

  const rows = result?.month === month ? result.rows : null;
  const groups = new Map<string, { count: number; total: number }>();
  for (const r of rows ?? []) {
    const key = (r.work_id && titles[r.work_id]) || t.general;
    const g = groups.get(key) ?? { count: 0, total: 0 };
    groups.set(key, { count: g.count + 1, total: g.total + r.amount });
  }
  const names = [...new Set((rows ?? []).flatMap((r) => (r.donor_name ? [r.donor_name] : [])))];

  return (
    <div className="min-h-screen bg-white text-[#1f2937]">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 p-4 print:hidden">
        <Link href="/admin" className="font-semibold text-[#1b4332] underline">{t.back}</Link>
        <div className="flex items-center gap-3">
          <LanguageToggle variant="light" />
          {rows && <button type="button" onClick={() => window.print()} className={mainButton}>{t.print}</button>}
        </div>
      </div>
      <main className="mx-auto max-w-2xl px-4 pb-10">
        {access === 'login' && <p>{t.login}</p>}
        {access === 'denied' && <p>{t.denied}</p>}
        {access === 'ok' && (
          <>
            <div className="mb-6 max-w-60 print:hidden">
              <Field label={t.month}>
                <select value={month} onChange={(e) => setMonth(e.target.value)} className={inputClass}>
                  {monthsSoFar().map((m) => <option key={m} value={m}>{monthName(m, lang)}</option>)}
                </select>
              </Field>
            </div>
            <h1 className="text-2xl font-bold text-[#1b4332]">{localizeMosqueName(name, undefined, lang)}</h1>
            <p className="mt-1">{t.title} · {monthName(month, lang)}</p>
            {Boolean(result?.month === month && result.error) && <p role="alert" className="mt-4 text-red-800">{errorText(result!.error, lang)}</p>}
            {rows && !result?.error && (
              <>
                <div className="mt-5 rounded-2xl border-2 border-[#1b4332] p-5">
                  <p className="text-sm">{t.total}</p>
                  <p className="text-3xl font-bold text-[#1b4332]">{taka(rows.reduce((sum, r) => sum + r.amount, 0), lang)}</p>
                  <p className="mt-1">{rows.length ? peopleGave(rows.length, lang) : t.none}</p>
                </div>
                {groups.size > 0 && (
                  <>
                    <h2 className="mt-6 font-bold">{t.by}</h2>
                    <dl className="divide-y divide-[#ece6dc]">
                      {[...groups].map(([title, g]) => (
                        <div key={title} className="flex justify-between gap-3 py-2.5">
                          <dt>{title}</dt>
                          <dd className="shrink-0 font-semibold">{taka(g.total, lang)} · {peopleGave(g.count, lang)}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )}
                {names.length > 0 && (
                  <>
                    <h2 className="mt-6 font-bold">{t.thanks}</h2>
                    <p className="mt-1">{names.join(', ')}</p>
                  </>
                )}
                <p className="mt-8 border-t border-[#ece6dc] pt-3 text-sm text-[#4b5563]">{t.foot} {t.made} {formatDay(new Date().toISOString(), lang)}</p>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default function ReportPage() {
  return (
    <Suspense fallback={null}>
      <Report />
    </Suspense>
  );
}
