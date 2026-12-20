'use client';

import { AdminEnglishGuard } from "@/components/AdminEnglishGuard";
const ADMIN_COPY = {
  bn: {
  noClaims: 'No claim requests found.',
  },
} as const;

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Lock, LogOut, Save, CheckCircle2, ArrowLeft, Clock, UserPlus } from 'lucide-react';
import Link from 'next/link';
import LanguageToggle from '@/components/LanguageToggle';
import AdminExtras from '@/components/AdminExtras';
import { localizeMosqueName } from "@/lib/bnMosque";

interface Mosque {
  watermark_url?: string;
  id: string;
  name: string;
  name_bn?: string | null;
  address: string;
  fajr_jamat: string;
  dhuhr_jamat: string;
  asr_jamat: string;
  maghrib_jamat: string;
  isha_jamat: string;
  jummah_jamat: string;
  has_ac: boolean;
  has_wudu?: boolean;
  has_parking?: boolean;
  women_prayer_space?: boolean;
  wheelchair_accessible?: boolean;
  has_lift?: boolean;
  has_women_space: boolean;
  has_elevator: boolean;
  has_washroom: boolean;
}

interface MosqueOption {
  id: string;
  name: string;
  address: string;
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnDigitsKeepMeridiem(value: string): string {
  return value.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d);
}


function toBnMosqueLabel(name: string, address?: string | null): string {
  const phraseDict: Array<[RegExp, string]> = [
    [/\bAn\s+Nur\b/gi, "আন নূর"],
    [/\bBaytul\s+Momen\b/gi, "বায়তুল মোমেন"],
    [/\bBaytul\b/gi, "বায়তুল"],
    [/\bSat\s+Gambuj\b/gi, "সাত গম্বুজ"],
    [/\bSobhanbagh\b/gi, "সোবহানবাগ"],
    [/\bShahbagh\b/gi, "শাহবাগ"],
    [/\bMadrasha-Mosque\b/gi, "মাদ্রাসা-মসজিদ"],
    [/\bSection\s+(\d+)\b/gi, "সেকশন $1"],
    [/\bShahi\b/gi, "শাহী"],
    [/\bOld\s+ঢাকা\b/gi, "পুরান ঢাকা"],
    [/\bOld\s+Dhaka\b/gi, "পুরান ঢাকা"],
    [/\bDhaka\s+University\b/gi, "ঢাকা বিশ্ববিদ্যালয়"],
    [/\bHigh\s+Court\s+Road\b/gi, "হাইকোর্ট রোড"],
    [/\bHigh\s+Court\s+Mazar\s+Mosque\b/gi, "হাইকোর্ট মাজার মসজিদ"],
    [/\bJamuna\s+Future\s+Park\b/gi, "যমুনা ফিউচার পার্ক"],
    [/\bLake\s+Circus\b/gi, "লেক সার্কাস"],
    [/\bStaff\s+Quarter\b/gi, "স্টাফ কোয়ার্টার"],
    [/\bModel\s+High\s+School\b/gi, "মডেল হাই স্কুল"],
    [/\bSchool\s+Road\b/gi, "স্কুল রোড"],
    [/\bPuratun\s+Paka\b/gi, "পুরাতন পাকা"],
    [/\bTown\s+Hall\b/gi, "টাউন হল"],
    [/\bCircuit\s+House\b/gi, "সার্কিট হাউস"],
    [/\bTabligh\s+Markaz\b/gi, "তাবলীগ মারকাজ"],
    [/\bAzad\s+মসজিদ\b/gi, "আজাদ মসজিদ"],
    [/\bTara\s+মসজিদ\b/gi, "তারা মসজিদ"],
    [/\bJame\s+Mosque\b/gi, "জামে মসজিদ"],
    [/\bJame\s+Mosjid\b/gi, "জামে মসজিদ"],
    [/\bJame\s+Masjid\b/gi, "জামে মসজিদ"],
    [/\bShahi\s+Mosque\b/gi, "শাহী মসজিদ"],
    [/\bShrine\s+Mosque\b/gi, "মাজার মসজিদ"],
    [/\bMadrasa-Mosque\b/gi, "মাদ্রাসা মসজিদ"],
    [/\bMadrasha\b/gi, "মাদ্রাসা"],
    [/\bMadrasa\b/gi, "মাদ্রাসা"],
    [/\bMosque\b/gi, "মসজিদ"],
    [/\bMosjid\b/gi, "মসজিদ"],
    [/\bMasjid\b/gi, "মসজিদ"],
    [/\bRoad\s+(\d+[A-Za-z0-9/\-]*)\b/gi, "রোড $1"],
    [/\bSector\s+(\d+)\b/gi, "সেক্টর $1"],
    [/\bBlock\s+([A-Za-z0-9]+)\b/gi, "ব্লক $1"],
    [/\bR\/A\b/gi, "আবাসিক এলাকা"],
    [/\bDOHS\b/gi, "ডিওএইচএস"],
    [/\bBaitul\s+Aman\b/gi, "বাইতুল আমান"],
    [/\bBaitul\s+Mojid\b/gi, "বাইতুল মজিদ"],
    [/\bBaitul\s+Rahmat\b/gi, "বাইতুল রহমত"],
    [/\bBaitul\s+Momen\b/gi, "বাইতুল মোমেন"],
    [/\bBaitush\s+Sharf\b/gi, "বায়তুশ শরফ"],
    [/\bBaridhara\b/gi, "বারিধারা"],
    [/\bBashundhara\b/gi, "বসুন্ধরা"],
    [/\bBijoynagar\b/gi, "বিজয়নগর"],
    [/\bBinot\s+Bibi\b/gi, "বিনত বিবি"],
    [/\bBosila\b/gi, "বসিলা"],
    [/\bChawk\s+Bazar\b/gi, "চকবাজার"],
    [/\bChawkbazar\b/gi, "চকবাজার"],
    [/\bDhalpur\s+Jakerin\b/gi, "ধলপুর জাকেরিন"],
    [/\bDhalpur\s+Narikel\s+Bagan\b/gi, "ধলপুর নারিকেল বাগান"],
    [/\bNarikel\s+Bagan\s+Boro\b/gi, "নারিকেল বাগান বড়"],
    [/\bEidgah\b/gi, "ঈদগাহ"],
    [/\bDilkusha\b/gi, "দিলকুশা"],
    [/\bEast\b/gi, "পূর্ব"],
    [/\bElephant\s+Road\b/gi, "এলিফ্যান্ট রোড"],
    [/\bGausul\s+Azam\b/gi, "গাউসুল আজম"],
    [/\bGeneva\s+Camp\b/gi, "জেনেভা ক্যাম্প"],
    [/\bGreen\s+Road\b/gi, "গ্রিন রোড"],
    [/\bSociety\b/gi, "সোসাইটি"],
    [/\bHatirpool\b/gi, "হাতিরপুল"],
    [/\bJamia\s+Madania\b/gi, "জামিয়া মাদানিয়া"],
    [/\bMarkaz\b/gi, "মারকাজ"],
    [/\bKalabagan\b/gi, "কলাবাগান"],
    [/\bKartalab\s+Khan\b/gi, "কর্তালাব খান"],
    [/\bKazipara\b/gi, "কাজীপাড়া"],
    [/\bKazir\s+Dargha\b/gi, "কাজীর দরগা"],
    [/\bLalbagh\b/gi, "লালবাগ"],
    [/\bLalmatia\b/gi, "লালমাটিয়া"],
    [/\bLoyhartec\s+Baitul\s+Jannat\b/gi, "লয়হারটেক বায়তুল জান্নাত"],
    [/\bMadina\s+Monawaah\b/gi, "মদিনা মনোয়ারা"],
    [/\bMalibagh\b/gi, "মালিবাগ"],
    [/\bManik\s+Nagar\s+Jheelpar\b/gi, "মানিকনগর ঝিলপাড়"],
    [/\bAl\s+Mustafa\b/gi, "আল মোস্তফা"],
    [/\but-Taqwa\b/gi, "উত-তাকওয়া"],
    [/\bModdho\b/gi, "মধ্য"],
    [/\bMohammadia\b/gi, "মোহাম্মাদিয়া"],
    [/\bMosjidul\s+Eqram\b/gi, "মসজিদুল একরাম"],
    [/\bMotijheel\b/gi, "মতিঝিল"],
    [/\bMoynarbag\b/gi, "ময়নারবাগ"],
    [/\bMusa\s+Khan\b/gi, "মূসা খান"],
    [/\bNaya\b/gi, "নয়া"],
    [/\bNayabazar\b/gi, "নয়াবাজার"],
    [/\bNiketan\b/gi, "নিকেতন"],
    [/\bNilkhet\b/gi, "নীলক্ষেত"],
    [/\bNoorjahan\b/gi, "নূরজাহান"],
    [/\bPallabi\b/gi, "পল্লবী"],
    [/\bPurana\b/gi, "পুরানা"],
    [/\bRamna\s+Park\b/gi, "রমনা পার্ক"],
    [/\bSaidabad\b/gi, "সায়েদাবাদ"],
    [/\bSayednogor\b/gi, "সৈয়দনগর"],
    [/\bSegunbagicha\b/gi, "সেগুনবাগিচা"],
    [/\bShah\s+Ali\b/gi, "শাহ আলী"],
    [/\bShahjadpur\b/gi, "শাহজাদপুর"],
    [/\bShantinagar\b/gi, "শান্তিনগর"],
    [/\bShewrapara\b/gi, "শেওড়াপাড়া"],
    [/\bShia\b/gi, "শিয়া"],
    [/\bSiddheshwari\b/gi, "সিদ্ধেশ্বরী"],
    [/\bSitara\s+Begum\b/gi, "সিতারা বেগম"],
    [/\bSouth\s+Mugda\b/gi, "দক্ষিণ মুগদা"],
    [/\bStar\b/gi, "স্টার"],
    [/\bArmanitola\b/gi, "আরমানিটোলা"],
    [/\bSutikhal\b/gi, "সুতিখাল"],
    [/\bTajmahal\b/gi, "তাজমহল"],
    [/\bTaqwa\b/gi, "তাকওয়া"],
    [/\bUmme\s+Kulsum\b/gi, "উম্মে কুলসুম"],
    [/\bAzampur\b/gi, "আজমপুর"],
    [/\bDiabari\b/gi, "দিয়াবাড়ি"],
    [/\bVatara\s+Mor\b/gi, "ভাটারা মোড়"],
    [/\bWari\b/gi, "ওয়ারী"],
    [/\bNarinda\b/gi, "নারিন্দা"],
    [/\bBoro\b/gi, "বড়"],
    [/\band\b/gi, "ও"],
  ];

  let out = address ? `${name} — ${address}` : name;
  for (const [re, bn] of phraseDict) {
    out = out.replace(re, bn);
  }
  return out;
}

export default function AdminPortal() {
  const [uiLang, setUiLang] = useState<'en' | 'bn'>('en');
  useEffect(() => {
    const syncLang = (e?: Event) => {
      try {
        const detailLang = (e as CustomEvent<{ lang?: string }>)?.detail?.lang;
        const saved =
          detailLang ||
          window.localStorage.getItem('jf_lang') ||
          window.localStorage.getItem('jamatfinder_ui_lang') ||
          window.localStorage.getItem('jamatfinder_lang') ||
          window.localStorage.getItem('lang');
        if (saved === 'bn' || saved === 'en') setUiLang(saved);
      } catch {}
    };
    syncLang();
    window.addEventListener('storage', syncLang);
    window.addEventListener('jamatfinder-lang-change', syncLang as EventListener);
    return () => {
      window.removeEventListener('storage', syncLang);
      window.removeEventListener('jamatfinder-lang-change', syncLang as EventListener);
    };
  }, []);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [claimOverrides, setClaimOverrides] = useState<Record<string, string>>({});
  const [claimsList, setClaimsList] = useState<any[]>([]);
  const [claimFilter, setClaimFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [claimNotice, setClaimNotice] = useState<string>('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<any>(null);
  const [mosque, setMosque] = useState<Mosque | null>(null);
  const [mosqueList, setMosqueList] = useState<MosqueOption[]>([]);
  const [pendingClaim, setPendingClaim] = useState<{ mosque_name?: string; status: string } | null>(null);

  const [selectedMosqueId, setSelectedMosqueId] = useState('');
  const [committeeName, setCommitteeName] = useState('');
  const [customMosqueName, setCustomMosqueName] = useState('');
  const [customMosqueArea, setCustomMosqueArea] = useState('');
  const [phone, setPhone] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const preselectId = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('mosqueId') : null;
    if (preselectId) setSelectedMosqueId(preselectId);
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchAssignedMosque(session.user.id);
      } else {
        setLoading(false);
      }
    });
  }, []);

  async function fetchAssignedMosque(userId: string) {
    setLoading(true);
    const { data, error } = await supabase
      .from('mosques')
      .select('*')
      .eq('admin_user_id', userId)
      .single();

    if (!error && data) {
      setMosque(data);
      setPendingClaim(null);
    } else {
      setMosque(null);
      await fetchClaimData(userId);
    }
    setLoading(false);
  }

  async function fetchClaimData(userId: string) {
    const [{ data: claims }, { data: mosques }] = await Promise.all([
      supabase
        .from('mosque_claims')
        .select('status, mosque_id, mosques(name)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1),
      supabase.from('mosques').select('id, name, address').order('name', { ascending: true }),
    ]);
      const { data: allClaims } = await supabase
        .from('mosque_claims')
        .select('id, status, mosque_id, committee_name, phone, user_email, mosques(name)')
        .order('created_at', { ascending: false });
      setClaimsList(allClaims || []);

    if (mosques) setMosqueList(mosques);
    if (claims && claims.length > 0 && claims[0].status === 'approved') {
      setPendingClaim(null);
      await fetchAssignedMosque(userId);
      return;
    }
    if (claims && claims.length > 0 && claims[0].status === 'pending') {
      const m = claims[0].mosques as any;
      setPendingClaim({
        status: claims[0].status,
        mosque_name: m?.name || 'your selected mosque',
      });
    } else {
      setPendingClaim(null);
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setMessage('');
    setLoading(true);

    if (authMode === 'login') {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
      } else if (data.user) {
        setUser(data.user);
        await fetchAssignedMosque(data.user.id);
      }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
      } else if (data.session?.user) {
        setUser(data.session.user);
        await fetchAssignedMosque(data.session.user.id);
      } else {
        setMessage('Account created! Check your email to confirm, then sign in.');
        setAuthMode('login');
        setLoading(false);
      }
    }
  }

  async function handleClaimSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !selectedMosqueId) return;
    if (selectedMosqueId === '__custom__' && !customMosqueName.trim()) {
      setErrorMsg('Please enter your mosque name / অনুগ্রহ করে মসজিদের নাম লিখুন।');
      return;
    }
    setSubmittingClaim(true);
    setErrorMsg('');
    setMessage('');

    const { error } = await supabase.from('mosque_claims').insert({
      user_id: user.id,
      user_email: user.email,
      mosque_id: selectedMosqueId === '__custom__' ? null : selectedMosqueId,
      custom_mosque_name: selectedMosqueId === '__custom__' ? customMosqueName.trim() : null,
      custom_mosque_area: selectedMosqueId === '__custom__' ? (customMosqueArea.trim() || null) : null,
      committee_name: committeeName.trim(),
      phone: phone.trim(),
    });

    if (error) {
      setSubmittingClaim(false);
      setErrorMsg('Failed to submit request: ' + error.message);
      return;
    }

    const picked = mosqueList.find((m) => m.id === selectedMosqueId);

    try {
      await fetch('/api/notify-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mosqueName: picked?.name || selectedMosqueId,
          committeeName: committeeName.trim(),
          phone: phone.trim(),
          email: user.email,
        }),
      });
    } catch {
      // Claim is already saved in Supabase even if the alert fails
    }

    setSubmittingClaim(false);
    setPendingClaim({ status: 'pending', mosque_name: picked?.name || 'your mosque' });
    setMessage('Verification request submitted!');
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setMosque(null);
    setPendingClaim(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!mosque) return;
    setSaving(true);
    setMessage('');
    setErrorMsg('');

    const { error } = await supabase
      .from('mosques')
      .update({
        fajr_jamat: mosque.fajr_jamat,
        dhuhr_jamat: mosque.dhuhr_jamat,
        asr_jamat: mosque.asr_jamat,
        maghrib_jamat: mosque.maghrib_jamat,
        isha_jamat: mosque.isha_jamat,
        jummah_jamat: mosque.jummah_jamat,
        has_ac: Boolean(mosque.has_ac),
        has_wudu: Boolean((mosque as any).has_wudu),
        has_parking: Boolean((mosque as any).has_parking),
        women_prayer_space: Boolean((mosque as any).women_prayer_space),
        wheelchair_accessible: Boolean((mosque as any).wheelchair_accessible),
        has_lift: Boolean((mosque as any).has_lift),
        has_women_space: Boolean(mosque.has_women_space),
        has_elevator: Boolean(mosque.has_elevator),
        has_washroom: Boolean(mosque.has_washroom),
        updated_at: new Date().toISOString(),
      })
      .eq('id', mosque.id);

    setSaving(false);
    if (error) {
      setErrorMsg('Failed to update: ' + error.message);
    } else {
      setMessage('Jamat timings updated live!');
    }
  }

  
  const handleClaimAction = async (claimId: string, nextStatus: 'approved' | 'rejected') => {
    const { error } = await supabase
      .from('mosque_claims')
      .update({ status: nextStatus })
      .eq('id', claimId);
    if (!error) {
      setClaimOverrides((prev) => ({ ...prev, [claimId]: nextStatus }));
      setClaimNotice(nextStatus === 'approved' ? 'দাবিটি অনুমোদিত হিসেবে চিহ্নিত হয়েছে।' : 'দাবিটি প্রত্যাখ্যাত হিসেবে চিহ্নিত হয়েছে।');
    }
  }
  const [resetMsg, setResetMsg] = useState("");
  const [resetErr, setResetErr] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleForgotPassword = async () => {
    setResetMsg("");
    setResetErr("");
    const isBn =
      typeof window !== "undefined" &&
      window.localStorage.getItem("jf_lang") !== "en";
    const trimmed = email.trim();
    if (!trimmed) {
      setResetErr(
        isBn
          ? "অনুগ্রহ করে প্রথমে আপনার ইমেইল ঠিকানা লিখুন।"
          : "Please enter your email address first."
      );
      return;
    }
    setResetLoading(true);
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/admin/reset-password`
        : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo,
    });
    setResetLoading(false);
    if (error) {
      setResetErr(error.message);
      return;
    }
    setResetMsg(
      isBn
        ? "পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে! অনুগ্রহ করে আপনার ইমেইল ইনবক্স চেক করুন।"
        : "Password reset link sent! Please check your email inbox."
    );
  };
;

  return (
    <>
      <AdminEnglishGuard lang={uiLang === "bn" ? "bn" : "en"} />
      <div className="min-h-screen sunnah-surface bg-[#faf6ef] text-[#1b4332]">
      {mosque?.watermark_url && (<div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center opacity-10" style={{ backgroundImage: `url(${mosque.watermark_url})` }} />)}
      <header className="bg-emerald-900 text-white shadow flex flex-wrap  justify-between gap-4 flex  gap-3 sm:flex-row sm: sm:justify-between flex  gap-3 sm:flex-row sm: sm:justify-between sm:text-left flex flex-row items-center justify-between gap-4 text-left">
        <div className="max-w-xl mx-auto px-4 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">জামাত ফাইন্ডার কমিটি পোর্টাল</h1>
            <div className="mt-2"><LanguageToggle variant="light" /></div>
            <p className="text-emerald-200 text-xs mt-0.5">যাচাইকৃত মসজিদ সময়সূচি ব্যবস্থাপনা</p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-1 text-xs bg-emerald-800 hover:bg-[#1b4332] px-3 py-2 rounded-lg transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> মূল পাতা
          </Link>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12 text-[#6b7280]">{uiLang === 'bn' ? 'তথ্য যাচাই করা হচ্ছে...' : 'Checking session...'}</div>
        ) : !user ? (
          <form
            onSubmit={handleAuth}
            className="bg-white rounded-2xl sunnah-card border border-[#e8e2d9] shadow-sm p-6 space-y-4"
          >
            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setErrorMsg(''); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  authMode === 'login' ? 'bg-white text-emerald-800 shadow-sm' : 'text-[#6b7280]'
                }`}
              >
                সাইন ইন
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('signup'); setErrorMsg(''); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  authMode === 'signup' ? 'bg-white text-emerald-800 shadow-sm' : 'text-[#6b7280]'
                }`}
              >
                কমিটি সাইন আপ
              </button>
            </div>

            <div className="flex items-center gap-2 text-emerald-800 font-bold text-lg">
              {authMode === 'login' ? <Lock className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
              {authMode === 'login' ? uiLang === 'bn' ? 'মসজিদ অ্যাডমিন লগইন' : 'Masjid Admin Login' : uiLang === 'bn' ? 'কমিটি অ্যাকাউন্ট তৈরি করুন' : 'Create Committee Account'}
            </div>
            <p className="text-sm text-[#6b7280]">
              {authMode === 'login'
                ? uiLang === 'bn' ? 'জামাতের সময়সূচি আপডেট করতে আপনার কমিটির ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।' : 'Sign in with your committee email and password to update Jamat timings.'
                : 'একটি অ্যাকাউন্ট তৈরি করুন এবং আপনার মসজিদ নির্বাচন করুন যাতে আমাদের টিম যাচাই করে অ্যাক্সেস যুক্ত করতে পারে।'}
            </p>

            {message && (
              <div className="bg-[#e9f2ee] text-emerald-800 text-xs p-3 rounded-lg border border-[#c7dfd3]">
                {message}
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-200">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#1f2937] uppercase mb-1">
                {uiLang === 'bn' ? 'ইমেইল' : 'Email'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="committee@baitulaman.org"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1f2937] uppercase mb-1">
                {uiLang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#1b4332] hover:bg-[#143326] text-white font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
            >
              {authMode === 'login' ? 'সাইন ইন' : 'Create Account'}
            </button>
          
        {authMode === 'login' && (
          <div className="mt-2 flex flex-col gap-1">
          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={resetLoading}
            className="text-left text-xs font-medium text-emerald-700 hover:underline disabled:opacity-60"
          >
            {resetLoading
              ? (typeof window !== "undefined" && window.localStorage.getItem("jf_lang") !== "en"
                  ? "রিসেট লিংক পাঠানো হচ্ছে..."
                  : "Sending reset link...")
              : (typeof window !== "undefined" && window.localStorage.getItem("jf_lang") !== "en"
                  ? "পাসওয়ার্ড ভুলে গেছেন?"
                  : "Forgot password?")}
          </button>
          {resetErr && <p className="text-xs text-red-600">{resetErr}</p>}
          {resetMsg && <p className="text-xs text-emerald-700">{resetMsg}</p>}
        </div>
        )}
</form>
        ) : !mosque ? (
          pendingClaim ? (
            <div className="bg-white rounded-2xl border border-[#e8e2d9] border-t-2 border-t-[#b08968] shadow-sm p-6 text-center space-y-3">
              <Clock className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="font-bold text-slate-800">যাচাইকরণ প্রক্রিয়াধীন</p>
              <p className="text-sm text-[#6b7280]">
                <strong>{localizeMosqueName(pendingClaim.mosque_name, undefined, 'bn')}</strong> পরিচালনার জন্য আপনার অনুরোধটি জামাতফাইন্ডার টিম পর্যালোচনা করছে। যাচাই সম্পন্ন হলে আপনি এখান থেকে জামাতের সময়সূচি আপডেট করতে পারবেন।
              </p>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 px-4 py-2 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> লগআউট
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleClaimSubmit}
              className="bg-white rounded-2xl border border-[#e8e2d9] border-t-2 border-t-[#b08968] shadow-sm shadow-sm p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-lg text-[#1b4332]">মসজিদ অ্যাক্সেসের অনুরোধ</h2>
                  <p className="text-xs text-[#6b7280] mt-0.5">
                    লগইন করা হয়েছে: <strong>{user.email}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#6b7280] hover:text-red-600 px-2.5 py-1.5 rounded-lg border border-[#e8e2d9] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> লগআউট
                </button>
              </div>

              {errorMsg && (
                <div className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-200">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1f2937] uppercase mb-1">
                  আপনার মসজিদ নির্বাচন করুন
                </label>
                <select
                  required
                  value={selectedMosqueId}
                  onChange={(e) => setSelectedMosqueId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">{uiLang === 'bn' ? '-- তালিকাভুক্ত মসজিদ নির্বাচন করুন --' : '-- Select a Listed Masjid --'}</option>
                  {mosqueList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {uiLang === 'bn' ? toBnMosqueLabel(m.name, m.address) : `${m.name} — ${m.address}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1f2937] uppercase mb-1">
                  আপনার নাম ও পদবি
                </label>
                <input
                  type="text"
                  required
                  value={committeeName}
                  onChange={(e) => setCommitteeName(e.target.value)}
                  placeholder="যেমন: করিম উদ্দীন, সেক্রেটারি"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1f2937] uppercase mb-1">
                  ফোন / হোয়াটসঅ্যাপ নম্বর
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingClaim}
                className="w-full bg-[#1b4332] hover:bg-[#143326] text-white font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
              >
                {submittingClaim ? 'জমা দেওয়া হচ্ছে...' : uiLang === 'bn' ? 'যাচাইকরণের অনুরোধ জমা দিন' : 'Submit Verification Request'}
              </button>
            </form>
          )
        ) : (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-[#e8e2d9] border-t-2 border-t-[#b08968] shadow-sm shadow-sm p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-2 border-b border-[#ece6dc] pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1b4332] bg-[#e9f2ee] px-2.5 py-0.5 rounded-full">
                  নির্ধারিত মসজিদ
                </span>
                <h2 className="text-xl font-bold text-[#1b4332] mt-1.5">{localizeMosqueName(mosque.name, mosque.name_bn, 'bn')}</h2>
                <p className="text-xs text-[#6b7280]">{mosque.address}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 text-xs text-[#6b7280] hover:text-red-600 px-2.5 py-1.5 rounded-lg border border-[#e8e2d9] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> লগআউট
              </button>
            </div>

            {message && (
              <div className="bg-[#e9f2ee] text-emerald-800 text-xs font-medium p-3 rounded-xl border border-[#c7dfd3] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {message}
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl border border-red-200">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'fajr_jamat', label: uiLang === 'bn' ? 'Fajr জামাত' : 'Fajr Jamat' },
                { key: 'dhuhr_jamat', label: uiLang === 'bn' ? 'Dhuhr জামাত' : 'Dhuhr Jamat' },
                { key: 'asr_jamat', label: uiLang === 'bn' ? 'Asr জামাত' : 'Asr Jamat' },
                { key: 'maghrib_jamat', label: uiLang === 'bn' ? 'Maghrib জামাত' : 'Maghrib Jamat' },
                { key: 'isha_jamat', label: uiLang === 'bn' ? 'Isha জামাত' : 'Isha Jamat' },
                { key: 'jummah_jamat', label: uiLang === 'bn' ? 'Jummah জামাত' : 'Jummah Jamat' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-[#1f2937] mb-1">
                    {field.label}
                  </label>
                  <input
                    type="time"
                    required
                    value={(mosque as any)[field.key]?.slice(0, 5) || ''}
                    onChange={(e) =>
                      setMosque({ ...mosque, [field.key]: e.target.value + ':00' })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="flex items-center gap-2 text-sm text-[#1f2937] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(mosque.has_ac)}
                  onChange={(e) => setMosque({ ...mosque, has_ac: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                শীতাতপ নিয়ন্ত্রিত (AC)
              </label>
                {[{ key: 'has_wudu', label: 'অজুখানা' },{ key: 'has_parking', label: 'Parking' },{ key: 'women_prayer_space', label: "মহিলাদের নামাজের জায়গা" },{ key: 'wheelchair_accessible', label: uiLang === 'bn' ? 'হুইলচেয়ার সুবিধা' : 'Wheelchair Access' },{ key: 'has_lift', label: uiLang === 'bn' ? 'লিফট' : 'Elevator' },].map((item) => (<label key={item.key} className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer"><input type="checkbox" checked={Boolean((mosque as any)[item.key])} onChange={(e) => setMosque({ ...mosque, [item.key]: e.target.checked })} className="h-4 w-4 rounded border-zinc-300 text-[#1b4332] focus:ring-emerald-600" />{item.label}</label>))}

              <label className="flex items-center gap-2 text-sm text-[#1f2937] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(mosque.has_women_space)}
                  onChange={(e) => setMosque({ ...mosque, has_women_space: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                Women&apos;s Prayer Space
              </label>

              <label className="flex items-center gap-2 text-sm text-[#1f2937] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(mosque.has_elevator)}
                  onChange={(e) => setMosque({ ...mosque, has_elevator: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                লিফট
              </label>

              <label className="flex items-center gap-2 text-sm text-[#1f2937] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(mosque.has_washroom)}
                  onChange={(e) => setMosque({ ...mosque, has_washroom: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                ওয়াশরুম
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-[#1b4332] hover:bg-[#143326] text-white font-semibold py-3 rounded-xl text-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'সংরক্ষণ হচ্ছে...' : 'জামাতের সময়সূচি সংরক্ষণ ও প্রকাশ করুন'}
            </button>
          </form>
        )}
      {mosque && <AdminExtras mosque={mosque} onMosqueUpdated={(updated) => setMosque(updated)} />}
      
          
      </main>
    </div>
      </>
  );
}