'use client';

import React, { useEffect, useState } from 'react';
import { num } from '@/lib/mosqueInfo';

export interface MosqueJamaatTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  jummah: string;
}

interface MosqueLedBoardProps {
  name: string;
  address?: string;
  courtesy?: string;
  lang?: 'bn' | 'en';
  timings: MosqueJamaatTimes;
}

const WEEKDAYS = [
  { day: 6, bn: 'শনি', en: 'SAT' },
  { day: 0, bn: 'রবি', en: 'SUN' },
  { day: 1, bn: 'সোম', en: 'MON' },
  { day: 2, bn: 'মঙ্গল', en: 'TUE' },
  { day: 3, bn: 'বুধ', en: 'WED' },
  { day: 4, bn: 'বৃহঃ', en: 'THU' },
  { day: 5, bn: 'শুক্র', en: 'FRI' },
];

export default function MosqueLedBoard({
  name,
  address,
  courtesy,
  lang = 'bn',
  timings,
}: MosqueLedBoardProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const h = now ? String(now.getHours() % 12 || 12).padStart(2, '0') : '12';
  const m = now ? String(now.getMinutes()).padStart(2, '0') : '00';
  const s = now ? String(now.getSeconds()).padStart(2, '0') : '00';

  const dd = now ? String(now.getDate()).padStart(2, '0') : '--';
  const mm = now ? String(now.getMonth() + 1).padStart(2, '0') : '--';
  const yy = now ? String(now.getFullYear()).slice(-2) : '--';
  const activeDay = now ? now.getDay() : -1;

  const rows = [
    { label: lang === 'bn' ? 'ফজর' : 'Fajr', ar: 'الفجر', time: timings.fajr },
    { label: lang === 'bn' ? 'যোহর' : 'Dhuhr', ar: 'الظهر', time: timings.dhuhr },
    { label: lang === 'bn' ? 'আসর' : 'Asr', ar: 'العصر', time: timings.asr },
    { label: lang === 'bn' ? 'মাগরিব' : 'Maghrib', ar: 'المغرب', time: timings.maghrib },
    { label: lang === 'bn' ? 'এশা' : 'Isha', ar: 'العشاء', time: timings.isha },
    { label: lang === 'bn' ? 'জুমা' : 'Jummah', ar: 'الجمعة', time: timings.jummah },
  ];

  return (
    <div className="w-full max-w-[420px] mx-auto bg-black border-[6px] border-zinc-800 rounded-md p-4 shadow-[0_0_24px_rgba(34,197,94,0.18)]">
      <div className="border-2 border-emerald-500 px-3 py-4 text-center">
        <div className="text-red-500 text-sm leading-snug drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]">
          بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
        </div>
        <div className="text-red-500 text-xs mb-3 drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]">
          لَا إِلٰهَ إِلَّا اللهُ مُحَمَّدٌ رَّسُوْلُ اللهِ
        </div>

        <h2 className="text-lime-400 text-xl font-bold leading-snug drop-shadow-[0_0_8px_rgba(163,230,53,0.5)]">
          {name}
        </h2>
        {address && (
          <p className="text-lime-400/90 text-sm font-medium mt-0.5 mb-3">
            {address}
          </p>
        )}

        <div className="font-mono text-red-500 text-4xl font-bold tracking-widest mb-3 drop-shadow-[0_0_12px_rgba(239,68,68,0.85)]">
          {num(h, lang)}:{num(m, lang)}
          <span className="text-xl ml-1.5">{num(s, lang)}</span>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs mb-2">
          <span className="text-red-500 font-semibold">
            {lang === 'bn' ? 'তারিখ' : 'DD'}
          </span>
          <span className="font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded">
            {num(dd, lang)}
          </span>
          <span className="text-red-500 font-semibold">
            {lang === 'bn' ? 'মাস' : 'MM'}
          </span>
          <span className="font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded">
            {num(mm, lang)}
          </span>
          <span className="text-red-500 font-semibold">
            {lang === 'bn' ? 'সাল' : 'YY'}
          </span>
          <span className="font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded">
            {num(yy, lang)}
          </span>
        </div>

        <div className="grid grid-cols-7 text-[11px] font-semibold border-b border-emerald-500/30 pb-1.5 mb-3">
          {WEEKDAYS.map((d) => (
            <span
              key={d.day}
              className={
                d.day === activeDay
                  ? 'text-red-500 font-bold drop-shadow-[0_0_8px_rgba(239,68,68,0.85)]'
                  : 'text-emerald-400/80'
              }
            >
              {lang === 'bn' ? d.bn : d.en}
            </span>
          ))}
        </div>

        <div className="text-lime-400 font-bold text-base mb-2.5">
          {lang === 'bn' ? 'নামাজের সময়সূচী' : 'Jamaat Schedule'}
        </div>

        <div className="space-y-2 mb-4">
          {rows.map((row) => (
            <div
              key={row.ar}
              className="grid grid-cols-[1fr_72px_1fr] items-center"
            >
              <span className="text-lime-400 text-lg font-bold text-left">
                {row.label}
              </span>
              <span className="border-2 border-red-500 text-red-500 text-xs font-bold py-0.5 rounded-sm">
                {row.ar}
              </span>
              <span className="text-emerald-400 text-lg font-bold text-right tabular-nums">
                {row.time}
              </span>
            </div>
          ))}
        </div>

        <div className="text-red-500 text-lg font-bold drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]">
          {lang === 'bn' ? 'মোবাইল ফোন বন্ধ রাখুন' : 'Please silence mobile phones'}
        </div>
        {courtesy && (
          <div className="text-lime-400/85 text-xs mt-1">
            {lang === 'bn' ? `সৌজন্যে: ${courtesy}` : `Courtesy: ${courtesy}`}
          </div>
        )}
      </div>
    </div>
  );
}
