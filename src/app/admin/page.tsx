'use client';
import { toEnglishDisplay } from '@/lib/enDisplay';
import PasswordInput from '@/components/PasswordInput';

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
  const exactMap: Record<string, string> = {
    "Abdullahpur Jame Mosjid": "আব্দুল্লাহপুর জামে মসজিদ",
    "Binat বিবি মসজিদ": "বিনত বিবি মসজিদ",
    "Lalmatia ব্লক C / A জামে মসজিদ": "লালমাটিয়া ব্লক সি/এ জামে মসজিদ",
    "Lalmatia ব্লক D জামে মসজিদ": "লালমাটিয়া ব্লক ডি জামে মসজিদ",
    "Moddho বাড্ডা পুরাতন পাকা জামে মসজিদ": "মধ্য বাড্ডা পুরাতন পাকা জামে মসজিদ",
    "Moddho বাড্ডা স্কুল রোড জামে মসজিদ": "মধ্য বাড্ডা স্কুল রোড জামে মসজিদ",
    "Mohammadia জামে মসজিদ": "মোহাম্মাদিয়া জামে মসজিদ",
    "Narikul বাগান বড় জামে মসজিদ ও মাদ্রাসা কমপ্লেক্স": "নারিকেল বাগান বড় জামে মসজিদ ও মাদ্রাসা কমপ্লেক্স",
    "Adabor Central Jame Masjid": "আদাবর কেন্দ্রীয় জামে মসজিদ",
    "Adarsha Nagar Jame Mosjid": "আদর্শ নগর জামে মসজিদ",
    "Agargaon Jame Mosjid": "আগারগাঁও জামে মসজিদ",
    "Asad Avenue Jame Mosjid": "আসাদ অ্যাভিনিউ জামে মসজিদ",
    "Azimpur Dayera Sharif Jame Mosjid": "আজিমপুর দায়রা শরীফ জামে মসজিদ",
    "Aziz Supermarket Jame Mosjid": "আজিজ সুপার মার্কেট জামে মসজিদ",
    "Babubazar Jame Mosjid": "বাবুবাজার জামে মসজিদ",
    "Bailey Road Jame Mosjid": "বেইলি রোড জামে মসজিদ",
    "Baiting Huda Jame Mosjid Complex": "বাইতুল হুদা জামে মসজিদ কমপ্লেক্স",
    "Baitul Abedin Jame Mosjid": "বাইতুল আবেদীন জামে মসজিদ",
    "Baitul Aman Jame Mosjid": "বাইতুল আমান জামে মসজিদ",
    "Baitul Mojid Jame Mosjid": "বাইতুল মজিদ জামে মসজিদ",
    "Baitul Mukarram National Masjid": "বায়তুল মোকাররম জাতীয় মসজিদ",
    "Baitur Rauf Jame Mosjid": "বায়তুর রউফ জামে মসজিদ",
    "Baitush Sharf Jame Mosjid": "বায়তুশ শরফ জামে মসজিদ",
    "Banani Central Jame Masjid": "বনানী কেন্দ্রীয় জামে মসজিদ",
    "Baridhara Central Jame Masjid": "বারিধারা কেন্দ্রীয় জামে মসজিদ",
    "Bashundhara Mosque": "বসুন্ধরা মসজিদ",
    "Bijoynagar Jame Mosjid": "বিজয়নগর জামে মসজিদ",
    "Binot Bibi Mosque": "বিনত বিবি মসজিদ",
    "Bosila Central Jame Masjid": "বসিলা কেন্দ্রীয় জামে মসজিদ",
    "Chawk Bazar Shahi Mosque": "চকবাজার শাহী মসজিদ",
    "Chawkbazar Shahi Mosque": "চকবাজার শাহী মসজিদ",
    "Dhaka University Central Mosque": "ঢাকা বিশ্ববিদ্যালয় কেন্দ্রীয় মসজিদ",
    "Dhalpur Jakerin Jame Mosque": "ধলপুর জাকেরিন জামে মসজিদ",
    "Dhalpur Narikel Bagan Mosque": "ধলপুর নারিকেল বাগান মসজিদ",
    "Dhanmondi 32 Jame Mosjid": "ধানমন্ডি ৩২ জামে মসজিদ",
    "Dhanmondi Eidgah Jame Mosjid": "ধানমন্ডি ঈদগাহ জামে মসজিদ",
    "Dilkusha Jame Mosjid": "দিলকুশা জামে মসজিদ",
    "DOHS Baridhara Mosque": "ডিওএইচএস বারিধারা মসজিদ",
    "East Maniknagar Jame Mosjid": "পূর্ব মানিকনগর জামে মসজিদ",
    "Elephant Road Jame Mosjid": "এলিফ্যান্ট রোড জামে মসজিদ",
    "Gausul Azam Jame Mosjid": "গাউসুল আজম জামে মসজিদ",
    "Geneva Camp Jame Mosjid": "জেনেভা ক্যাম্প জামে মসজিদ",
    "Green Road Jame Mosjid": "গ্রিন রোড জামে মসজিদ",
    "Gulshan 1 Jame Mosjid": "গুলশান ১ জামে মসজিদ",
    "Gulshan Central Mosque": "গুলশান কেন্দ্রীয় মসজিদ",
    "Gulshan Central Mosque (Azad মসজিদ)": "গুলশান কেন্দ্রীয় মসজিদ (আজাদ মসজিদ)",
    "Gulshan Society Jame Mosjid": "গুলশান সোসাইটি জামে মসজিদ",
    "Hatirpool Jame Mosjid": "হাতিরপুল জামে মসজিদ",
    "High Court মসজিদ": "হাইকোর্ট মসজিদ",
    "Jamia Madania Baridhara Mosque": "জামিয়া মাদানিয়া বারিধারা মসজিদ",
    "Jamuna Future Park Central মসজিদ": "যমুনা ফিউচার পার্ক কেন্দ্রীয় মসজিদ",
    "Kakrail Circuit House Jame Mosjid": "কাকরাইল সার্কিট হাউস জামে মসজিদ",
    "Kakrail Markaz মসজিদ": "কাকরাইল মারকাজ মসজিদ",
    "Kakrail মসজিদ (তাবলীগ মারকাজ)": "কাকরাইল মসজিদ (তাবলীগ মারকাজ)",
    "Kalabagan Jame Mosjid": "কলাবাগান জামে মসজিদ",
    "Kartalab Khan Mosque": "কর্তালাব খান মসজিদ",
    "Katabon Central Jame Mosjid": "কাঁটাবন কেন্দ্রীয় জামে মসজিদ",
    "Kazipara Jame Mosjid": "কাজীপাড়া জামে মসজিদ",
    "Kazir Dargha Jame Mosjid": "কাজীর দরগা জামে মসজিদ",
    "Khan Mohammad Mridha মসজিদ": "খান মোহাম্মদ মৃধা মসজিদ",
    "Lake Circus / Kalabagan Staff Quarter Jame Mosjid": "লেক সার্কাস / কলাবাগান স্টাফ কোয়ার্টার জামে মসজিদ",
    "Lalbagh Fort মসজিদ": "লালবাগ কেল্লা মসজিদ",
    "Lalbagh Shahi মসজিদ": "লালবাগ শাহী মসজিদ",
    "Lalmatia Block C / A Jame Mosjid": "লালমাটিয়া ব্লক সি/এ জামে মসজিদ",
    "Lalmatia Block D Jame Mosjid": "লালমাটিয়া ব্লক ডি জামে মসজিদ",
    "Loyhartec Baitul Jannat Jame Mosjid": "লয়হারটেক বায়তুল জান্নাত জামে মসজিদ",
    "Madina Monawaah Jame Mosjid": "মদিনা মনোয়ারা জামে মসজিদ",
    "Malibagh Jame Mosjid": "মালিবাগ জামে মসজিদ",
    "Manik Nagar Jheelpar Jame Mosjid": "মানিকনগর ঝিলপাড় জামে মসজিদ",
    "Maniknagar Jame Mosjid": "মানিকনগর জামে মসজিদ",
    "Maniknagar Model High School Jame Mosjid": "মানিকনগর মডেল হাই স্কুল জামে মসজিদ",
    "Masjid Al Mustafa": "মসজিদ আল মোস্তফা",
    "Masjid An Nur": "মসজিদ আন নূর",
    "Masjid-ut-Taqwa": "মসজিদ-উত-তাকওয়া",
    "Mohammadpur Town Hall Jame Mosjid": "মোহাম্মদপুর টাউন হল জামে মসজিদ",
    "Mosjidul Eqram": "মসজিদুল একরাম",
    "Motijheel Central Jame Mosjid": "মতিঝিল কেন্দ্রীয় জামে মসজিদ",
    "Moynarbag Mosjid": "ময়নারবাগ মসজিদ",
    "Musa Khan Mosque": "মূসা খান মসজিদ",
    "Narikul Bagan Boro Jame Mosjid and Madrasha Complex": "নারিকেল বাগান বড় জামে মসজিদ ও মাদ্রাসা কমপ্লেক্স",
    "Naya Paltan Jame Mosjid": "নয়া পল্টন জামে মসজিদ",
    "Nayabazar Jame Mosjid": "নয়াবাজার জামে মসজিদ",
    "Niketan Society Jame Mosjid": "নিকেতন সোসাইটি জামে মসজিদ",
    "Nilkhet Jame Mosjid": "নীলক্ষেত জামে মসজিদ",
    "Noorjahan Road Jame Mosjid": "নূরজাহান রোড জামে মসজিদ",
    "Pallabi Central Jame Mosjid": "পল্লবী কেন্দ্রীয় জামে মসজিদ",
    "Paltan Central Jame Mosjid": "পল্টন কেন্দ্রীয় জামে মসজিদ",
    "Purana Paltan Jame Mosjid": "পুরানা পল্টন জামে মসজিদ",
    "Ramna Park / High Court Mazar Mosque": "রমনা পার্ক / হাইকোর্ট মাজার মসজিদ",
    "Saidabad Baitul Rahmat Jame Mosjid": "সায়েদাবাদ বায়তুল রহমত জামে মসজিদ",
    "Sat Gambuj মসজিদ": "সাত গম্বুজ মসজিদ",
    "Sayednogor Mosjid Madrasa": "সৈয়দনগর মসজিদ মাদ্রাসা",
    "Section 2 Central Jame Mosjid": "সেকশন ২ কেন্দ্রীয় জামে মসজিদ",
    "Section 6 Central Jame Mosjid": "সেকশন ৬ কেন্দ্রীয় জামে মসজিদ",
    "Segunbagicha Jame Mosjid": "সেগুনবাগিচা জামে মসজিদ",
    "Shah Ali Shrine Mosque": "শাহ আলী মাজার মসজিদ",
    "Shahbagh Jame Mosjid": "শাহবাগ জামে মসজিদ",
    "Shahjadpur Jame Mosjid": "শাহজাদপুর জামে মসজিদ",
    "Shantinagar Jame Mosjid": "শান্তিনগর জামে মসজিদ",
    "Shewrapara Central Jame Mosjid": "শেওড়াপাড়া কেন্দ্রীয় জামে মসজিদ",
    "Shia Mosque": "শিয়া মসজিদ",
    "Siddheshwari Jame Mosjid": "সিদ্ধেশ্বরী জামে মসজিদ",
    "Sitara Begum Mosque": "সিতারা বেগম মসজিদ",
    "Sobhanbagh Jame Mosjid": "সোবহানবাগ জামে মসজিদ",
    "South Mugda Madrasha-Mosque": "দক্ষিণ মুগদা মাদ্রাসা-মসজিদ",
    "Star Mosque (Tara মসজিদ)": "স্টার মসজিদ (তারা মসজিদ)",
    "Sutikhal Baytul Momen Jame Mosjid": "সুতিখাল বায়তুল মোমেন জামে মসজিদ",
    "Tajmahal Road Jame Mosjid": "তাজমহল রোড জামে মসজিদ",
    "Taqwa মসজিদ Dhanmondi": "তাকওয়া মসজিদ ধানমন্ডি",
    "Tara Mosque": "তারা মসজিদ",
    "Umme Kulsum Jame Mosque": "উম্মে কুলসুম জামে মসজিদ",
    "Uttara Azampur Jame Mosjid": "উত্তরা আজমপুর জামে মসজিদ",
    "Uttara Diabari Jame Mosjid": "উত্তরা দিয়াবাড়ি জামে মসজিদ",
    "Uttara Sector 1 Jame Mosjid": "উত্তরা সেক্টর ১ জামে মসজিদ",
    "Uttara Sector 10 Central Jame Mosjid": "উত্তরা সেক্টর ১০ কেন্দ্রীয় জামে মসজিদ",
    "Uttara Sector 11 Central Jame Mosjid": "উত্তরা সেক্টর ১১ কেন্দ্রীয় জামে মসজিদ",
    "Uttara Sector 13 Central Jame Mosjid": "উত্তরা সেক্টর ১৩ কেন্দ্রীয় জামে মসজিদ",
    "Uttara Sector 14 Central Jame Mosjid": "উত্তরা সেক্টর ১৪ কেন্দ্রীয় জামে মসজিদ",
    "Uttara Sector 3 Central Jame Mosjid": "উত্তরা সেক্টর ৩ কেন্দ্রীয় জামে মসজিদ",
    "Uttara Sector 4 Central Jame Mosjid": "উত্তরা সেক্টর ৪ কেন্দ্রীয় জামে মসজিদ",
    "Uttara Sector 6 Central Jame Mosjid": "উত্তরা সেক্টর ৬ কেন্দ্রীয় জামে মসজিদ",
    "Uttara Sector 7 Central Jame Mosjid": "উত্তরা সেক্টর ৭ কেন্দ্রীয় জামে মসজিদ",
    "Vatara Mor Shahi Jame Mosjid": "ভাটারা মোড় শাহী জামে মসজিদ",
    "Wari Central Jame Mosjid": "ওয়ারী কেন্দ্রীয় জামে মসজিদ",
  };

  const toBnDigits = (v: string) =>
    v.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

  const translatePart = (raw: string): string => {
    const trimmed = raw.trim();
    if (exactMap[trimmed]) return exactMap[trimmed];

    const phraseDict: Array<[RegExp, string | ((...args: string[]) => string)]> = [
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
      [/\bMirpur\s+Road\b/gi, "মিরপুর রোড"],
      [/\bSobhanbagh\b/gi, "সোবহানবাগ"],
      [/\bShahbagh\b/gi, "শাহবাগ"],
      [/\bShahbag\b/gi, "শাহবাগ"],
      [/\bDhanmondi\b/gi, "ধানমন্ডি"],
      [/\bMohammadpur\b/gi, "মোহাম্মদপুর"],
      [/\bMirpur\b/gi, "মিরপুর"],
      [/\bUttara\b/gi, "উত্তরা"],
      [/\bGulshan\s*2?\b/gi, (m) => (m.includes("2") ? "গুলশান ২" : "গুলশান")],
      [/\bBanani\b/gi, "বনানী"],
      [/\bBaridhara\b/gi, "বারিধারা"],
      [/\bBashundhara\b/gi, "বসুন্ধরা"],
      [/\bBadda\b/gi, "বাড্ডা"],
      [/\bRampura\b/gi, "রামপুরা"],
      [/\bManiknagar\b/gi, "মানিকনগর"],
      [/\bJatrabari\b/gi, "যাত্রাবাড়ী"],
      [/\bPaltan\b/gi, "পল্টন"],
      [/\bKakrail\b/gi, "কাকরাইল"],
      [/\bFaidabad\b/gi, "ফায়দাবাদ"],
      [/\bNarinda\b/gi, "নারিন্দা"],
      [/\bLalbagh\b/gi, "লালবাগ"],
      [/\bArmanitola\b/gi, "আরমানিটোলা"],
      [/\bDhaka\b/gi, "ঢাকা"],
      [/\bCentral\b/gi, "কেন্দ্রীয়"],
      [/\bComplex\b/gi, "কমপ্লেক্স"],
      [/\bR\/A\b/gi, "আবাসিক এলাকা"],
      [/\bDOHS\b/gi, "ডিওএইচএস"],
      [/\bRoad\s+([0-9A-Za-z/-]+)/gi, (_, r) => `রোড ${toBnDigits(r)}`],
      [/\bSector\s+([0-9]+)/gi, (_, n) => `সেক্টর ${toBnDigits(n)}`],
      [/\bSection\s+([0-9]+)/gi, (_, n) => `সেকশন ${toBnDigits(n)}`],
      [/\bBlock\s+([A-Za-z0-9]+)/gi, (_, b) => `ব্লক ${b}`],
      [/\bJame\s+Mos(que|jid|jid|jid|jid)|Jame\s+Masjid\b/gi, "জামে মসজিদ"],
      [/\bMos(que|jid)|Masjid\b/gi, "মসজিদ"],
      [/\bMadrasa-Mosque|Madrasha-Mosque\b/gi, "মাদ্রাসা-মসজিদ"],
      [/\bMadrasha|Madrasa\b/gi, "মাদ্রাসা"],
      [/\bShahi\b/gi, "শাহী"],
      [/\bEast\b/gi, "পূর্ব"],
      [/\band\b/gi, "ও"],
      [/\s*\/\s*/g, " / "],
    ];

    let out = trimmed;
    for (const [re, bn] of phraseDict) {
      out = typeof bn === 'function' ? out.replace(re, bn as (...args: string[]) => string) : out.replace(re, bn);
    }

    // Final safety pass: transliterate any leftover English words to Bangla script
    const wordMap: Record<string, string> = {
      abdullahpur: "আব্দুল্লাহপুর",
      binat: "বিনত",
      lalmatia: "লালমাটিয়া",
      moddho: "মধ্য",
      mohammadia: "মোহাম্মাদিয়া",
      narikul: "নারিকেল",
      adabor: "আদাবর",
      adarsha: "আদর্শ",
      nagar: "নগর",
      agargaon: "আগারগাঁও",
      asad: "আসাদ",
      avenue: "অ্যাভিনিউ",
      azimpur: "আজিমপুর",
      dayera: "দায়রা",
      sharif: "শরীফ",
      aziz: "আজিজ",
      supermarket: "সুপার মার্কেট",
      babubazar: "বাবুবাজার",
      bailey: "বেইলি",
      baiting: "বাইতুল",
      huda: "হুদা",
      baitul: "বায়তুল",
      abedin: "আবেদীন",
      aman: "আমান",
      mojid: "মজিদ",
      mukarram: "মোকাররম",
      national: "জাতীয়",
      baitur: "বায়তুর",
      rauf: "রউফ",
      baitush: "বায়তুশ",
      sharf: "শরফ",
      bijoynagar: "বিজয়নগর",
      binot: "বিনত",
      bibi: "বিবি",
      bosila: "বসিলা",
      chawk: "চক",
      bazar: "বাজার",
      chawkbazar: "চকবাজার",
      university: "বিশ্ববিদ্যালয়",
      dhalpur: "ধলপুর",
      jakerin: "জাকেরিন",
      narikel: "নারিকেল",
      bagan: "বাগান",
      eidgah: "ঈদগাহ",
      dilkusha: "দিলকুশা",
      elephant: "এলিফ্যান্ট",
      gausul: "গাউসুল",
      azam: "আজম",
      geneva: "জেনেভা",
      camp: "ক্যাম্প",
      green: "গ্রিন",
      society: "সোসাইটি",
      hatirpool: "হাতিরপুল",
      high: "হাই",
      court: "কোর্ট",
      jamia: "জামিয়া",
      madania: "মাদানিয়া",
      jamuna: "যমুনা",
      future: "ফিউচার",
      park: "পার্ক",
      circuit: "সার্কিট",
      house: "হাউস",
      markaz: "মারকাজ",
      kalabagan: "কলাবাগান",
      kartalab: "কর্তালাব",
      khan: "খান",
      katabon: "কাঁটাবন",
      kazipara: "কাজীপাড়া",
      kazir: "কাজীর",
      dargha: "দরগা",
      mohammad: "মোহাম্মদ",
      mridha: "মৃধা",
      lake: "লেক",
      circus: "সার্কাস",
      staff: "স্টাফ",
      quarter: "কোয়ার্টার",
      fort: "কেল্লা",
      loyhartec: "লয়হারটেক",
      jannat: "জান্নাত",
      madina: "মদিনা",
      monawaah: "মনোয়ারা",
      malibagh: "মালিবাগ",
      jheelpar: "ঝিলপাড়",
      model: "মডেল",
      school: "স্কুল",
      masjid: "মসজিদ",
      al: "আল",
      mustafa: "মোস্তফা",
      an: "আন",
      nur: "নূর",
      ut: "উত",
      taqwa: "তাকওয়া",
      town: "টাউন",
      hall: "হল",
      mosjidul: "মসজিদুল",
      eqram: "একরাম",
      motijheel: "মতিঝিল",
      moynarbag: "ময়নারবাগ",
      musa: "মূসা",
      boro: "বড়",
      naya: "নয়া",
      nayabazar: "নয়াবাজার",
      niketan: "নিকেতন",
      nilkhet: "নীলক্ষেত",
      noorjahan: "নূরজাহান",
      pallabi: "পল্লবী",
      purana: "পুরানা",
      ramna: "রমনা",
      mazar: "মাজার",
      saidabad: "সায়েদাবাদ",
      rahmat: "রহমত",
      sat: "সাত",
      gambuj: "গম্বুজ",
      sayednogor: "সৈয়দনগর",
      segunbagicha: "সেগুনবাগিচা",
      shah: "শাহ",
      ali: "আলী",
      shrine: "মাজার",
      shahjadpur: "শাহজাদপুর",
      shantinagar: "শান্তিনগর",
      shewrapara: "শেওড়াপাড়া",
      shia: "শিয়া",
      siddheshwari: "সিদ্ধেশ্বরী",
      sitara: "সিতারা",
      begum: "বেগম",
      south: "দক্ষিণ",
      mugda: "মুগদা",
      star: "স্টার",
      tara: "তারা",
      sutikhal: "সুতিখাল",
      momen: "মোমেন",
      tajmahal: "তাজমহল",
      umme: "উম্মে",
      kulsum: "কুলসুম",
      azampur: "আজমপুর",
      diabari: "দিয়াবাড়ি",
      vatara: "ভাটারা",
      mor: "মোড়",
      wari: "ওয়ারী",
      block: "ব্লক",
      sector: "সেক্টর",
      section: "সেকশন",
      road: "রোড",
    };

    out = out.replace(/[A-Za-z]+/g, (w) => wordMap[w.toLowerCase()] ?? w);
    return toBnDigits(out);
  };

  const bnName = translatePart(name);
  const bnAddr = address ? translatePart(address) : "";
  return bnAddr ? `${bnName} — ${bnAddr}` : bnName;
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

  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
  const [signupMethod, setSignupMethod] = useState<'email' | 'phone'>('email');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);  const [claimOverrides, setClaimOverrides] = useState<Record<string, string>>({});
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

  const normalizeBdPhone = (raw: string) => {
    const digits = raw.replace(/[^\d+]/g, '');
    if (digits.startsWith('+880')) return digits;
    if (digits.startsWith('880')) return '+' + digits;
    if (digits.startsWith('01')) return '+880' + digits.slice(1);
    return digits.startsWith('+') ? digits : '+880' + digits;
  };

  const handleSendPhoneOtp = async () => {
    const normalized = normalizeBdPhone(phoneInput);
    if (!normalized || normalized.length < 12) {
      setErrorMsg(uiLang === 'bn' ? 'সঠিক মোবাইল নম্বর লিখুন (যেমন 01XXXXXXXXX)।' : 'Enter a valid mobile number (e.g. 01XXXXXXXXX).');
      return;
    }
    setSendingOtp(true);
    setErrorMsg('');
    setMessage('');
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: normalized,
        options: { shouldCreateUser: true },
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setOtpSent(true);
        setMessage(uiLang === 'bn' ? 'আপনার মোবাইলে ওটিপি (OTP) পাঠানো হয়েছে।' : 'OTP sent to your mobile phone.');
      }
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyPhoneOtpAndSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeBdPhone(phoneInput);
    setVerifyingOtp(true);
    setErrorMsg('');
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: normalized,
        token: otpCode.trim(),
        type: 'sms',
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      if (password.trim().length >= 6) {
        await supabase.auth.updateUser({ password: password.trim() });
      }
      if (data.user) {
        setUser(data.user);
        await fetchAssignedMosque(data.user.id);
      }
      setMessage(uiLang === 'bn' ? 'ফোন নম্বর যাচাই সম্পন্ন হয়েছে।' : 'Phone verified. Account ready.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handlePhonePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeBdPhone(phoneInput);
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/phone-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: normalized, password }),
      });
      const data = await res.json();
      if (!res.ok || !data?.email) {
        setErrorMsg(data?.error || (uiLang === 'bn' ? 'ফোন নম্বর বা পাসওয়ার্ড সঠিক নয়।' : 'Invalid phone number or password.'));
        return;
      }
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password,
      });
      if (error) {
        setErrorMsg(error.message);
      } else if (authData.user) {
        setUser(authData.user);
        await fetchAssignedMosque(authData.user.id);
      }
    } catch {
      setErrorMsg(uiLang === 'bn' ? 'লগইন করতে সমস্যা হয়েছে।' : 'Unable to complete phone login.');
    } finally {
      setLoading(false);
    }
  };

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
        setMessage('Account created! Check your email to confirm, then login.');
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

    const picked = mosqueList.find((m) => m.id === selectedMosqueId || m.name === selectedMosqueId || `${m.name} — ${m.address}` === selectedMosqueId || toBnMosqueLabel(m.name, m.address) === selectedMosqueId);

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
      window.localStorage.getItem("jf_lang") === "bn";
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
            <ArrowLeft className="w-3.5 h-3.5" /> {uiLang === 'bn' ? 'মূল পাতা' : 'Home'}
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
                {uiLang === 'bn' ? 'লগইন' : 'Login'}
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('signup'); setErrorMsg(''); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  authMode === 'signup' ? 'bg-white text-emerald-800 shadow-sm' : 'text-[#6b7280]'
                }`}
              >
                {uiLang === 'bn' ? 'কমিটি সাইন আপ' : 'Committee Sign Up'}
              </button>
            </div>

            <div className="flex items-center gap-2 text-emerald-800 font-bold text-lg">
              {authMode === 'login' ? <Lock className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
              {authMode === 'login' ? uiLang === 'bn' ? 'মসজিদ অ্যাডমিন লগইন' : 'Masjid Admin Login' : uiLang === 'bn' ? 'কমিটি অ্যাকাউন্ট তৈরি করুন' : 'Create Committee Account'}
            </div>
            <p className="text-sm text-[#6b7280]">
              {authMode === 'login'
                ? uiLang === 'bn' ? 'জামাতের সময়সূচি আপডেট করতে আপনার কমিটির ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।' : 'Sign in with your committee email and password to update Jamat timings.'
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

                {/* Login method toggle: Email vs Phone + Password */}
                {authMode === 'login' && (
                  <div className="flex gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => { setLoginMethod('email'); setErrorMsg(''); }}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                        loginMethod === 'email' ? 'bg-white text-emerald-800 shadow-sm' : 'text-[#6b7280]'
                      }`}
                    >
                      {uiLang === 'bn' ? 'ইমেইল ও পাসওয়ার্ড' : 'Email & Password'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setLoginMethod('phone'); setErrorMsg(''); }}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                        loginMethod === 'phone' ? 'bg-white text-emerald-800 shadow-sm' : 'text-[#6b7280]'
                      }`}
                    >
                      {uiLang === 'bn' ? 'ফোন নম্বর ও পাসওয়ার্ড' : 'Phone & Password'}
                    </button>
                  </div>
                )}

                {/* Sign up method toggle: Email vs Phone OTP */}
                {authMode === 'signup' && (
                  <div className="flex gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => { setSignupMethod('email'); setErrorMsg(''); setOtpSent(false); }}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                        signupMethod === 'email' ? 'bg-white text-emerald-800 shadow-sm' : 'text-[#6b7280]'
                      }`}
                    >
                      {uiLang === 'bn' ? 'ইমেইল সাইন আপ' : 'Email Sign Up'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSignupMethod('phone'); setErrorMsg(''); setOtpSent(false); }}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                        signupMethod === 'phone' ? 'bg-white text-emerald-800 shadow-sm' : 'text-[#6b7280]'
                      }`}
                    >
                      {uiLang === 'bn' ? 'ফোন OTP সাইন আপ' : 'Phone OTP Sign Up'}
                    </button>
                  </div>
                )}

                {/* Phone + Password Login panel */}
                {authMode === 'login' && loginMethod === 'phone' && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {uiLang === 'bn' ? 'মোবাইল নম্বর' : 'MOBILE NUMBER'}
                      </label>
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {uiLang === 'bn' ? 'পাসওয়ার্ড' : 'PASSWORD'}
                      </label>
                      <PasswordInput
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handlePhonePasswordLogin}
                      className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-[#1b4332] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                    >
                      {loading
                        ? (uiLang === 'bn' ? 'লগইন হচ্ছে...' : 'Logging in...')
                        : (uiLang === 'bn' ? 'ফোন দিয়ে লগইন' : 'Login with Phone')}
                    </button>
                  </div>
                )}

                {/* Phone + OTP Committee Sign Up panel */}
                {authMode === 'signup' && signupMethod === 'phone' && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {uiLang === 'bn' ? 'মোবাইল নম্বর' : 'MOBILE NUMBER'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="tel"
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <button
                          type="button"
                          disabled={sendingOtp}
                          onClick={handleSendPhoneOtp}
                          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap transition cursor-pointer disabled:opacity-60"
                        >
                          {sendingOtp
                            ? (uiLang === 'bn' ? 'পাঠানো হচ্ছে...' : 'Sending...')
                            : (uiLang === 'bn' ? 'OTP পাঠান' : 'Send OTP')}
                        </button>
                      </div>
                    </div>

                    {otpSent && (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {uiLang === 'bn' ? '৬-সংখ্যার OTP কোড' : '6-DIGIT OTP CODE'}
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="123456"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {uiLang === 'bn' ? 'পাসওয়ার্ড তৈরি করুন (ন্যূনতম ৬ অক্ষর)' : 'CREATE PASSWORD (MIN 6 CHARS)'}
                          </label>
                          <PasswordInput
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={verifyingOtp}
                          onClick={handleVerifyPhoneOtpAndSignup}
                          className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-[#1b4332] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                        >
                          {verifyingOtp
                            ? (uiLang === 'bn' ? 'যাচাই হচ্ছে...' : 'Verifying...')
                            : (uiLang === 'bn' ? 'OTP যাচাই ও অ্যাকাউন্ট তৈরি' : 'Verify OTP & Create Account')}
                        </button>
                      </>
                    )}
                  </div>
                )}

{((authMode === 'login' && loginMethod === 'email') || (authMode === 'signup' && signupMethod === 'email')) && (
  <div className="space-y-4">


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
              <PasswordInput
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
              {uiLang === 'bn' ? (authMode === 'login' ? '\u09b2\u0997\u0987\u09a8' : '\u0985\u09cd\u09af\u09be\u0995\u09be\u0989\u09a8\u09cd\u099f \u09a4\u09c8\u09b0\u09bf \u0995\u09b0\u09c1\u09a8') : (authMode === 'login' ? 'Login' : 'Create Account')}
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
              ? (typeof window !== "undefined" && window.localStorage.getItem("jf_lang") === "bn"
                  ? "রিসেট লিংক পাঠানো হচ্ছে..."
                  : "Sending reset link...")
              : (typeof window !== "undefined" && window.localStorage.getItem("jf_lang") === "bn"
                  ? "পাসওয়ার্ড ভুলে গেছেন?"
                  : "Forgot password?")}
          </button>
          {resetErr && <p className="text-xs text-red-600">{resetErr}</p>}
          {resetMsg && <p className="text-xs text-emerald-700">{resetMsg}</p>}
        </div>
        )}

  </div>
)}</form>
        ) : !mosque ? (
          pendingClaim ? (
            <div className="bg-white rounded-2xl border border-[#e8e2d9] border-t-2 border-t-[#b08968] shadow-sm p-6 text-center space-y-3">
              <Clock className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="font-bold text-slate-800">যাচাইকরণ প্রক্রিয়াধীন</p>
              <p className="text-sm text-[#6b7280]">
                <strong>{uiLang === 'bn' ? localizeMosqueName(pendingClaim.mosque_name, undefined, 'bn') : toEnglishDisplay(localizeMosqueName(pendingClaim.mosque_name, undefined, 'en'))}</strong> পরিচালনার জন্য আপনার অনুরোধটি জামাতফাইন্ডার টিম পর্যালোচনা করছে। যাচাই সম্পন্ন হলে আপনি এখান থেকে জামাতের সময়সূচি আপডেট করতে পারবেন।
              </p>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 px-4 py-2 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> {uiLang === 'bn' ? 'লগআউট' : 'Logout'}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleClaimSubmit}
              className="bg-white rounded-2xl border border-[#e8e2d9] border-t-2 border-t-[#b08968] shadow-sm shadow-sm p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-lg text-[#1b4332]">{uiLang === 'bn' ? 'মসজিদ অ্যাক্সেসের অনুরোধ' : 'Request Masjid Access'}</h2>
                  <p className="text-xs text-[#6b7280] mt-0.5">
                    লগইন করা হয়েছে: <strong>{user.email}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#6b7280] hover:text-red-600 px-2.5 py-1.5 rounded-lg border border-[#e8e2d9] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> {uiLang === 'bn' ? 'লগআউট' : 'Logout'}
                </button>
              </div>

              {errorMsg && (
                <div className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-200">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1f2937] uppercase mb-1">
                  {uiLang === 'bn' ? 'আপনার মসজিদ নির্বাচন করুন' : 'Select Your Masjid'}
                </label>
                <input
                  type="text"
                  list="mosque-options"
                  required
                  value={selectedMosqueId}
                  onChange={(e) => setSelectedMosqueId(e.target.value)}
                  placeholder={uiLang === 'bn' ? 'মসজিদের নাম লিখুন বা তালিকা থেকে নির্বাচন করুন...' : 'Type or select a Masjid name...'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <datalist id="mosque-options">
                  {mosqueList.map((m) => (
                    <option
                      key={m.id}
                      value={uiLang === 'bn' ? toBnMosqueLabel(m.name, m.address) : `${m.name} — ${m.address}`}
                    />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1f2937] uppercase mb-1">
                  {uiLang === 'bn' ? 'আপনার নাম ও পদবি' : 'Your Name & Role'}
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
                  {uiLang === 'bn' ? 'ফোন / হোয়াটসঅ্যাপ নম্বর' : 'Phone / WhatsApp Number'}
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
                  {uiLang === 'bn' ? 'নির্ধারিত মসজিদ' : 'Assigned Masjid'}
                </span>
                <h2 className="text-xl font-bold text-[#1b4332] mt-1.5">{uiLang === 'bn' ? localizeMosqueName(mosque.name, mosque.name_bn, 'bn') : toEnglishDisplay(localizeMosqueName(mosque.name, mosque.name_bn, 'en'))}</h2>
                <p className="text-xs text-[#6b7280]">{uiLang === 'bn' ? mosque.address : toEnglishDisplay(mosque.address)}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 text-xs text-[#6b7280] hover:text-red-600 px-2.5 py-1.5 rounded-lg border border-[#e8e2d9] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> {uiLang === 'bn' ? 'লগআউট' : 'Logout'}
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
                  {uiLang === 'bn' ? (
                  <div className="group flex w-full min-w-0 items-center justify-between rounded-full border border-slate-200/90 bg-white px-3.5 py-2 text-emerald-950 shadow-xs transition focus-within:border-emerald-700/50 focus-within:ring-2 focus-within:ring-emerald-900/10">
  {(() => {
                      const raw = (mosque as any)[field.key]?.slice(0, 5) || '' || "00:00";
                      const [hStr, mStr] = raw.split(":");
                      const h24 = Number.isNaN(Number(hStr)) ? 0 : Number(hStr);
                      const period = h24 >= 12 ? "PM" : "AM";
                      const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
                      const minute = (mStr || "00").slice(0, 2);
                      const toBn = (s: string) => s.replace(/\d/g, (d: string) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
                      const commit = (nh12: number, nm: string, np: "AM" | "PM") => {
                        let nh24 = nh12 % 12;
                        if (np === "PM") nh24 += 12;
                        const hhmm = `${String(nh24).padStart(2, "0")}:${nm.padStart(2, "0")}`;
                        const syntheticEvent = { target: { value: hhmm } } as React.ChangeEvent<HTMLInputElement>;
                        ((e) =>
                      setMosque({ ...mosque, [field.key]: e.target.value + ':00' }))(syntheticEvent);
                      };
                      return (
      <div className="flex w-full min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          <select
            aria-label="Hour"
            value={h12}
            onChange={(e) => commit(Number(e.target.value), minute, period as "AM" | "PM")}
            style={{ backgroundImage: "url(data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 20 20' fill='none'%3E%3Cpath d='M5 7.5L10 12.5L15 7.5' stroke='%23064e3b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E)", backgroundPosition: "right 0.35rem center", backgroundSize: "0.75rem 0.75rem" }}
            className="h-9 w-[3.35rem] shrink-0 appearance-none rounded-lg bg-no-repeat pl-2 pr-5 text-center text-[15px] font-semibold tabular-nums text-emerald-950 outline-none transition hover:bg-emerald-50/70 focus:bg-emerald-50"
          >
            {[12,1,2,3,4,5,6,7,8,9,10,11].map((h) => <option key={h} value={h}>{toBn(String(h).padStart(2, "0"))}</option>)}
          </select>
          <span className="select-none px-0.5 text-[15px] font-semibold text-emerald-900/55">:</span>
          <select
            aria-label="Minute"
            value={minute}
            onChange={(e) => commit(h12, e.target.value, period as "AM" | "PM")}
            style={{ backgroundImage: "url(data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 20 20' fill='none'%3E%3Cpath d='M5 7.5L10 12.5L15 7.5' stroke='%23064e3b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E)", backgroundPosition: "right 0.35rem center", backgroundSize: "0.75rem 0.75rem" }}
            className="h-9 w-[3.35rem] shrink-0 appearance-none rounded-lg bg-no-repeat pl-2 pr-5 text-center text-[15px] font-semibold tabular-nums text-emerald-950 outline-none transition hover:bg-emerald-50/70 focus:bg-emerald-50"
          >
            {Array.from({length: 60}, (_, n) => String(n).padStart(2, "0")).map((mm) => <option key={mm} value={mm}>{toBn(mm)}</option>)}
          </select>
        </div>
        <div className="h-5 w-px shrink-0 bg-slate-200" aria-hidden="true" />
        <select
          aria-label="Period"
          value={period}
          onChange={(e) => commit(h12, minute, e.target.value as "AM" | "PM")}
          style={{ backgroundImage: "url(data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 20 20' fill='none'%3E%3Cpath d='M5 7.5L10 12.5L15 7.5' stroke='%23064e3b' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E)", backgroundPosition: "right 0.45rem center", backgroundSize: "0.75rem 0.75rem" }}
          className="h-9 shrink-0 appearance-none rounded-full bg-emerald-50/80 bg-no-repeat pl-3 pr-6 text-[13px] font-semibold tracking-wide text-emerald-900 outline-none transition hover:bg-emerald-100/80 focus:bg-emerald-100"
        >
          <option value="AM">পূর্বাহ্ণ</option>
          <option value="PM">অপরাহ্ণ</option>
        </select>
      </div>
    );
  })()}
</div>
                  ) : (
                    <input
                    type="time"
                    required
                    value={(mosque as any)[field.key]?.slice(0, 5) || ''}
                    onChange={(e) =>
                      setMosque({ ...mosque, [field.key]: e.target.value + ':00' })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  )}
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
                {uiLang === 'bn' ? 'শীতাতপ নিয়ন্ত্রিত (AC)' : 'Air Conditioned (AC)'}
              </label>
                {[{ key: 'has_wudu', label: uiLang === 'bn' ? uiLang === 'bn' ? 'অজুখানা' : 'Wudu Area' : 'Wudu Area' },{ key: 'has_parking', label: 'Parking' },{ key: 'women_prayer_space', label: uiLang === 'bn' ? 'মহিলাদের নামাজের জায়গা' : "Women's Prayer Space" },{ key: 'wheelchair_accessible', label: uiLang === 'bn' ? 'হুইলচেয়ার সুবিধা' : 'Wheelchair Access' },{ key: 'has_lift', label: uiLang === 'bn' ? uiLang === 'bn' ? 'লিফট' : 'Elevator' : 'Elevator' },].map((item) => (<label key={item.key} className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer"><input type="checkbox" checked={Boolean((mosque as any)[item.key])} onChange={(e) => setMosque({ ...mosque, [item.key]: e.target.checked })} className="h-4 w-4 rounded border-zinc-300 text-[#1b4332] focus:ring-emerald-600" />{item.label}</label>))}



              <label className="flex items-center gap-2 text-sm text-[#1f2937] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(mosque.has_washroom)}
                  onChange={(e) => setMosque({ ...mosque, has_washroom: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                {uiLang === 'bn' ? 'ওয়াশরুম' : 'Washroom'}
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-[#1b4332] hover:bg-[#143326] text-white font-semibold py-3 rounded-xl text-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? (uiLang === 'bn' ? 'সংরক্ষণ ও প্রকাশ হচ্ছে জামাতের সময়সূচি...' : 'Save & Publish Jamat Timings') : (uiLang === 'bn' ? 'সংরক্ষণ ও প্রকাশ করুন জামাতের সময়সূচি' : 'Save & Publish Jamat Timings')}
            </button>
          </form>
        )}
      {mosque && <AdminExtras mosque={mosque} onMosqueUpdated={(updated) => setMosque(updated)} />}
      
          
      </main>
    </div>
      </>
  );
}
