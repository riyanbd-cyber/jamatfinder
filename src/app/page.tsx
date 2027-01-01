'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { HandHeart, MapPin, Search, Navigation, Wind, Users, CheckCircle2, ArrowUpDown, Droplets } from 'lucide-react';
import SunnahBanner from '@/components/SunnahBanner';
import LanguageToggle from '@/components/LanguageToggle';
import AreaFilterBar from '@/components/AreaFilterBar';
import { supabase } from '@/lib/supabase';
import { localizeMosqueName } from '@/lib/bnMosque';
import { useLang } from '@/lib/useLang';
import {
  PRAYERS,
  type PrayerKey,
  directionsUrl,
  formatJamaat,
  hasLocation,
  hasTimes,
  num,
  onlyConfirmedTimes,
  taka,
  timesKnown,
} from '@/lib/mosqueInfo';

type Mosque = {
  id: string;
  name: string;
  area: string;
  address: string;
  latitude: number;
  longitude: number;
  has_ac: boolean;
  has_women_space: boolean;
  women_prayer_space?: boolean;
  has_elevator?: boolean;
  has_lift?: boolean;
  has_washroom?: boolean;
  admin_user_id?: string | null;
  bkash_number?: string | null;
  nagad_number?: string | null;
  rocket_number?: string | null;
  upay_number?: string | null;
  bank_account_number?: string | null;
} & Partial<Record<PrayerKey, string | null>>;

type Need = { mosque_id: string; title: string; target_amount: number | null; raised_amount: number | null };

const COPY = {
  en: {
    needs: 'Needs help',
    raisedOf: (a: string, b: string) => `${a} of ${b} raised`,
    tagline: 'Jamaat times at mosques across Dhaka',
    committee: 'For mosques',
    search: 'Search mosque, road or area',
    nearest: 'Nearest mosque',
    locating: 'Finding you...',
    sorted: 'Sorted by nearest',
    loading: 'Loading mosques...',
    none: 'No mosques matched your search.',
    loadError: 'Could not load the mosques. Check your internet and try again.',
    retry: 'Try again',
    noTimes: 'Not updated yet',
    honest: 'We are visiting mosques one by one, starting with Dhanmondi. A jamaat time appears here only after the mosque confirms it.',
    directions: 'Directions',
    verified: 'Times confirmed',
    claim: 'Is this your mosque?',
    noGps: 'Your browser does not support location.',
    gpsDenied: 'Could not get your location. Please allow location access in your browser.',
    ac: 'AC',
    women: "Women's space",
    lift: 'Lift',
    washroom: 'Washroom',
    portal: 'Mosque committee login',
    footer: 'JamatFinder • Dhaka, Bangladesh',
    motto: 'Find your jamaat, wherever you are in Dhaka',
  },
  bn: {
    needs: 'সাহায্য প্রয়োজন',
    raisedOf: (a: string, b: string) => `${b}-এর মধ্যে ${a} সংগৃহীত`,
    tagline: 'ঢাকার মসজিদগুলোর জামাতের সময়',
    committee: 'মসজিদ কমিটি',
    search: 'মসজিদ, রোড বা এলাকা খুঁজুন',
    nearest: 'নিকটতম মসজিদ',
    locating: 'অবস্থান খোঁজা হচ্ছে...',
    sorted: 'কাছের মসজিদ আগে',
    loading: 'মসজিদের তালিকা আসছে...',
    none: 'কোনো মসজিদ পাওয়া যায়নি।',
    loadError: 'মসজিদের তালিকা আনা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।',
    retry: 'আবার চেষ্টা করুন',
    noTimes: 'এখনো হালনাগাদ হয়নি',
    honest: 'ধানমন্ডি থেকে শুরু করে আমরা একে একে মসজিদে যাচ্ছি। মসজিদ নিশ্চিত করার পরেই এখানে জামাতের সময় দেখানো হয়।',
    directions: 'পথ দেখুন',
    verified: 'সময় নিশ্চিত',
    claim: 'এটি কি আপনার মসজিদ?',
    noGps: 'আপনার ব্রাউজারে অবস্থান দেখার সুবিধা নেই।',
    gpsDenied: 'আপনার অবস্থান জানা যায়নি। ব্রাউজারে লোকেশনের অনুমতি দিন।',
    ac: 'এসি',
    women: 'মহিলাদের জায়গা',
    lift: 'লিফট',
    washroom: 'ওয়াশরুম',
    portal: 'মসজিদ কমিটি লগইন',
    footer: 'জামাত ফাইন্ডার • ঢাকা, বাংলাদেশ',
    motto: 'ঢাকার যেখানেই থাকুন, জামাত খুঁজে নিন',
  },
};

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function Home() {
  const lang = useLang();
  const t = COPY[lang];
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [needs, setNeeds] = useState<Record<string, Need>>({});
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState<'noGps' | 'gpsDenied' | null>(null);
  const [area, setArea] = useState('All Areas');

  useEffect(() => {
    let active = true;
    supabase
      .from('mosques')
      .select('*')
      .order('name', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error || !data) return setStatus('error');
        setMosques((data as Mosque[]).map(onlyConfirmedTimes));
        setStatus('ready');
      });
    supabase
      .from('mosque_works')
      .select('mosque_id, title, target_amount, raised_amount')
      .neq('status', 'completed')
      .gt('target_amount', 0)
      .order('created_at')
      .then(({ data }) => {
        if (!active) return;
        // The newest project that still needs money is the one shown on the card.
        setNeeds(Object.fromEntries(((data ?? []) as Need[]).filter((w) => (w.raised_amount ?? 0) < w.target_amount!).map((w) => [w.mosque_id, w])));
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  function findNearest() {
    setGpsError(null);
    if (!navigator.geolocation) return setGpsError('noGps');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        setCoords({ lat: c.latitude, lng: c.longitude });
        setLocating(false);
      },
      () => {
        setGpsError('gpsDenied');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  const areas = useMemo(() => [...new Set(mosques.map((m) => m.area).filter(Boolean))].sort(), [mosques]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mosques
      .filter((m) => {
        if (area !== 'All Areas' && m.area !== area) return false;
        if (!q) return true;
        const english = `${m.name} ${m.address} ${m.area}`;
        return `${english} ${localizeMosqueName(english, undefined, 'bn')}`.toLowerCase().includes(q);
      })
      .map((m) => ({
        ...m,
        distance:
          coords && hasLocation(m) ? distanceKm(coords.lat, coords.lng, m.latitude, m.longitude) : undefined,
      }))
      .sort(
        (a, b) =>
          (a.distance ?? Infinity) - (b.distance ?? Infinity) || timesKnown(b) - timesKnown(a)
      );
  }, [mosques, query, area, coords]);

  return (
    <div className="min-h-screen bg-[#faf6ef] text-[#1b4332]">
      <header className="medina-pattern text-white">
        <div className="mx-auto max-w-3xl px-4 py-5">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{lang === 'bn' ? 'জামাত ফাইন্ডার' : 'JamatFinder'}</h1>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/admin"
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1b4332] transition hover:bg-[#f5efe6]"
              >
                {t.committee}
              </Link>
              <LanguageToggle />
            </div>
          </div>
          <p className="mt-1 text-sm text-emerald-100">{t.tagline}</p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">{t.search}</span>
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                placeholder={t.search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-base text-[#1b4332] placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 sm:text-sm"
              />
            </label>
            <button
              type="button"
              onClick={findNearest}
              disabled={locating}
              className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
            >
              <Navigation className="h-4 w-4" />
              {locating ? t.locating : coords ? t.sorted : t.nearest}
            </button>
          </div>
          {gpsError && (
            <p role="alert" className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-sm text-amber-100">
              {t[gpsError]}
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5">
        <SunnahBanner />
        <AreaFilterBar areas={areas} selectedArea={area} onSelectArea={setArea} />

        {status === 'ready' && (
          <p className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">{t.honest}</p>
        )}
        {status === 'loading' && <p className="py-12 text-center text-[#6b7280]">{t.loading}</p>}
        {status === 'error' && (
          <div className="rounded-2xl border border-[#e8e2d9] bg-white py-10 text-center">
            <p className="text-[#4b5563]">{t.loadError}</p>
            <button
              type="button"
              onClick={() => {
                setStatus('loading');
                setAttempt((n) => n + 1);
              }}
              className="mt-3 cursor-pointer rounded-full bg-[#1b4332] px-4 py-2 text-sm font-semibold text-white"
            >
              {t.retry}
            </button>
          </div>
        )}
        {status === 'ready' && visible.length === 0 && (
          <p className="rounded-2xl border border-[#e8e2d9] bg-white py-12 text-center text-[#4b5563]">{t.none}</p>
        )}

        <div className="space-y-4">
          {visible.map((m) => (
            <MosqueCard key={m.id} mosque={m} lang={lang} need={needs[m.id]} />
          ))}
        </div>

        <footer className="mt-14 border-t border-[#e8e2d9] pb-10 pt-8 text-center">
          <p className="text-sm font-semibold">{t.motto}</p>
          <p className="mt-1 text-xs text-[#6b7280]">{t.footer}</p>
          <Link
            href="/admin"
            className="mt-4 inline-block rounded-full border border-[#d8cbb8] bg-[#f5efe6] px-3.5 py-1.5 text-xs font-medium transition hover:border-[#b08968]"
          >
            {t.portal}
          </Link>
        </footer>
      </main>
    </div>
  );
}

function MosqueCard({ mosque, lang, need }: { mosque: Mosque & { distance?: number }; lang: 'en' | 'bn'; need?: Need }) {
  const t = COPY[lang];
  const known = hasTimes(mosque);
  const canGive = mosque.bkash_number || mosque.nagad_number || mosque.rocket_number || mosque.upay_number || mosque.bank_account_number;
  const facilities = [
    { on: mosque.has_ac, label: t.ac, Icon: Wind },
    { on: mosque.has_women_space || mosque.women_prayer_space, label: t.women, Icon: Users },
    { on: mosque.has_elevator || mosque.has_lift, label: t.lift, Icon: ArrowUpDown },
    { on: mosque.has_washroom, label: t.washroom, Icon: Droplets },
  ].filter((f) => f.on);

  let away = '';
  if (mosque.distance !== undefined) {
    const near = mosque.distance < 1;
    const n = num(near ? Math.round(mosque.distance * 1000) : mosque.distance.toFixed(1), lang);
    away = lang === 'bn' ? `${n} ${near ? 'মিটার' : 'কিমি'} দূরে` : `${n} ${near ? 'm' : 'km'} away`;
  }

  return (
    <article className="medina-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-snug">
            <Link href={`/mosque/${mosque.id}`} className="hover:underline">
              {localizeMosqueName(mosque.name, undefined, lang)}
            </Link>
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[#6b7280]">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-700" />
            {localizeMosqueName(mosque.address, undefined, lang)}
          </p>
          {away && <p className="mt-1 text-sm font-semibold text-emerald-700">{away}</p>}
        </div>
        <a
          href={directionsUrl(mosque)}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
        >
          {t.directions}
        </a>
      </div>

      {known ? (
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {PRAYERS.map((p) => (
            <div
              key={p.key}
              className={`rounded-xl border px-1 py-2.5 text-center ${
                p.key === 'jummah_jamat' ? 'border-[#d8cbb8] bg-[#f5efe6]' : 'border-[#e8e2d9] bg-[#faf8f5]'
              }`}
            >
              <div className="text-xs font-semibold text-[#1b4332]/80">{p[lang]}</div>
              <div className="mt-0.5 text-sm font-bold text-[#1f2937]">
                {formatJamaat(mosque[p.key], p.key, lang) ?? '—'}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-[#faf8f5] px-4 py-3 text-sm text-[#6b7280]">{t.noTimes}</p>
      )}

      {need && canGive && (
        <Link href={`/mosque/${mosque.id}#donate`} className="mt-3 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <HandHeart className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <span>
            <strong>{t.needs}: {need.title}</strong>
            <span className="block">{t.raisedOf(taka(need.raised_amount ?? 0, lang), taka(need.target_amount!, lang))}</span>
          </span>
        </Link>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ece6dc] pt-3 text-xs">
        <div className="flex flex-wrap gap-2">
          {facilities.map(({ label, Icon }) => (
            <span key={label} className="inline-flex items-center gap-1 rounded-lg border border-[#e5e0d8] bg-[#faf8f5] px-2.5 py-1">
              <Icon className="h-3.5 w-3.5 text-[#2d6a4f]" /> {label}
            </span>
          ))}
        </div>
        {known && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#e9f2ee] px-2.5 py-1 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5" /> {t.verified}
          </span>
        )}
        {!mosque.admin_user_id && (
          <Link
            href={`/admin?mosqueId=${encodeURIComponent(mosque.id)}`}
            className="font-semibold text-emerald-800 underline underline-offset-2"
          >
            {t.claim}
          </Link>
        )}
      </div>
    </article>
  );
}
