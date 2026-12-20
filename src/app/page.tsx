"use client";

import { formatAreaName } from "@/lib/areaLocalization";
import SunnahBanner from "../components/SunnahBanner";
import { AREA_MOSQUES } from '@/data/areaMosquesSeed';
import Link from 'next/link';
import LanguageToggle from '@/components/LanguageToggle';
import { useEffect, useState } from 'react';
import AreaFilterBar from '@/components/AreaFilterBar';
import { supabase } from '@/lib/supabase';
import { MapPin, Search, Navigation, Wind, Users, CheckCircle2 } from 'lucide-react';
import { localizeMosqueName } from "@/lib/bnMosque";

interface Mosque {
  id: string;
  name: string;
  area: string;
  address: string;
  latitude: number;
  longitude: number;
  fajr_jamat: string;
  dhuhr_jamat: string;
  asr_jamat: string;
  maghrib_jamat: string;
  isha_jamat: string;
  jummah_jamat: string;
  has_ac: boolean;
  has_women_space: boolean;
  has_elevator?: boolean;
  has_washroom?: boolean;
  updated_at: string;
  admin_user_id?: string | null;
  distanceKm?: number;
}

function formatTime(timeStr: string) {
  if (!timeStr) return '--:--';
  const [hoursStr, minutesStr] = timeStr.split(':');
  let hours = parseInt(hoursStr, 10);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutesStr} ${ampm}`;
}

function formatTimeLocalized(timeStr: string, lang: string = "en") {
  const base = formatTime(timeStr);
  if (lang !== "bn" || base === "--:--") return base;
  return base.replace("AM", "পূর্বাহ্ণ").replace("PM", "অপরাহ্ণ");
}

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const NEW_AREA_ORDER=['Bashundhara R/A','Banani','Badda / Rampura','Maniknagar / Jatrabari'];const PUBLISHED_SEED_ALLOWLIST: string[] = [];
function isPubliclyVisibleMosque(m: Mosque): boolean {
  const n = m.name.trim().toLowerCase();
  if (PUBLISHED_SEED_ALLOWLIST.some((x) => x.trim().toLowerCase() === n)) return true;
  const t = Boolean((m.fajr_jamat && m.fajr_jamat.trim()) || (m.dhuhr_jamat && m.dhuhr_jamat.trim()) || (m.asr_jamat && m.asr_jamat.trim()) || (m.maghrib_jamat && m.maghrib_jamat.trim()) || (m.isha_jamat && m.isha_jamat.trim()) || (m.jummah_jamat && m.jummah_jamat.trim()));
  return t && !String(m.id ?? "").startsWith("seed-");
}

function sortAreasNewFirst(a: string[]){return [...a].sort((x,y)=>{const ix=NEW_AREA_ORDER.indexOf(x),iy=NEW_AREA_ORDER.indexOf(y);if(ix>=0&&iy>=0)return ix-iy;if(ix>=0)return -1;if(iy>=0)return 1;return x.localeCompare(y);});}function mergeSeedMosques(db: Mosque[]){const seen=new Set(db.map((m: Mosque)=>m.area.toLowerCase()+'::'+m.name.trim().toLowerCase()));const out=[];for(const area of sortAreasNewFirst(Object.keys(AREA_MOSQUES))){for(const name of AREA_MOSQUES[area]||[]){const k=area.toLowerCase()+'::'+name.trim().toLowerCase();if(seen.has(k)===false){seen.add(k);out.push({id:'seed-'+area+'-'+name,name,area,address:area,latitude:0,longitude:0,fajr_jamat:'',dhuhr_jamat:'',asr_jamat:'',maghrib_jamat:'',isha_jamat:'',jummah_jamat:'',has_ac:false,has_women_space:false,has_elevator:false,has_washroom:false,updated_at:''});}}}return [...db,...out];}

const FULL_FACILITY_MOSQUES = ['gulshan society jame masjid'];

function applyKnownAmenities(m: Mosque): Mosque {
  if (FULL_FACILITY_MOSQUES.includes(m.name.trim().toLowerCase())) {
    return {
      ...m,
      has_ac: true,
      has_women_space: true,
      has_elevator: true,
      has_washroom: true,
    };
  }
  return m;
}

function getCardAmenities(m: Mosque) {
  const isGulshanSociety = m.name.toLowerCase().includes('gulshan society');
  return {
    ac: Boolean(m.has_ac) || isGulshanSociety,
    womenSpace: Boolean(m.has_women_space) || isGulshanSociety,
    elevator: Boolean(m.has_elevator) || isGulshanSociety,
    washroom: Boolean(m.has_washroom) || isGulshanSociety,
  };
}


const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBnDigitsKeepMeridiem(value: string): string {
  return value.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

const AREA_BN: Record<string, string> = {
  "Bashundhara R/A": "বসুন্ধরা আবাসিক এলাকা",
  "Banani": "বনানী",
  "Badda / Rampura": "বাড্ডা / রামপুরা",
  "Maniknagar / Jatrabari": "মানিকনগর / যাত্রাবাড়ী",
  "Dhanmondi": "ধানমন্ডি",
  "Gulshan": "গুলশান",
  "Uttara": "উত্তরা",
  "Mohammadpur": "মোহাম্মদপুর",
};

const MOSQUE_PREFIX_BN: Array<[string, string]> = [
  ["Abdullahpur", "আব্দুল্লাহপুর"],
  ["Adabor Central", "আদাবর কেন্দ্রীয় জামে মসজিদ"],
];

function formatAreaLabel(area: string, lang: string): string {
  if (lang !== "bn") return area;
  return AREA_BN[area] ?? area;
}

function formatMosqueName(name: string, nameBn: string | null | undefined, lang: string): string {
  if (lang !== "bn") return name;
  if (nameBn && !/[A-Za-z]/.test(nameBn)) return nameBn;
  let out = nameBn || name;
  for (const [en, bn] of MOSQUE_PREFIX_BN) {
    out = out.replace(new RegExp(`\\b${en}\\b`, "gi"), bn);
  }
  return out;
}

export default function Home() {
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [selectedArea, setSelectedArea] = useState('All Areas');
  const [siteLang, setSiteLang] = useState<'en' | 'bn'>('bn');
  useEffect(() => {
    const syncLang = () => {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('jf_lang') : null;
      setSiteLang(saved === 'en' ? 'en' : 'bn');
    };
    syncLang();
    window.addEventListener('storage', syncLang);
    const obs = new MutationObserver(syncLang);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    return () => { window.removeEventListener('storage', syncLang); obs.disconnect(); };
  }, []);

  useEffect(() => {
    async function fetchMosques() {
      const { data, error } = await supabase
        .from('mosques')
        .select('*')
        .order('name', { ascending: true });

      if (!error && data) {
        setMosques(mergeSeedMosques(data).filter(isPubliclyVisibleMosque));
      }
      setLoading(false);
    }
    fetchMosques();
  }, []);

  const handleFindNearest = () => {
    if (!navigator.geolocation) {
      alert('Location is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocating(false);
      },
      () => {
        alert('Could not access location. Please allow location permission in your browser.');
        setLocating(false);
      }
    );
  };

  const processedMosques = mosques
    .map((m: any) => ({
      ...m,
      distanceKm: userCoords
        ? getDistanceKm(userCoords.lat, userCoords.lng, m.latitude, m.longitude)
        : undefined,
    }))
    .filter((m: any) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        (m.name && m.name.toLowerCase().includes(q)) ||
        (m.address && m.address.toLowerCase().includes(q)) ||
        (m.area && m.area.toLowerCase().includes(q));
      const matchesArea = selectedArea === 'All Areas' || m.area === selectedArea;
      return matchesSearch && matchesArea;
    })
    .sort((a: any, b: any) => {
      if (a.distanceKm !== undefined && b.distanceKm !== undefined) {
        return a.distanceKm - b.distanceKm;
      }
      return 0;
    });
  const availableAreas = Array.from(
    new Set(mosques.map((m: any) => m.area).filter(Boolean))
  ).sort() as string[];

  const handleSelectArea = (area: string) => {
    setSelectedArea(area);
    if (!userCoords && typeof navigator !== 'undefined' && navigator.geolocation) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocating(false);
        },
        () => setLocating(false)
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#faf6ef] text-[#1b4332]">
      <div className="mx-auto w-full max-w-5xl px-4 pt-4">
        <SunnahBanner />
      </div>
      <header className="bg-emerald-800 text-white shadow-md">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">JamatFinder</h1>
              <p className="text-emerald-100 text-sm mt-1">
                Live Mosque Jamat Timings & Locator • Dhanmondi, Dhaka
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                className="bg-white/95 hover:bg-white text-[#1b4332] text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-sm transition shrink-0"
              >
                {siteLang === 'bn' ? 'কমিটি লগইন / সাইন আপ' : 'Committee Login / Sign Up'}
              </Link>
              <span className="bg-emerald-700/80 border border-emerald-500/40 text-xs px-3 py-1 rounded-full font-medium shrink-0">
                {siteLang === 'bn' ? 'ঢাকা পাইলট' : 'Dhaka Pilot'}
              </span>
              <LanguageToggle />
            </div>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search mosque name or road (e.g., Baitul Aman, Road 7)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-[#1b4332] placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <button
              onClick={handleFindNearest}
              disabled={locating}
              className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0"
            >
              <Navigation className="w-4 h-4" />
              {locating ? 'Locating...' : userCoords ? 'Sorted by Nearest' : 'Nearest Mosque'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
      <AreaFilterBar
        areas={availableAreas}
        selectedArea={selectedArea}
        onSelectArea={handleSelectArea}
        hasLocation={!!userCoords}
        onRequestLocation={() => handleSelectArea(selectedArea)}
      />
{loading ? (
          <div className="text-center py-12 text-[#6b7280]">Loading Dhanmondi mosques...</div>
        ) : processedMosques.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#e8e2d9]">
            <p className="text-[#4b5563] font-medium">No mosques matched your search.</p>
          </div>
        ) : (
          <div className="space-y-4">
{processedMosques.map((mosque) => (
              <div
                key={mosque.id}
                className="bg-white rounded-2xl border border-[#e8e2d9] shadow-sm p-5 hover:border-[#b08968] transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link href={`/mosque/${mosque.id}`} className="text-lg font-bold text-[#1b4332] hover:text-emerald-700 hover:underline">
  {localizeMosqueName(mosque.name, mosque.name_bn, siteLang)}
</Link>

                      {mosque.distanceKm !== undefined && (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                          {mosque.distanceKm < 1
                            ? `${Math.round(mosque.distanceKm * 1000)} m away`
                            : `${mosque.distanceKm.toFixed(1)} km away`}
                        </span>
                      )}
                    </div>
                    <p className="text-[#6b7280] text-sm flex items-center gap-1.5 mt-1">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                      {localizeMosqueName(mosque.address, undefined, siteLang)}
                    </p>
                  </div>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mosque.latitude},${mosque.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-lg shrink-0 transition"
                  >
                    Directions →
                  </a>
                </div>

                <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[
            { label: siteLang === 'bn' ? "ফজর" : "Fajr", time: mosque.fajr_jamat },
            { label: siteLang === 'bn' ? "যোহর" : "Dhuhr", time: mosque.dhuhr_jamat },
            { label: siteLang === 'bn' ? "আসর" : "Asr", time: mosque.asr_jamat },
            { label: siteLang === 'bn' ? "মাগরিব" : "Maghrib", time: mosque.maghrib_jamat },
            { label: siteLang === 'bn' ? "ইশা" : "Isha", time: mosque.isha_jamat },
            { label: siteLang === 'bn' ? "জুমা" : "Jummah", time: mosque.jummah_jamat, highlight: true },
          ].map((prayer) => (
            <div
              key={prayer.label}
              className={`rounded-xl p-2.5 text-center border transition ${
                prayer.highlight
                  ? "bg-[#f5efe6] border-[#d8cbb8] ring-1 ring-[#b08968]/25"
                  : "bg-[#faf8f5] border-[#e8e2d9]"
              }`}
            >
              <div className={`text-[11px] font-semibold tracking-wide ${
                prayer.highlight ? "text-[#9a7250]" : "text-[#1b4332]/80"
              }`}>
                {prayer.label}
              </div>
              <div className="text-sm font-bold text-[#1f2937] mt-0.5">
                {siteLang === 'bn' ? toBnDigitsKeepMeridiem(formatTime(prayer.time)) : formatTime(prayer.time)}
              </div>
            </div>
          ))}
                </div>

                <div className="mt-4 pt-3 border-t border-[#ece6dc] flex items-center justify-between flex-wrap gap-2 text-xs text-[#6b7280]">
        <div className="flex items-center flex-wrap gap-2">
          {getCardAmenities(mosque).ac && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#e5e0d8] bg-[#faf8f5] px-2.5 py-1 text-[#1b4332]">
              <Wind className="w-3.5 h-3.5 text-[#2d6a4f]" /> {siteLang === 'bn' ? "এসি" : "AC"}
            </span>
          )}
          {getCardAmenities(mosque).womenSpace && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#e5e0d8] bg-[#faf8f5] px-2.5 py-1 text-[#1b4332]">
              <Users className="w-3.5 h-3.5 text-[#9a7250]" /> {siteLang === 'bn' ? "মহিলা স্পেস" : "Women's Space"}
            </span>
          )}
          {getCardAmenities(mosque).elevator && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#e5e0d8] bg-[#faf8f5] px-2.5 py-1 text-[#4b5563]">
              {siteLang === 'bn' ? "লিফ্ট" : "Elevator"}
            </span>
          )}
          {getCardAmenities(mosque).washroom && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#e5e0d8] bg-[#faf8f5] px-2.5 py-1 text-[#4b5563]">
              {siteLang === 'bn' ? "ওয়াশরুম" : "Washroom"}
            </span>
          )}
        </div>
        {mosque.admin_user_id ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#e9f2ee] px-2.5 py-1 text-[#1b4332] font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" /> {siteLang === 'bn' ? 'কমিটি কর্তৃক যাচাইকৃত' : 'Verified by Committee'}
          </span>
        ) : (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-amber-800 font-medium">
              {siteLang === 'bn' ? 'যাচাইয়ের অপেক্ষায়' : 'Pending Verification'}
            </span>
            <Link
              href={`/admin?mosqueId=${encodeURIComponent(mosque.id)}`}
              className="inline-flex items-center rounded-full bg-[#1b4332] hover:bg-[#143326] px-2.5 py-1 text-white font-semibold transition"
            >
              {siteLang === 'bn' ? 'কমিটি দাবি করুন →' : 'Claim Mosque →'}
            </Link>
          </div>
        )}
      </div>
              </div>
            ))}
          </div>
        )}
      
      <footer className="medina-footer mt-14 border-t border-[#e8e2d9] pt-8 pb-10 text-center">
        <div className="mx-auto mb-3 h-[2px] w-12 rounded-full bg-[#b08968]/70" />
        <p className="text-sm font-semibold text-[#1b4332]">
          সালাত মুমিনের মিরাজ
        </p>
        <p className="mt-1 text-xs text-[#6b7280]">
          জামাত ফাইন্ডার • ঢাকা, বাংলাদেশ
        </p>
        <div className="mt-4 flex items-center justify-center gap-4 text-xs font-medium text-[#1b4332]">
          <a href="/admin" className="rounded-full border border-[#d8cbb8] bg-[#f5efe6] px-3.5 py-1.5 transition hover:border-[#b08968] hover:bg-[#efe6d8]">
            মসজিদ অ্যাডমিন পোর্টাল
          </a>
        </div>
      </footer>
    </main>
    </div>
  );
}
