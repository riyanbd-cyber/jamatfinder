'use client';


import { formatAreaName } from "@/lib/areaLocalization";
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Users,
  Wrench,
  Wallet,
  Copy,
  Check,
  Building2,
  Clock,
  MapPin,
  ExternalLink,
  Share2,
  Wind,
  Accessibility,
  ArrowUpDown,
  Droplets,
  Languages,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import MosqueLedBoard from '@/components/MosqueLedBoard';
import { localizeMosqueName } from "@/lib/bnMosque";

const PRAYER_FIELDS = [
  { key: 'fajr_jamat', en: 'Fajr', bn: 'ফজর' },
  { key: 'dhuhr_jamat', en: 'Dhuhr', bn: 'জোহর' },
  { key: 'asr_jamat', en: 'Asr', bn: 'আসর' },
  { key: 'maghrib_jamat', en: 'Maghrib', bn: 'মাগরিব' },
  { key: 'isha_jamat', en: 'Isha', bn: 'এশা' },
  { key: 'jummah_jamat', en: 'Jummah', bn: 'জুম্মা' },
] as const;

function parseTimeToMinutes(value?: string | null): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  const match12 = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match12) {
    let hours = Number(match12[1]) % 12;
    const mins = Number(match12[2]);
    if (match12[3].toUpperCase() === 'PM') hours += 12;
    return hours * 60 + mins;
  }
  const match24 = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    return Number(match24[1]) * 60 + Number(match24[2]);
  }
  return null;
}

function MosqueProfileContent() {
  const params = useParams();
  const id = params?.id as string;

  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [copiedShare, setCopiedShare] = useState(false);
  const [mosque, setMosque] = useState<any>(null);
  const [staff, setStaff] = useState<any[]>([]);
  const [works, setWorks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [shared, setShared] = useState(false);
  const [nowTick, setNowTick] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNowTick(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!id) return;
    async function load() {
      setLoading(true);
      const [{ data: mData }, { data: sData }, { data: wData }] = await Promise.all([
        supabase.from('mosques').select('*').eq('id', id).single(),
        supabase
          .from('mosque_staff')
          .select('*')
          .eq('mosque_id', id)
          .order('sort_order', { ascending: true }),
        supabase.from('mosque_works').select('*').eq('mosque_id', id),
      ]);
      if (mData) setMosque(mData);
      if (sData) setStaff(sData);
      if (wData) setWorks(wData);
      setLoading(false);
    }
    load();
  }, [id]);

  const nextPrayerInfo = useMemo(() => {
    if (!mosque) return null;
    const nowMins = nowTick.getHours() * 60 + nowTick.getMinutes();
        const candidates = PRAYER_FIELDS
      .filter((p) => p.key !== 'jummah_jamat')
      .map((p) => ({
        key: p.key,
        en: p.en,
        bn: p.bn,
        mins: parseTimeToMinutes(mosque[p.key]),
      }))
      .filter((p) => p.mins !== null)
      .sort((a, b) => Number(a.mins) - Number(b.mins));

    if (candidates.length === 0) return null;

    const first = candidates[0]!;
    const matched = candidates.find((c) => typeof c.mins === "number" && c.mins >= nowMins);
    const upcoming = matched ?? {
      key: first.key,
      en: first.en,
      bn: first.bn,
      mins: Number(first.mins) + 24 * 60,
    };

    const diff = Number(upcoming.mins) - nowMins;
    const hrs = Math.floor(diff / 60);
    const mins = diff % 60;

    return {
      label: lang === 'bn' ? upcoming.bn : upcoming.en,
      time: mosque[upcoming.key],
      countdown:
        lang === 'bn'
          ? `${hrs > 0 ? `${hrs} ঘণ্টা ` : ''}${mins} মিনিট বাকি`
          : `in ${hrs > 0 ? `${hrs}h ` : ''}${mins}m`,
    };

  }, [mosque, nowTick, lang]);

  function copyValue(key: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function handleShare() {
    const shareUrl = window.location.href;
    const title = mosque?.name || 'JamatFinder';
    try {
      if (navigator.share) {
        await navigator.share({ title, url: shareUrl });
        return;
      }
    } catch {
      // Fallback to clipboard copy
    }
    navigator.clipboard.writeText(shareUrl);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  }

  const mapsUrl = useMemo(() => {
    if (!mosque) return '';
    if (mosque.latitude && mosque.longitude) {
      return `https://www.google.com/maps/search/?api=1&query=${mosque.latitude},${mosque.longitude}`;
    }
    const q = encodeURIComponent(
      `${mosque.name || ''} ${mosque.address || mosque.area || 'Dhaka'}`.trim()
    );
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  }, [mosque]);

  const facilities = useMemo(() => {
    if (!mosque) return [];
    return [
      mosque.has_ac && { label: lang === 'bn' ? 'এসি সুবিধা' : 'AC', Icon: Wind },
      mosque.has_women_space && {
        label: lang === 'bn' ? 'মহিলাদের নামাজের জায়গা' : "Women's Space",
        Icon: Accessibility,
      },
      mosque.has_elevator && { label: lang === 'bn' ? 'লিফট' : 'Elevator', Icon: ArrowUpDown },
      mosque.has_washroom && {
        label: lang === 'bn' ? 'ওজু ও ওয়াশরুম' : 'Wudu & Washroom',
        Icon: Droplets,
      },
    ].filter(Boolean) as { label: string; Icon: any }[];
  }, [mosque, lang]);

  const hasDonations =
    mosque?.bkash_number ||
    mosque?.nagad_number ||
    mosque?.rocket_number ||
    mosque?.upay_number ||
    mosque?.bank_account_number ||
    mosque?.bank_name;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 text-zinc-600">
        {lang === 'bn' ? 'তথ্য লোড হচ্ছে...' : 'Loading mosque details...'}
      </div>
    );
  }

  if (!mosque) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 text-zinc-700 gap-4">
        <p>{lang === 'bn' ? 'মসজিদ পাওয়া যায়নি।' : 'Mosque not found.'}</p>
        <Link href="/" className="text-[#1b4332] font-medium hover:underline">
          ← {lang === 'bn' ? 'সব মসজিদে ফিরুন' : 'Back to all mosques'}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen sunnah-surface bg-zinc-50 relative overflow-hidden">
      {mosque.watermark_url && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: `url(${mosque.watermark_url})` }}
        />
      )}

      <header className="relative z-10 bg-[#1b4332] text-white py-8 px-4 shadow-sm">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-emerald-100 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              {lang === 'bn' ? 'সব মসজিদে ফিরুন' : 'Back to all mosques'}
            </Link>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-900/70 hover:bg-emerald-900 text-xs font-medium border border-emerald-500/40"
              >
                <Languages className="w-3.5 h-3.5" />
                {lang === 'en' ? 'বাংলা' : 'English'}
              </button>
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-900/70 hover:bg-emerald-900 text-xs font-medium border border-emerald-500/40"
              >
                {shared ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                {shared
                  ? lang === 'bn'
                    ? 'কপি হয়েছে'
                    : 'Copied'
                  : lang === 'bn'
                  ? 'শেয়ার'
                  : 'Share'}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              {mosque.watermark_url && (
                <img
                  src={mosque.watermark_url}
                  alt={localizeMosqueName(mosque.name, mosque.name_bn, lang)}
                  className="w-16 h-16 rounded-xl object-cover border-2 border-emerald-500/50 shadow"
                />
              )}
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">{localizeMosqueName(mosque.name, mosque.name_bn, lang)}</h1>
                <p className="text-emerald-100 text-sm mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 shrink-0" />
                  {lang === 'bn' ? localizeMosqueName(mosque.address_bn || mosque.address || mosque.area || mosque.location || 'Dhaka', undefined, 'bn') : (mosque.address || mosque.area || mosque.location || 'Dhaka')}
                </p>
              </div>
            </div>

            {mosque.admin_user_id ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-900/70 border border-emerald-400/40 text-xs font-semibold text-emerald-100 mt-2 w-fit">
                ✓ {lang === 'bn' ? 'মসজিদ কমিটি কর্তৃক যাচাইকৃত' : 'Verified by Mosque Committee'}
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-500/20 border border-amber-300/50 text-xs font-semibold text-amber-100">
                  {lang === 'bn' ? 'যাচাইয়ের অপেক্ষায়' : 'Pending Verification'}
                </span>
                <Link
                  href={`/admin?mosqueId=${encodeURIComponent(mosque.id)}`}
                  className="inline-flex items-center px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition"
                >
                  {lang === 'bn' ? 'এই মসজিদের কমিটি? ৬০ সেকেন্ডে দাবি করুন →' : 'Committee member? Claim in 60s →'}
                </Link>
              </div>
            )}

            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white text-emerald-900 font-semibold text-sm hover:bg-[#e9f2ee] transition shrink-0"
              >
                {lang === 'bn' ? 'ম্যাপে দেখুন' : 'Get Directions'}
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          {facilities.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-5">
              {facilities.map(({ label, Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-500/30 text-xs text-emerald-50"
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 max-w-3xl mx-auto px-4 py-8 space-y-6">
        <section className="bg-white/95 backdrop-blur rounded-2xl sunnah-card border border-zinc-200 shadow-sm p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#1b4332]" />
              {lang === 'bn' ? 'জামাতের সময়সূচি' : 'Live Jamat Timings'}
            </h2>
            {nextPrayerInfo && (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#e9f2ee] text-emerald-800 border border-[#c7dfd3]">
                {lang === 'bn' ? 'পরবর্তী জামাত:' : 'Next:'} {nextPrayerInfo.label} (
                {nextPrayerInfo.time}) • {nextPrayerInfo.countdown}
              </span>
            )}
          </div>

          <div className="mb-6">
              <MosqueLedBoard
                name={localizeMosqueName(mosque.name, mosque.name_bn, lang)}
                address={lang === 'bn' ? mosque.address_bn || mosque.address || mosque.area || '' : mosque.address || mosque.area || mosque.address_bn || ''}
                courtesy={mosque.courtesy || mosque.submitted_by || ''}
                lang={lang}
                timings={{
                  fajr: mosque.fajr_jamat || '--:--',
                  dhuhr: mosque.dhuhr_jamat || '--:--',
                  asr: mosque.asr_jamat || '--:--',
                  maghrib: mosque.maghrib_jamat || '--:--',
                  isha: mosque.isha_jamat || '--:--',
                  jummah: mosque.jummah_jamat || '--:--',
                }}
              />
            </div>
            {/* Facility & Accessibility Badges */}
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { key: "has_ac", labelEn: "AC", labelBn: "এসি সুবিধা" },
                { key: "has_wudu", labelEn: "Wudu Area", labelBn: "ওযুখানা" },
                { key: "has_parking", labelEn: "Parking", labelBn: "পার্কিং" },
                { key: "women_prayer_space", labelEn: "Women's Area", labelBn: "মহিলাদের নামাজের জায়গা" },
                { key: "wheelchair_accessible", labelEn: "Wheelchair Access", labelBn: "হুইলচেয়ার সুবিধা" },
                { key: "has_lift", labelEn: "Lift / Elevator", labelBn: "লিফট সুবিধা" },
              ]
                .filter((item) => Boolean((mosque as Record<string, unknown>)[item.key]))
                .map((item) => (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#c7dfd3] bg-[#e9f2ee] px-3 py-1 text-xs font-medium text-emerald-800"
                  >
                    <Accessibility className="h-3.5 w-3.5" />
                    {lang === "bn" ? item.labelBn : item.labelEn}
                  </span>
                ))}
            </div>
            {/* Google Maps Directions */}
            <div className="mt-4">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  String(
                    (mosque as Record<string, unknown>).latitude && (mosque as Record<string, unknown>).longitude
                      ? `${(mosque as Record<string, unknown>).latitude},${(mosque as Record<string, unknown>).longitude}`
                      : (lang === "bn"
                          ? (mosque as Record<string, unknown>).address_bn || (mosque as Record<string, unknown>).address || (mosque as Record<string, unknown>).name || ""
                          : (mosque as Record<string, unknown>).address || (mosque as Record<string, unknown>).name || "")
                  )
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50"
              >
                <MapPin className="h-4 w-4 text-[#1b4332]" />
                {lang === "bn" ? "গুগল ম্যাপে দিকনির্দেশনা" : "Google Maps Directions"}
                <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
              </a>
            </div>
            {/* Donation Progress Bars */}
            {(() => {
              const m = mosque as Record<string, unknown>;
              const raised = Number(m.raised_amount ?? m.donation_raised ?? m.funds_raised ?? m.collected_amount ?? 0);
              const goal = Number(m.goal_amount ?? m.donation_goal ?? m.fund_goal ?? m.target_amount ?? 0);
              const campaigns = Array.isArray(m.donation_campaigns) ? m.donation_campaigns : [];
              const items = campaigns.length > 0
                ? campaigns
                : goal > 0
                  ? [{
                      title: lang === "bn" ? "মসজিদ উন্নয়ন তহবিল" : "Mosque Works Fund",
                      raised,
                      goal,
                    }]
                  : [];
              if (items.length === 0) return null;
              return (
                <div className="mt-5 space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4">
                  <div className="flex items-center justify-between text-sm font-semibold text-zinc-800">
                    <span>{lang === "bn" ? "অনুদান অগ্রগতি" : "Donation Progress"}</span>
                    <Wallet className="h-4 w-4 text-[#1b4332]" />
                  </div>
                  {items.map((c: Record<string, unknown>, idx: number) => {
                    const r = Number(c.raised ?? 0);
                    const g = Math.max(Number(c.goal ?? 1), 1);
                    const pct = Math.min(100, Math.round((r / g) * 100));
                    return (
                      <div key={String(c.id ?? idx)} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-zinc-700">
                          <span className="font-medium">{String(c.title ?? (lang === "bn" ? "তহবিল" : "Fund"))}</span>
                          <span>
                            ৳{r.toLocaleString()} / ৳{Number(c.goal ?? 0).toLocaleString()} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200">
                          <div
                            className="h-full rounded-full bg-emerald-600 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
            {/* Native Share Button */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-share-mosque="true"
                onClick={async () => {
                  const shareData = {
                    title: String((mosque as Record<string, unknown>).name || "Mosque"),
                    text: lang === "bn" ? "মসজিদের জামাতের সময়সূচি দেখুন" : "Check live Jamaat timings for this mosque",
                    url: window.location.href,
                  };
                  try {
                    if (navigator.share) {
                      await navigator.share(shareData);
                    } else if (navigator.clipboard) {
                      await navigator.clipboard.writeText(window.location.href);
                    }
                  } catch {
                    // User cancelled share sheet
                  }
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-700/20 bg-[#e9f2ee] px-3.5 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-100"
              >
                <Share2 className="h-4 w-4 text-[#1b4332]" />
                {lang === "bn" ? "শেয়ার করুন" : "Share Mosque"}
              </button>
            </div>
            {mosque.updated_at && (
            <p className="text-xs text-zinc-400 mt-3">
              {lang === 'bn' ? 'সর্বশেষ আপডেট:' : 'Last updated:'}{' '}
              {new Date(mosque.updated_at).toLocaleString()}
            </p>
          )}
        </section>

        <section className="bg-white/95 backdrop-blur rounded-2xl border border-zinc-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-[#1b4332]" />
            {lang === 'bn' ? 'ইমাম, মুয়াজ্জিন ও স্টাফ' : 'Imam, Muazzin & Staff'}
          </h2>
          {staff.length === 0 ? (
            <p className="text-sm text-zinc-500">
              {lang === 'bn' ? 'এখনো কোনো স্টাফ যুক্ত করা হয়নি।' : 'No staff profiles added yet.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {staff.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center gap-3 p-3 rounded-xl border border-zinc-100 bg-zinc-50"
                >
                  {s.photo_url ? (
                    <img
                      src={s.photo_url}
                      alt={s.name}
                      className="w-12 h-12 rounded-full object-cover border border-[#c7dfd3]"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                      {s.initials || s.name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {s.name}{' '}
                      {s.initials ? (
                        <span className="text-zinc-500 font-normal">({s.initials})</span>
                      ) : null}
                    </p>
                    <p className="text-xs font-medium text-[#1b4332]">{s.role}</p>
                    {s.degrees && <p className="text-xs text-zinc-500 truncate">{s.degrees}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white/95 backdrop-blur rounded-2xl border border-zinc-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2 mb-4">
            <Wrench className="w-5 h-5 text-[#1b4332]" />
            {lang === 'bn' ? 'চলমান ও প্রয়োজনীয় কাজ' : 'Needed Works & Renovations'}
          </h2>
          {works.length === 0 ? (
            <p className="text-sm text-zinc-500">
              {lang === 'bn'
                ? 'বর্তমানে কোনো সংস্কার বা নির্মাণ কাজ তালিকাভুক্ত নেই।'
                : 'No active renovation or construction works listed right now.'}
            </p>
          ) : (
            <div className="space-y-3">
              {works.map((w) => {
                const budget = Number(w.budget_bdt || 0);
                return (
                  <div key={w.id} className="p-4 rounded-xl border border-zinc-100 bg-zinc-50">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-zinc-900">{w.title}</h3>
                      <span className="shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {w.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#1b4332] font-medium mt-1">
                      {w.work_type}
                      {budget > 0
                        ? ` • ${lang === 'bn' ? 'লক্ষ্য:' : 'Budget:'} ৳${budget.toLocaleString()}`
                        : ''}
                    </p>
                    {w.description && <p className="text-sm text-zinc-600 mt-2">{w.description}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white/95 backdrop-blur rounded-2xl border border-zinc-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2 mb-4">
            <Wallet className="w-5 h-5 text-[#1b4332]" />
            {lang === 'bn' ? 'সরাসরি দান করার মাধ্যম' : 'Direct Donation Channels'}
          </h2>
          {!hasDonations ? (
            <p className="text-sm text-zinc-500">
              {lang === 'bn'
                ? 'এখনো কোনো ডোনেশন অ্যাকাউন্ট যুক্ত করা হয়নি।'
                : 'No donation accounts added yet.'}
            </p>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mosque.bkash_number && (
                  <div className="flex items-center justify-between p-3 rounded-xl border border-pink-100 bg-pink-50/60">
                    <div>
                      <p className="text-xs font-semibold text-pink-700">
                        বিকাশ ({mosque.bkash_type === 'Agent' ? 'এজেন্ট' : mosque.bkash_type === 'Merchant' ? 'মার্চেন্ট' : 'পার্সোনাল'})
                      </p>
                      <p className="text-sm font-mono font-semibold text-zinc-900">
                        {mosque.bkash_number}
                      </p>
                    </div>
                    <button
                      onClick={() => copyValue('bkash', mosque.bkash_number)}
                      className="p-2 rounded-lg text-pink-700 hover:bg-pink-100"
                      title="Copy number"
                    >
                      {copiedKey === 'bkash' ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}

                {mosque.nagad_number && (
                  <div className="flex items-center justify-between p-3 rounded-xl border border-orange-100 bg-orange-50/60">
                    <div>
                      <p className="text-xs font-semibold text-orange-700">
                        নগদ ({mosque.nagad_type === 'Agent' ? 'এজেন্ট' : mosque.nagad_type === 'Merchant' ? 'মার্চেন্ট' : 'পার্সোনাল'})
                      </p>
                      <p className="text-sm font-mono font-semibold text-zinc-900">
                        {mosque.nagad_number}
                      </p>
                    </div>
                    <button
                      onClick={() => copyValue('nagad', mosque.nagad_number)}
                      className="p-2 rounded-lg text-orange-700 hover:bg-orange-100"
                      title="Copy number"
                    >
                      {copiedKey === 'nagad' ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}

                {mosque.rocket_number && (
                  <div className="flex items-center justify-between p-3 rounded-xl border border-purple-100 bg-purple-50/60">
                    <div>
                      <p className="text-xs font-semibold text-purple-700">রকেট</p>
                      <p className="text-sm font-mono font-semibold text-zinc-900">
                        {mosque.rocket_number}
                      </p>
                    </div>
                    <button
                      onClick={() => copyValue('rocket', mosque.rocket_number)}
                      className="p-2 rounded-lg text-purple-700 hover:bg-purple-100"
                      title="Copy number"
                    >
                      {copiedKey === 'rocket' ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}

                {mosque.upay_number && (
                  <div className="flex items-center justify-between p-3 rounded-xl border border-blue-100 bg-blue-50/60">
                    <div>
                      <p className="text-xs font-semibold text-blue-700">উপায়</p>
                      <p className="text-sm font-mono font-semibold text-zinc-900">
                        {mosque.upay_number}
                      </p>
                    </div>
                    <button
                      onClick={() => copyValue('upay', mosque.upay_number)}
                      className="p-2 rounded-lg text-blue-700 hover:bg-blue-100"
                      title="Copy number"
                    >
                      {copiedKey === 'upay' ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {(mosque.bank_name || mosque.bank_account_number) && (
                <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50 space-y-1">
                  <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5 mb-2">
                    <Building2 className="w-4 h-4" />
                    {lang === 'bn' ? 'ব্যাংক ট্রান্সফার' : 'Bank Transfer'}
                  </p>
                  {mosque.bank_name && (
                    <p className="text-sm text-zinc-800">
                      <span className="font-medium">{lang === 'bn' ? 'ব্যাংক:' : 'Bank:'}</span> {mosque.bank_name}
                    </p>
                  )}
                  {mosque.bank_account_name && (
                    <p className="text-sm text-zinc-800">
                      <span className="font-medium">{lang === 'bn' ? 'অ্যাকাউন্টের নাম:' : 'Account Name:'}</span> {mosque.bank_account_name}
                    </p>
                  )}
                  {mosque.bank_account_number && (
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-zinc-800">
                        <span className="font-medium">{lang === 'bn' ? 'অ্যাকাউন্ট নম্বর:' : 'Account No:'}</span>{' '}
                        <span className="font-mono font-semibold">
                          {mosque.bank_account_number}
                        </span>
                      </p>
                      <button
                        onClick={() => copyValue('bank', mosque.bank_account_number)}
                        className="text-[#1b4332] hover:text-emerald-900"
                        title="Copy account number"
                      >
                        {copiedKey === 'bank' ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  )}
                  {mosque.bank_branch && (
                    <p className="text-sm text-zinc-800">
                      <span className="font-medium">{lang === 'bn' ? 'শাখা:' : 'Branch:'}</span> {mosque.bank_branch}
                    </p>
                  )}
                  {mosque.bank_routing_number && (
                    <p className="text-sm text-zinc-800">
                      <span className="font-medium">{lang === 'bn' ? 'রাউটিং নম্বর:' : 'Routing No:'}</span>{' '}
                      <span className="font-mono">{mosque.bank_routing_number}</span>
                    </p>
                  )}
                </div>
              )}

              {mosque.donation_note && (
                <p className="text-xs text-zinc-600 bg-[#e9f2ee] border border-emerald-100 rounded-lg p-3">
                  <span className="font-semibold text-emerald-800">{lang === 'bn' ? 'নোট:' : 'Note:'}</span>{' '}
                  {mosque.donation_note}
                </p>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default function PublicMosquePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 text-zinc-600">
          Loading mosque details...
        </div>
      }
    >
      <MosqueProfileContent />
    </Suspense>
  );
}
