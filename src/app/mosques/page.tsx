'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import AreaFilterBar from '@/components/AreaFilterBar';
import MosqueRow, { canCatch } from '@/components/MosqueRow';
import PageTop from '@/components/PageTop';
import { localizeMosqueName } from '@/lib/bnMosque';
import { DAILY } from '@/lib/sky';
import { dhakaNow, hasLocation, hasTimes, num } from '@/lib/mosqueInfo';
import { clockOf, distanceKm, jamaatFor } from '@/lib/jamaatNow';
import { useLang } from '@/lib/useLang';
import { locate, useMosques, useNow, usePlace } from '@/lib/useMosques';

const COPY = {
  en: {
    back: 'Home', title: 'Mosques', nearTitle: 'Mosques near you', now: (c: string) => `It is now ${c} in Dhaka`, search: 'Search mosque, road or area',
    near: 'Nearest first', locating: 'Finding you...', catch: 'I can still catch', women: "Women's space", parking: 'Parking',
    noGps: 'Your browser does not support location.', gpsDenied: 'Could not get your location. Please allow location access in your browser.',
    approx: 'Walking time is approximate.', known: (n: string) => `We have the exact map location of ${n} mosques so far. The others come after them, without a distance.`,
    found: (n: string) => `${n} mosques`, one: '1 mosque', none: 'No mosques matched your search.', clear: 'Clear search and filters',
    honest: 'We are visiting mosques one by one, starting with Dhanmondi. A jamaat time appears only after the mosque confirms it.',
    loading: 'Loading mosques...', error: 'Could not load the mosques. Check your internet and try again.', retry: 'Try again',
  },
  bn: {
    back: 'মূল পাতা', title: 'মসজিদের তালিকা', nearTitle: 'কাছের মসজিদ', now: (c: string) => `ঢাকায় এখন সময় ${c}`, search: 'মসজিদ, রোড বা এলাকা খুঁজুন',
    near: 'সবচেয়ে কাছে', locating: 'অবস্থান খোঁজা হচ্ছে...', catch: 'যেগুলো ধরতে পারব', women: 'মহিলাদের জায়গা', parking: 'পার্কিং',
    noGps: 'আপনার ব্রাউজারে অবস্থান দেখার সুবিধা নেই।', gpsDenied: 'আপনার অবস্থান জানা যায়নি। ব্রাউজারে লোকেশনের অনুমতি দিন।',
    approx: 'হাঁটার সময় আনুমানিক।', known: (n: string) => `এখন পর্যন্ত ${n}টি মসজিদের সঠিক অবস্থান জানা আছে। বাকিগুলো দূরত্ব ছাড়া পরে দেখানো হয়েছে।`,
    found: (n: string) => `${n}টি মসজিদ`, one: '১টি মসজিদ', none: 'কোনো মসজিদ পাওয়া যায়নি।', clear: 'খোঁজা ও ফিল্টার মুছুন',
    honest: 'ধানমন্ডি থেকে শুরু করে আমরা একে একে মসজিদে যাচ্ছি। মসজিদ নিশ্চিত করার পরেই জামাতের সময় দেখানো হয়।',
    loading: 'মসজিদের তালিকা আসছে...', error: 'মসজিদের তালিকা আনা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।', retry: 'আবার চেষ্টা করুন',
  },
};

function MosqueList({ q, startArea, startNear }: { q: string; startArea: string; startNear: boolean }) {
  const lang = useLang();
  const t = COPY[lang];
  const now = useNow();
  const { spot, state } = usePlace();
  const { mosques, needs, failed, retry } = useMosques();
  const [query, setQuery] = useState(q);
  const [area, setArea] = useState(startArea || 'All Areas');
  const [near, setNear] = useState(startNear);
  const [only, setOnly] = useState({ catch: false, women: false, parking: false });

  const all = useMemo(
    () =>
      (mosques ?? []).map((m) => {
        const english = `${m.name} ${m.address} ${m.area}`;
        return {
          ...m,
          text: `${english} ${localizeMosqueName(english, undefined, 'bn')}`.toLowerCase(),
          women: Boolean(m.has_women_space || m.women_prayer_space),
          km: near && spot ? distanceKm(spot, m) : undefined,
        };
      }),
    [mosques, near, spot]
  );
  const areas = useMemo(() => [...new Set(all.map((m) => m.area).filter(Boolean))].sort((a, b) => Number(b === startArea) - Number(a === startArea) || a.localeCompare(b)), [all, startArea]);
  const anyTimes = all.some(hasTimes);
  const sorted = near && spot !== null;

  const words = query.trim().toLowerCase();
  const visible = all
    .map((m) => ({
      ...m,
      jamaat: now && hasTimes(m) ? DAILY.map((p) => jamaatFor(m, p.key, now)).filter((j) => j !== null).sort((a, b) => a.left - b.left)[0] ?? null : null,
    }))
    .filter(
      (m) =>
        (area === 'All Areas' || m.area === area) &&
        (!words || m.text.includes(words)) &&
        (!only.women || m.women) &&
        (!only.parking || m.has_parking) &&
        (!only.catch || canCatch(m, sorted))
    )
    .sort((a, b) => (sorted ? (a.km ?? 1e9) - (b.km ?? 1e9) : 0) || (a.jamaat?.left ?? 1e9) - (b.jamaat?.left ?? 1e9));

  const chip = (on: boolean) =>
    `min-h-11 cursor-pointer rounded-full border px-4 text-[15px] font-semibold ${on ? 'border-[#9c4a2f] bg-[#9c4a2f] text-[#fff9ee]' : 'border-[#e8d9c2] bg-white text-[#5a4338]'}`;
  const filters = [
    { key: 'catch' as const, show: anyTimes },
    { key: 'women' as const, show: all.some((m) => m.women) },
    { key: 'parking' as const, show: all.some((m) => m.has_parking) },
  ].filter((f) => f.show);

  return (
    <div className="min-h-screen">
      <PageTop back={t.back}>
        <h1 className="pt-1 text-3xl font-bold">{sorted ? t.nearTitle : t.title}</h1>
        {now && <p className="text-[#d5e5e6]">{t.now(clockOf(dhakaNow(now).minutes, lang))}</p>}
      </PageTop>
      <main className="mx-auto max-w-3xl space-y-4 px-4 pb-10 pt-1">
        <label className="flex items-center gap-2.5 rounded-[14px] border border-[#cdbba3] bg-white px-4 text-[#6b5145] focus-within:ring-2 focus-within:ring-[#173f4a]">
          <Search className="h-5 w-5 shrink-0" />
          <input type="search" aria-label={t.search} placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)} className="h-[52px] min-w-0 flex-1 bg-transparent text-base text-[#33211a] placeholder:text-[#6b5145] focus:outline-none" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={sorted}
            onClick={() => {
              setNear(!sorted);
              if (!sorted) locate();
            }}
            className={chip(sorted)}
          >
            {near && state === 'locating' ? t.locating : t.near}
          </button>
          {filters.map((f) => (
            <button key={f.key} type="button" aria-pressed={only[f.key]} onClick={() => setOnly({ ...only, [f.key]: !only[f.key] })} className={chip(only[f.key])}>
              {t[f.key]}
            </button>
          ))}
        </div>
        {near && (state === 'noGps' || state === 'gpsDenied') && <p role="alert" className="rounded-xl bg-[#fbe3b8] px-4 py-3 text-[#643a00]">{t[state]}</p>}
        {areas.length > 0 && <AreaFilterBar areas={areas} selectedArea={area} onSelectArea={setArea} />}

        {failed && (
          <div role="alert" className="rounded-[18px] border border-[#e8d9c2] bg-white p-6 text-center">
            <p>{t.error}</p>
            <button type="button" onClick={retry} className="mt-3 min-h-11 cursor-pointer rounded-xl bg-[#173f4a] px-5 font-semibold text-white">{t.retry}</button>
          </div>
        )}
        {!mosques && !failed && <p className="py-10 text-center text-[#6b5145]">{t.loading}</p>}
        {mosques && (
          <>
            {!anyTimes && <p className="rounded-[14px] bg-[#f0e4d0] px-4 py-3 text-[15px] text-[#5a4338]">{t.honest}</p>}
            {sorted && <p className="text-[15px] text-[#6b5145]">{t.approx} {t.known(num(all.filter(hasLocation).length, lang))}</p>}
            <p role="status" className="font-semibold">{visible.length === 1 ? t.one : t.found(num(visible.length, lang))}</p>
            {visible.length === 0 && (
              <div className="rounded-[18px] border border-[#e8d9c2] bg-white p-6 text-center">
                <p>{t.none}</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setArea('All Areas');
                    setOnly({ catch: false, women: false, parking: false });
                  }}
                  className="mt-2 min-h-11 cursor-pointer font-semibold text-[#173f4a] underline underline-offset-4"
                >
                  {t.clear}
                </button>
              </div>
            )}
            <div className="space-y-3">
              {visible.map((m) => <MosqueRow key={m.id} mosque={m} lang={lang} need={needs[m.id]} />)}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function FromAddress() {
  const params = useSearchParams();
  return <MosqueList key={params.toString()} q={params.get('q') ?? ''} startArea={params.get('area') ?? ''} startNear={params.get('near') === '1'} />;
}

export default function MosquesPage() {
  return (
    <Suspense fallback={null}>
      <FromAddress />
    </Suspense>
  );
}
