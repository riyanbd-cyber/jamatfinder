'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, Search } from 'lucide-react';
import LanguageToggle from '@/components/LanguageToggle';
import MosqueRow, { canCatch } from '@/components/MosqueRow';
import MosqueScene from '@/components/MosqueScene';
import SunnahBanner from '@/components/SunnahBanner';
import { localizeDisplayText } from '@/lib/banglaNames';
import { PRAYERS, dhakaNow, hasTimes, num, type PrayerKey } from '@/lib/mosqueInfo';
import { clockOf, distanceKm, jamaatFor } from '@/lib/jamaatNow';
import { DAILY, SKIES, skyAbovePaper, skyKeyAt } from '@/lib/sky';
import { useLang } from '@/lib/useLang';
import { locate, useMosques, useNow, usePlace } from '@/lib/useMosques';

/** The first visits: eight mosques in Dhanmondi, before moving to the next area. */
const START_AREA = 'Dhanmondi';
const START_GOAL = 8;

const OF_BN: Record<string, string> = {
  fajr_jamat: 'ফজরের', dhuhr_jamat: 'যোহরের', asr_jamat: 'আসরের', maghrib_jamat: 'মাগরিবের', isha_jamat: 'এশার', jummah_jamat: 'জুমার',
};

const COPY = {
  en: {
    brand: 'Jamat Finder', committee: 'For mosques', loading: 'Loading mosques...', welcome: 'Find your jamaat, wherever you are in Dhaka',
    soonLead: 'Starting with Dhanmondi', soon: 'Correct jamaat times are coming, in sha Allah',
    soonText: 'We are visiting mosques one by one. A jamaat time appears here only after the mosque confirms it.',
    progress: 'Mosques in Dhanmondi with confirmed times', of: (a: string, b: string) => `${a} of ${b}`,
    meanwhile: 'You can already find a mosque and get directions.',
    catchLead: (p: string) => `You can still catch ${p} at`, count: (n: number, near: boolean) => `${n} ${n === 1 ? 'mosque' : 'mosques'}${near ? ' near you' : ''}`,
    overLead: (p: string) => `${p} jamaat`, over: 'No more today at the mosques we know', overNear: 'None within walking distance in time',
    now: (c: string) => `It is now ${c} in Dhaka`, nextList: 'Next jamaats', nearest: 'See mosques near you', all: 'See all mosques',
    search: 'Search mosque, road or area', go: 'Search', areas: 'Browse by area', needs: 'Mosques that need help',
    error: 'Could not load the mosques. Check your internet and try again.', retry: 'Try again',
    join: 'On a mosque committee? Log in or sign up', foot: 'Dhaka, Bangladesh',
  },
  bn: {
    brand: 'জামাত ফাইন্ডার', committee: 'মসজিদ কমিটি', loading: 'মসজিদের তালিকা আসছে...', welcome: 'ঢাকার যেখানেই থাকুন, জামাত খুঁজে নিন',
    soonLead: 'ধানমন্ডি থেকে শুরু হচ্ছে', soon: 'সঠিক জামাতের সময় আসছে, ইনশাআল্লাহ',
    soonText: 'আমরা একে একে মসজিদে যাচ্ছি। মসজিদ নিশ্চিত করার পরেই এখানে জামাতের সময় দেখানো হয়।',
    progress: 'ধানমন্ডিতে সময় নিশ্চিত করা মসজিদ', of: (a: string, b: string) => `${b}টির মধ্যে ${a}টি`,
    meanwhile: 'এখনই মসজিদ খুঁজে পথ দেখে নিতে পারবেন।',
    catchLead: (p: string) => `${p} জামাত ধরতে পারবেন`, count: (n: number, near: boolean) => `${near ? 'কাছের ' : ''}${num(n, 'bn')}টি মসজিদে`,
    overLead: (p: string) => `${p} জামাত`, over: 'আমাদের জানা মসজিদগুলোতে আজ আর নেই', overNear: 'হেঁটে সময়মতো পৌঁছানোর মতো কাছে নেই',
    now: (c: string) => `ঢাকায় এখন সময় ${c}`, nextList: 'পরবর্তী জামাত', nearest: 'কাছের মসজিদ দেখুন', all: 'সব মসজিদ দেখুন',
    search: 'মসজিদ, রোড বা এলাকা খুঁজুন', go: 'খুঁজুন', areas: 'এলাকা অনুযায়ী খুঁজুন', needs: 'যেসব মসজিদে সাহায্য প্রয়োজন',
    error: 'মসজিদের তালিকা আনা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।', retry: 'আবার চেষ্টা করুন',
    join: 'মসজিদ কমিটির সদস্য? লগইন বা সাইন আপ করুন', foot: 'ঢাকা, বাংলাদেশ',
  },
};

export default function Home() {
  const lang = useLang();
  const t = COPY[lang];
  const router = useRouter();
  const now = useNow();
  const { spot } = usePlace();
  const { mosques, needs, failed, retry } = useMosques();
  const [picked, setPicked] = useState<PrayerKey | null>(null);
  const [query, setQuery] = useState('');

  const timed = useMemo(() => (mosques ?? []).filter(hasTimes), [mosques]);
  const ready = timed.length > 0 && now !== null;

  const soonest = (key: PrayerKey) =>
    now ? timed.map((m) => jamaatFor(m, key, now)).filter((j) => j !== null).sort((a, b) => a.left - b.left)[0] : undefined;
  // Without a choice, show the prayer whose jamaat comes first.
  const upcoming = ready ? DAILY.map((p) => ({ key: p.key, j: soonest(p.key) })).filter((x) => x.j).sort((a, b) => a.j!.left - b.j!.left)[0]?.key : undefined;
  const prayer: PrayerKey = (ready && picked) || upcoming || (now ? skyKeyAt(now) : 'asr_jamat');
  const sky = SKIES[prayer];

  const realKey = (key: PrayerKey): PrayerKey =>
    key === 'dhuhr_jamat' ? soonest(key)?.key ?? (now && dhakaNow(now).isFriday ? 'jummah_jamat' : key) : key;
  const label = (key: PrayerKey) => PRAYERS.find((p) => p.key === realKey(key))![lang];
  const ofPrayer = lang === 'bn' ? OF_BN[realKey(prayer)] : label(prayer);

  const listed = now
    ? timed
        .map((m) => ({ ...m, km: spot ? distanceKm(spot, m) : undefined, jamaat: jamaatFor(m, prayer, now) }))
        .filter((m) => m.jamaat)
        .sort((a, b) => Number(canCatch(b, Boolean(spot))) - Number(canCatch(a, Boolean(spot))) || (spot ? (a.km ?? Infinity) - (b.km ?? Infinity) : 0) || a.jamaat!.left - b.jamaat!.left)
    : [];
  const open = listed.filter((m) => canCatch(m, Boolean(spot)));
  const shown = (open.length ? open : listed).slice(0, 6);
  const helpers = (mosques ?? []).filter((m) => m.canGive && needs[m.id]).slice(0, 3);
  const areas = [...new Set((mosques ?? []).map((m) => m.area).filter(Boolean))].sort((a, b) => Number(b === START_AREA) - Number(a === START_AREA) || a.localeCompare(b));
  const started = timed.filter((m) => m.area === START_AREA).length;

  const lead = !mosques ? '' : ready ? (open.length ? t.catchLead(ofPrayer) : t.overLead(ofPrayer)) : t.soonLead;
  const title = !mosques ? t.welcome : ready ? (open.length ? t.count(open.length, Boolean(spot)) : spot ? t.overNear : t.over) : t.soon;

  return (
    <div className="min-h-screen">
      <header style={{ background: skyAbovePaper(sky), color: sky.ink }} className="overflow-hidden">
        <div className="mx-auto max-w-5xl px-5">
          <div className="flex items-center justify-between gap-2 pt-3">
            <span className="font-heading text-[22px] font-bold">{t.brand}</span>
            <div className="-mr-2 flex items-center">
              <Link href="/admin" className="inline-flex min-h-11 items-center px-2 font-semibold underline-offset-4 hover:underline">{t.committee}</Link>
              <LanguageToggle />
            </div>
          </div>
          <div className="pb-2 pt-4 sm:pt-8 sm:text-center">
            {lead && <p>{lead}</p>}
            <h1 className={`pt-1 font-bold sm:text-5xl sm:leading-tight ${ready && open.length ? 'text-[40px]' : 'text-[32px]'}`}>{title}</h1>
            {ready && <p className="mt-1">{t.now(clockOf(dhakaNow(now).minutes, lang))}</p>}
          </div>
        </div>
        <MosqueScene sky={sky} className="sm:h-72" />
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 pb-10 pt-3">
        {ready && (
          <div className="mx-auto grid max-w-2xl grid-cols-5 gap-1 rounded-2xl bg-[#f0e4d0] p-1">
            {DAILY.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={prayer === p.key}
                onClick={() => setPicked(p.key)}
                className={`min-h-11 cursor-pointer rounded-xl text-[15px] font-semibold ${prayer === p.key ? 'bg-[#9c4a2f] text-[#fff9ee]' : 'text-[#5a4338]'}`}
              >
                {label(p.key)}
              </button>
            ))}
          </div>
        )}

        {failed && (
          <div role="alert" className="rounded-[18px] border border-[#e8d9c2] bg-white p-6 text-center">
            <p>{t.error}</p>
            <button type="button" onClick={retry} className="mt-3 min-h-11 cursor-pointer rounded-xl bg-[#173f4a] px-5 font-semibold text-white">{t.retry}</button>
          </div>
        )}
        {!mosques && !failed && <p className="py-4 text-center text-[#6b5145]">{t.loading}</p>}

        {ready && shown.length > 0 && (
          <section className="grid gap-3 md:grid-cols-2">
            {!open.length && <h2 className="text-xl font-bold md:col-span-2">{t.nextList}</h2>}
            {shown.map((m) => <MosqueRow key={m.id} mosque={m} lang={lang} />)}
          </section>
        )}

        {mosques && started < START_GOAL && (
          <section className="mx-auto max-w-2xl rounded-[18px] border border-[#e8d9c2] bg-white p-5">
            <p className="flex items-baseline justify-between gap-3 font-semibold">
              <span>{t.progress}</span>
              <span className="shrink-0 text-[#9c4a2f]">{t.of(num(started, lang), num(START_GOAL, lang))}</span>
            </p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#eadfcb]">
              <div className="h-full bg-[#9c4a2f]" style={{ width: `${(started / START_GOAL) * 100}%` }} />
            </div>
            <p className="mt-3 text-[#5a4338]">{t.soonText}</p>
            {!ready && <p className="mt-1 font-semibold">{t.meanwhile}</p>}
          </section>
        )}

        <section className="mx-auto max-w-2xl space-y-3">
          <Link
            href="/mosques?near=1"
            onClick={locate}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-[14px] bg-[#173f4a] px-4 text-[17px] font-semibold text-[#fff9ee] hover:bg-[#10303a]"
          >
            <MapPin className="h-5 w-5" /> {t.nearest}
          </Link>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/mosques${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
            }}
            className="flex items-center rounded-[14px] border border-[#cdbba3] bg-white pl-4 focus-within:ring-2 focus-within:ring-[#173f4a]"
          >
            <input
              type="search"
              aria-label={t.search}
              placeholder={t.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-[52px] min-w-0 flex-1 bg-transparent text-base placeholder:text-[#6b5145] focus:outline-none"
            />
            <button type="submit" aria-label={t.go} className="flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center text-[#173f4a]">
              <Search className="h-5 w-5" />
            </button>
          </form>
        </section>

        {areas.length > 0 && (
          <section className="mx-auto max-w-3xl">
            <h2 className="text-xl font-bold sm:text-center">{t.areas}</h2>
            <div className="mt-3 flex flex-wrap gap-2 sm:justify-center">
              {areas.map((a) => (
                <Link key={a} href={`/mosques?area=${encodeURIComponent(a)}`} className="inline-flex min-h-11 items-center rounded-full border border-[#e8d9c2] bg-white px-4 text-[15px] font-semibold hover:border-[#9c4a2f]">
                  {localizeDisplayText(a, lang === 'bn')}
                </Link>
              ))}
              <Link href="/mosques" className="inline-flex min-h-11 items-center rounded-full bg-[#f0e4d0] px-4 text-[15px] font-semibold text-[#6f2f1b]">{t.all}</Link>
            </div>
          </section>
        )}

        {helpers.length > 0 && (
          <section>
            <h2 className="text-xl font-bold">{t.needs}</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {helpers.map((m) => <MosqueRow key={m.id} mosque={{ ...m, jamaat: null }} lang={lang} need={needs[m.id]} />)}
            </div>
          </section>
        )}

        <SunnahBanner />
      </main>

      <footer className="bg-[#173f4a] px-4 py-8 text-center text-[#fff9ee]">
        <p className="font-heading text-lg font-bold">{t.welcome}</p>
        <Link href="/admin" className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{t.join}</Link>
        <p className="mt-1 text-sm text-[#d5e5e6]">{t.brand} · {t.foot}</p>
      </footer>
    </div>
  );
}
