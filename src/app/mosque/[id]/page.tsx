'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, ArrowUpDown, Accessibility, BadgeCheck, Building2, Car, Check, Copy, Droplets,
  HandHeart, Megaphone, MapPin, Navigation, Share2, Users, Wind,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import LanguageToggle from '@/components/LanguageToggle';
import RecordDonation from '@/components/RecordDonation';
import ReportTime from '@/components/ReportTime';
import MosqueLedBoard from '@/components/MosqueLedBoard';
import { localizeMosqueName } from '@/lib/bnMosque';
import { useLang, type Lang } from '@/lib/useLang';
import { PRAYERS, WALLETS, directionsUrl, formatDay, formatJamaat, hasTimes, nextJamaat, num, onlyConfirmedTimes, roleName, taka } from '@/lib/mosqueInfo';

const COPY = {
  en: {
    loading: 'Loading mosque...', notFound: 'Mosque not found.', back: 'All mosques',
    loadError: 'Could not load this mosque. Check your internet and refresh the page.',
    verified: 'Managed by the mosque committee', pending: 'Not managed by the committee yet',
    claim: 'Are you on the committee? Manage this page', directions: 'Directions', share: 'Share', copied: 'Link copied',
    donate: 'Donate', next: 'Next jamaat', times: 'Jamaat times', noTimes: 'Jamaat times not updated yet', hope: "We hope this mosque will join Jamat Finder soon, in sha Allah. Once it does, you'll see its jamaat times here.",
    join: "Are you on this mosque's committee? Sign up and add your times.",
    updated: 'Times confirmed on', board: 'Show mosque display board', facilities: 'Facilities', capacity: 'Space for about',
    people: 'people', giveTitle: 'Support this mosque',
    giveIntro: 'Your donation goes straight to the mosque. JamatFinder does not handle the money.',
    unverifiedGive: 'The committee has not verified this page yet. Please confirm the number with the mosque before sending money.',
    noGive: 'This mosque has not added its donation details yet.', copy: 'Copy', copiedNo: 'Copied',
    step1: 'Copy the number.', step2: 'Open your bKash, Nagad, Rocket or Upay app and send your donation.',
    step3: 'Check the name in the app before you confirm.', bank: 'Bank transfer', accName: 'Account name',
    accNo: 'Account number', branch: 'Branch', routing: 'Routing number', projects: 'What your donation supports',
    raised: 'raised', left: 'still needed', anyAmount: 'Even ৳10 counts. Your donation goes straight to the mosque\'s work.', goal: 'Goal', done: 'Completed', active: 'In progress', staff: 'Imam and staff',
    holder: 'Name', giveChanged: 'Donation details last changed on', used: 'How the money was used', spent: 'spent', photos: 'Photos', about: 'About this mosque', repair: 'Repair', build: 'Construction',
  },
  bn: {
    loading: 'মসজিদের তথ্য আসছে...', notFound: 'মসজিদ পাওয়া যায়নি।', back: 'সব মসজিদ',
    loadError: 'মসজিদের তথ্য আনা যায়নি। ইন্টারনেট দেখে পাতাটি আবার খুলুন।',
    verified: 'মসজিদ কমিটি পরিচালিত পাতা', pending: 'কমিটি এখনো পাতাটির দায়িত্ব নেয়নি',
    claim: 'আপনি কি কমিটির সদস্য? পাতাটি পরিচালনা করুন', directions: 'পথ দেখুন', share: 'শেয়ার', copied: 'লিংক কপি হয়েছে',
    donate: 'দান করুন', next: 'পরবর্তী জামাত', times: 'জামাতের সময়', noTimes: 'জামাতের সময় এখনো হালনাগাদ করা হয়নি', hope: 'ইনশাআল্লাহ, এই মসজিদ শীঘ্রই জামাত ফাইন্ডারে যুক্ত হবে বলে আমরা আশা করি। যুক্ত হলে জামাতের সময় এখানেই দেখতে পাবেন।',
    join: 'আপনি কি এই মসজিদের কমিটির সদস্য? সাইন আপ করে সময় যোগ করুন।',
    updated: 'সময় নিশ্চিত করা হয়েছে:', board: 'মসজিদের ডিসপ্লে বোর্ড দেখুন', facilities: 'সুযোগ-সুবিধা', capacity: 'ধারণক্ষমতা প্রায়',
    people: 'জন', giveTitle: 'মসজিদে দান করুন',
    giveIntro: 'আপনার দান সরাসরি মসজিদে যায়। জামাত ফাইন্ডার কোনো টাকা গ্রহণ করে না।',
    unverifiedGive: 'কমিটি এখনো এই পাতা যাচাই করেনি। টাকা পাঠানোর আগে মসজিদের সঙ্গে নম্বরটি মিলিয়ে নিন।',
    noGive: 'এই মসজিদ এখনো দানের তথ্য যোগ করেনি।', copy: 'কপি', copiedNo: 'কপি হয়েছে',
    step1: 'নম্বরটি কপি করুন।', step2: 'আপনার বিকাশ, নগদ, রকেট বা উপায় অ্যাপ খুলে দান পাঠান।',
    step3: 'নিশ্চিত করার আগে অ্যাপে নামটি মিলিয়ে নিন।', bank: 'ব্যাংক ট্রান্সফার', accName: 'হিসাবের নাম',
    accNo: 'হিসাব নম্বর', branch: 'শাখা', routing: 'রাউটিং নম্বর', projects: 'আপনার দান যে কাজে লাগবে',
    raised: 'সংগৃহীত', left: 'আরও প্রয়োজন', anyAmount: '১০ টাকাও মূল্যবান। আপনার দান সরাসরি মসজিদের কাজে যায়।', goal: 'লক্ষ্য', done: 'সম্পন্ন', active: 'চলমান', staff: 'ইমাম ও কর্মীবৃন্দ',
    holder: 'নাম', giveChanged: 'দানের তথ্য সর্বশেষ পরিবর্তন:', used: 'টাকা যেভাবে খরচ হয়েছে', spent: 'খরচ', photos: 'ছবি', about: 'মসজিদ পরিচিতি', repair: 'মেরামত', build: 'নির্মাণ',
  },
};

const ACCOUNT_BN: Record<string, string> = { Personal: 'পার্সোনাল', Merchant: 'মার্চেন্ট', Agent: 'এজেন্ট' };

function Card({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 rounded-2xl border border-[#e8e2d9] bg-white p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-bold text-[#1b4332]">{title}</h2>
      {children}
    </section>
  );
}

function CopyButton({ value, lang }: { value: string; lang: Lang }) {
  const [copied, setCopied] = useState(false);
  const t = COPY[lang];
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // The number stays on screen, so it can still be copied by hand.
        }
      }}
      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-[#1b4332] shadow-sm ring-1 ring-black/10"
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied ? t.copiedNo : t.copy}
    </button>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#faf6ef] px-4 text-center text-[#4b5563]">
      {children}
    </div>
  );
}

function MosqueProfile() {
  const id = useParams()?.id as string;
  const lang = useLang();
  const t = COPY[lang];
  const [mosque, setMosque] = useState<any>(null);
  const [staff, setStaff] = useState<any[]>([]);
  const [works, setWorks] = useState<any[]>([]);
  const [updates, setUpdates] = useState<{ id: string; work_id: string; body: string; spent_amount: number | null; created_at: string }[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [shared, setShared] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    Promise.all([
      supabase.from('mosques').select('*').eq('id', id).maybeSingle(),
      supabase.from('mosque_staff').select('*').eq('mosque_id', id).order('sort_order').order('created_at'),
      supabase.from('mosque_works').select('*').eq('mosque_id', id).order('created_at', { ascending: false }),
    ]).then(([m, s, w]) => {
      if (!active) return;
      // 22P02: the address does not contain a valid mosque id
      if (m.error && m.error.code !== '22P02') return setState('error');
      setMosque(m.data && onlyConfirmedTimes(m.data));
      setStaff(s.data ?? []);
      setWorks(w.data ?? []);
      setState(m.data ? 'ready' : 'missing');
      if (m.data && 'bkash_name' in m.data)
        supabase.from('mosque_work_updates').select('id, work_id, body, spent_amount, created_at').eq('mosque_id', id).order('created_at', { ascending: false })
          .then(({ data }) => active && setUpdates(data ?? []));
    });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    // The page is filled in after it opens, so the browser cannot jump to the donation part by itself.
    if (state === 'ready' && window.location.hash === '#donate') document.getElementById('donate')?.scrollIntoView();
  }, [state]);

  if (state === 'loading') return <Center>{t.loading}</Center>;
  if (state !== 'ready')
    return (
      <Center>
        <p>{state === 'error' ? t.loadError : t.notFound}</p>
        <Link href="/" className="font-semibold text-[#1b4332] underline">{t.back}</Link>
      </Center>
    );

  const name = localizeMosqueName(mosque.name, undefined, lang);
  const address = localizeMosqueName(mosque.address || mosque.area, undefined, lang);
  const known = hasTimes(mosque);
  const next = now ? nextJamaat(mosque, now) : null;
  const cover = mosque.cover_image_url || mosque.watermark_url;
  const wallets = WALLETS.filter((w) => mosque[`${w.key}_number`]);
  const hasBank = Boolean(mosque.bank_account_number);
  const canGive = wallets.length > 0 || hasBank;
  const photos: string[] = [...(mosque.gallery_urls ?? []), ...(mosque.design_urls ?? [])];
  const facilities = [
    { on: mosque.has_ac, en: 'AC', bn: 'এসি', Icon: Wind },
    { on: mosque.has_wudu, en: 'Wudu area', bn: 'অজুখানা', Icon: Droplets },
    { on: mosque.has_washroom, en: 'Washroom', bn: 'ওয়াশরুম', Icon: Droplets },
    { on: mosque.has_women_space || mosque.women_prayer_space, en: "Women's space", bn: 'মহিলাদের নামাজের জায়গা', Icon: Users },
    { on: mosque.has_elevator || mosque.has_lift, en: 'Lift', bn: 'লিফট', Icon: ArrowUpDown },
    { on: mosque.wheelchair_accessible, en: 'Wheelchair access', bn: 'হুইলচেয়ার সুবিধা', Icon: Accessibility },
    { on: mosque.has_parking, en: 'Parking', bn: 'পার্কিং', Icon: Car },
  ].filter((f) => f.on);

  let countdown = '';
  if (next) {
    const h = Math.floor(next.inMinutes / 60);
    const m = next.inMinutes % 60;
    countdown =
      lang === 'bn'
        ? `${h ? `${num(h, lang)} ঘণ্টা ` : ''}${num(m, lang)} মিনিট বাকি`
        : `in ${h ? `${h} hr ` : ''}${m} min`;
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: name, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {}
  }

  const action =
    'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition';

  return (
    <div className="min-h-screen bg-[#faf6ef] text-[#1f2937]">
      <header className="medina-pattern relative text-white">
        {cover && (
          <>
            <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10291f] via-[#10291f]/75 to-[#10291f]/45" />
          </>
        )}
        <div className={`relative mx-auto max-w-3xl px-4 pb-6 pt-4 ${cover ? 'sm:pt-6' : ''}`}>
          <div className="flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-1.5 py-2 text-sm">
              <ArrowLeft className="h-4 w-4" /> {t.back}
            </Link>
            <LanguageToggle />
          </div>
          <div className={cover ? 'pt-28' : 'pt-6'}>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{name}</h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-emerald-50">
              <MapPin className="h-4 w-4 shrink-0" /> {address}
            </p>
            {mosque.admin_user_id ? (
              <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-emerald-100">
                <BadgeCheck className="h-4 w-4 shrink-0" /> {t.verified}
              </p>
            ) : (
              <p className="mt-2 text-sm text-amber-100">
                {t.pending}.{' '}
                <Link href={`/admin?mosqueId=${encodeURIComponent(mosque.id)}`} className="font-semibold underline underline-offset-2">
                  {t.claim}
                </Link>
              </p>
            )}
          </div>
          <div className="mt-5 flex gap-2">
            <a href={directionsUrl(mosque)} target="_blank" rel="noopener noreferrer" className={`${action} bg-white text-[#1b4332] hover:bg-[#f5efe6]`}>
              <Navigation className="h-4 w-4" /> {t.directions}
            </a>
            {canGive && (
              <a href="#donate" className={`${action} bg-amber-500 text-slate-950 hover:bg-amber-400`}>
                <HandHeart className="h-4 w-4" /> {t.donate}
              </a>
            )}
            <button type="button" onClick={share} className={`${action} bg-white/15 text-white hover:bg-white/25`}>
              {shared ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />} {shared ? t.copied : t.share}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5">
        {mosque.announcement_active && (mosque.announcement_title || mosque.announcement_body) && (
          <section className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              {mosque.announcement_title && <h2 className="font-bold text-amber-950">{mosque.announcement_title}</h2>}
              {mosque.announcement_body && (
                <p className="mt-0.5 whitespace-pre-line text-sm text-amber-950/80">{mosque.announcement_body}</p>
              )}
            </div>
          </section>
        )}

        <Card title={t.times}>
          {!known ? (
            <div className="rounded-xl bg-[#faf8f5] p-4">
              <p className="font-semibold">{t.noTimes}</p>
              {/* A mosque with a manager has already joined, so only the title is true for it. */}
              {!mosque.admin_user_id && (
                <>
                  <p className="mt-1 text-sm text-[#4b5563]">{t.hope}</p>
                  <Link href={`/admin?mosqueId=${encodeURIComponent(mosque.id)}`} className="mt-3 inline-block text-sm font-semibold text-emerald-800 underline underline-offset-2">
                    {t.join}
                  </Link>
                </>
              )}
            </div>
          ) : (
            <>
              {next && (
                <div className="mb-4 flex flex-wrap items-end justify-between gap-2 rounded-xl bg-[#1b4332] px-4 py-3.5 text-white">
                  <div>
                    <p className="text-sm text-emerald-100">{t.next}</p>
                    <p className="text-2xl font-bold">
                      {next.prayer[lang]} {formatJamaat(mosque[next.prayer.key], next.prayer.key, lang)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-amber-300">{countdown}</p>
                </div>
              )}
              <dl className="divide-y divide-[#ece6dc]">
                {PRAYERS.map((p) => (
                  <div key={p.key} className={`flex items-center justify-between py-3 ${next?.prayer.key === p.key ? 'font-bold text-[#1b4332]' : ''}`}>
                    <dt>{p[lang]}</dt>
                    <dd className="text-lg font-semibold tabular-nums">{formatJamaat(mosque[p.key], p.key, lang) ?? '—'}</dd>
                  </div>
                ))}
              </dl>
              {mosque.times_confirmed_at && (
                <p className="mt-3 text-xs text-[#6b7280]">
                  {t.updated}{' '}
                  {formatDay(mosque.times_confirmed_at, lang)}
                </p>
              )}
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-semibold text-emerald-800">{t.board}</summary>
                <div className="mt-4">
                  <MosqueLedBoard
                    name={name}
                    address={address}
                    lang={lang}
                    timings={Object.fromEntries(
                      PRAYERS.map((p) => [p.key.replace('_jamat', ''), formatJamaat(mosque[p.key], p.key, lang) ?? '--:--'])
                    ) as any}
                  />
                </div>
              </details>
            </>
          )}
          {known && <ReportTime mosqueId={mosque.id} lang={lang} />}
        </Card>

        <Card title={t.giveTitle} id="donate">
          {works.length > 0 && (
            <div className="mb-6 border-b border-[#ece6dc] pb-6">
              <h3 className="font-bold text-[#1b4332]">{t.projects}</h3>
              <div className="mt-3 space-y-4">
                {works.map((w) => {
                  const goal = Number(w.target_amount || w.budget_bdt || 0);
                  const raised = Number(w.raised_amount || 0);
                  const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
                  const type = w.work_type === 'repair' ? t.repair : w.work_type ? t.build : '';
                  return (
                    <article key={w.id} className="rounded-xl bg-[#faf8f5] p-4">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-semibold">{w.title}</h4>
                        <span className="shrink-0 text-xs font-semibold text-emerald-800">
                          {w.status === 'completed' ? t.done : t.active}
                        </span>
                      </div>
                      {type && <p className="mt-0.5 text-xs text-[#6b7280]">{type}</p>}
                      {w.description && <p className="mt-2 whitespace-pre-line text-sm text-[#4b5563]">{w.description}</p>}
                      {goal > 0 && (
                        <>
                          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#e8e2d9]">
                            <div className="h-full rounded-full bg-emerald-700" style={{ width: `${pct}%` }} />
                          </div>
                          <p className="mt-2 flex justify-between text-sm">
                            <span className="font-semibold">{taka(raised, lang)} {t.raised} ({num(pct, lang)}%)</span>
                            <span className="text-[#6b7280]">{t.goal} {taka(goal, lang)}</span>
                          </p>
                          {w.status !== 'completed' && raised < goal && (
                            <p className="mt-1 text-sm font-semibold text-amber-800">{taka(goal - raised, lang)} {t.left}</p>
                          )}
                        </>
                      )}
                      {updates.some((u) => u.work_id === w.id) && (
                        <div className="mt-3 border-t border-[#e8e2d9] pt-3 text-sm">
                          <p className="font-semibold">{t.used}</p>
                          <ul className="mt-1 space-y-2">
                            {updates.filter((u) => u.work_id === w.id).map((u) => (
                              <li key={u.id}>
                                <p className="whitespace-pre-line">{u.body}</p>
                                <p className="text-xs text-[#6b7280]">
                                  {formatDay(u.created_at, lang)}{u.spent_amount !== null && ` · ${taka(u.spent_amount, lang)} ${t.spent}`}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {w.bank_details && <p className="mt-2 whitespace-pre-line text-sm">{w.bank_details}</p>}
                    </article>
                  );
                })}
              </div>
            </div>
          )}
          {!canGive ? (
            <p className="text-sm text-[#6b7280]">{t.noGive}</p>
          ) : (
            <>
              <p className="text-lg font-bold text-[#1b4332]">{t.anyAmount}</p>
              <p className="mt-1 text-sm text-[#4b5563]">{t.giveIntro}</p>
              {!mosque.admin_user_id && (
                <p role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-950">
                  {t.unverifiedGive}
                </p>
              )}
              {mosque.donation_note && (
                <p className="mt-3 whitespace-pre-line rounded-xl bg-[#e9f2ee] p-3 text-sm text-[#1b4332]">{mosque.donation_note}</p>
              )}
              {wallets.length > 0 && (
                <>
                  <ol style={{ listStyleType: lang === 'bn' ? 'bengali' : 'decimal' }} className="mt-4 list-inside space-y-1 text-sm text-[#4b5563]">
                    <li>{t.step1}</li>
                    <li>{t.step2}</li>
                    <li>{t.step3}</li>
                  </ol>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {wallets.map((w) => {
                      const type = mosque[`${w.key}_type`] as string | undefined;
                      return (
                        <div key={w.key} className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${w.tone}`}>
                          <div className="min-w-0">
                            <p className="text-sm font-bold">
                              {w[lang]}
                              {type && <span className="font-medium"> · {lang === 'bn' ? ACCOUNT_BN[type] ?? type : type}</span>}
                            </p>
                            <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1f2937]">{num(mosque[`${w.key}_number`], lang)}</p>
                            {mosque[`${w.key}_name`] && <p className="text-sm text-[#374151]">{t.holder}: <strong>{mosque[`${w.key}_name`]}</strong></p>}
                          </div>
                          <CopyButton value={mosque[`${w.key}_number`]} lang={lang} />
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
              {hasBank && (
                <div className="mt-3 rounded-xl border border-[#e8e2d9] bg-[#faf8f5] p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-[#1b4332]">
                    <Building2 className="h-4 w-4" /> {t.bank}
                    {mosque.bank_name && ` · ${mosque.bank_name}`}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#6b7280]">{t.accNo}</p>
                      <p className="break-all text-lg font-bold tabular-nums">{num(mosque.bank_account_number, lang)}</p>
                    </div>
                    <CopyButton value={mosque.bank_account_number} lang={lang} />
                  </div>
                  <dl className="mt-3 space-y-1 text-sm">
                    {[
                      [t.accName, mosque.bank_account_name],
                      [t.branch, mosque.bank_branch],
                      [t.routing, mosque.bank_routing_number && num(mosque.bank_routing_number, lang)],
                    ].map(([label, value]) =>
                      value ? (
                        <div key={label} className="flex gap-2">
                          <dt className="text-[#6b7280]">{label}:</dt>
                          <dd className="font-medium">{value}</dd>
                        </div>
                      ) : null
                    )}
                  </dl>
                </div>
              )}
            </>
          )}

          {canGive && (
            <RecordDonation
              mosqueId={mosque.id}
              lang={lang}
              methods={[...wallets.map((w) => w.key as string), ...(hasBank ? ['bank'] : [])]}
              projects={works.filter((w) => w.status !== 'completed')}
            />
          )}

          {canGive && mosque.donation_updated_at && (
            <p className="mt-3 text-xs text-[#6b7280]">{t.giveChanged} {formatDay(mosque.donation_updated_at, lang)}</p>
          )}
        </Card>

        {staff.length > 0 && (
          <Card title={t.staff}>
            <ul className="grid gap-3 sm:grid-cols-2">
              {staff.map((s) => (
                <li key={s.id} className="flex items-center gap-3 rounded-xl bg-[#faf8f5] p-3">
                  {s.photo_url ? (
                    <img src={s.photo_url} alt={s.name} className="h-14 w-14 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#e9f2ee] text-xl font-bold text-[#1b4332]">
                      {[...(s.name ?? '')][0]}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold">{s.name}{s.initials ? `, ${s.initials}` : ''}</p>
                    <p className="text-sm text-emerald-800">{roleName(s.role, lang)}</p>
                    {(s.degrees || s.bio) && <p className="text-sm text-[#6b7280]">{s.degrees || s.bio}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {photos.length > 0 && (
          <Card title={t.photos}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {photos.map((url) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                  <img src={url} alt={name} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
                </a>
              ))}
            </div>
          </Card>
        )}

        {(facilities.length > 0 || mosque.description || mosque.capacity) && (
          <Card title={mosque.description ? t.about : t.facilities}>
            {mosque.description && <p className="mb-4 whitespace-pre-line leading-relaxed text-[#374151]">{mosque.description}</p>}
            {mosque.capacity > 0 && (
              <p className="mb-4 text-sm">
                {t.capacity} <strong>{num(mosque.capacity, lang)}</strong> {t.people}
              </p>
            )}
            <ul className="flex flex-wrap gap-2">
              {facilities.map(({ en, bn, Icon }) => (
                <li key={en} className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e0d8] bg-[#faf8f5] px-3 py-1.5 text-sm">
                  <Icon className="h-4 w-4 text-[#2d6a4f]" /> {lang === 'bn' ? bn : en}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </main>
    </div>
  );
}

export default function PublicMosquePage() {
  return (
    <Suspense fallback={<Center>...</Center>}>
      <MosqueProfile />
    </Suspense>
  );
}
