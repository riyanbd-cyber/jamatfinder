'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { confirmedInMonth, monthName, peopleGave, thisMonth, type Donation } from '@/lib/donations';
import { localizeMosqueName } from '@/lib/bnMosque';
import { taka } from '@/lib/mosqueInfo';
import type { Lang } from '@/lib/useLang';

/** This month's confirmed donations for every mosque. Only the site owner sees it. */
export default function OwnerDonations({ lang, mosques }: { lang: Lang; mosques: { id: string; name: string }[] }) {
  const bn = lang === 'bn';
  const [rows, setRows] = useState<Donation[] | null>(null);
  const month = thisMonth();
  useEffect(() => {
    let active = true;
    confirmedInMonth(month).then((r) => active && !r.error && setRows(r.rows));
    return () => {
      active = false;
    };
  }, [month]);

  if (!rows) return null;
  const list = mosques
    .map((m) => {
      const own = rows.filter((r) => r.mosque_id === m.id);
      return { ...m, count: own.length, total: own.reduce((sum, r) => sum + r.amount, 0) };
    })
    .filter((m) => m.count > 0)
    .sort((a, b) => b.total - a.total);
  return (
    <section className="rounded-2xl border border-[#e8d9c2] bg-white p-5">
      <h2 className="font-bold text-[#173f4a]">{bn ? 'জামাত ফাইন্ডারের মাধ্যমে দান' : 'Donations through Jamat Finder'} · {monthName(month, lang)}</h2>
      {list.length === 0 && <p className="mt-2 text-sm text-[#6b5145]">{bn ? 'এই মাসে এখনো কোনো নিশ্চিত দান নেই।' : 'No confirmed donations this month yet.'}</p>}
      <ul className="mt-2 divide-y divide-[#e8d9c2]">
        {list.map((m) => (
          <li key={m.id}>
            <Link href={`/mosque/${m.id}/report`} className="flex items-center justify-between gap-3 py-3">
              <span className="font-semibold underline underline-offset-2">{localizeMosqueName(m.name, undefined, lang)}</span>
              <span className="shrink-0 text-sm">{taka(m.total, lang)} · {peopleGave(m.count, lang)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
