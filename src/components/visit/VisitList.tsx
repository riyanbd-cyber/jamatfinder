'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { localizeMosqueName } from '@/lib/bnMosque';
import { formatDay, num } from '@/lib/mosqueInfo';
import { dhakaDay } from '@/lib/visits';
import type { Lang } from '@/lib/useLang';
import { NoteBox, RemoveButton, Section, plainButton, type Note } from '@/components/committee/ui';

export type Visit = {
  id: string; mosque_id: string; agreed: boolean; contact_name: string | null; contact_role: string | null; contact_phone: string | null;
  contact_email: string | null; updates_self: boolean; notes: string | null; check_again_on: string | null; created_at: string;
  mosques: { name: string; area: string } | null;
};

const COPY = {
  en: {
    title: 'Mosques you have visited', hint: 'Only you can see this list.', none: 'No visits saved yet.', agreed: 'Agreed', waiting: 'Not agreed yet',
    visited: 'Visited', again: 'Ask again about the times on', due: 'Time to ask again', self: 'They will update the times themselves', help: 'They need your help to update the times',
    call: 'Call', open: 'Update', removed: 'The visit record was removed. The mosque page did not change.',
  },
  bn: {
    title: 'যেসব মসজিদে গিয়েছেন', hint: 'এই তালিকা শুধু আপনি দেখতে পান।', none: 'এখনো কোনো পরিদর্শন সংরক্ষণ করা হয়নি।', agreed: 'সম্মতি দিয়েছেন', waiting: 'এখনো সম্মতি দেননি',
    visited: 'গিয়েছেন', again: 'আবার সময় জেনে নেবেন', due: 'আবার খোঁজ নেওয়ার সময় হয়েছে', self: 'তাঁরা নিজেরাই সময় হালনাগাদ করবেন', help: 'সময় হালনাগাদে আপনার সাহায্য লাগবে',
    call: 'ফোন করুন', open: 'হালনাগাদ', removed: 'পরিদর্শনের তথ্য মুছে ফেলা হয়েছে। মসজিদের পাতা বদলায়নি।',
  },
};

export default function VisitList({ lang, visits, onChanged }: { lang: Lang; visits: Visit[]; onChanged: () => Promise<unknown> }) {
  const t = COPY[lang];
  const [note, setNote] = useState<Note>(null);
  const today = dhakaDay();
  // Newest visit of each mosque, with the ones to ask again first.
  const latest = visits
    .filter((v, i) => visits.findIndex((x) => x.mosque_id === v.mosque_id) === i)
    .sort((a, b) => (a.check_again_on ?? '9999').localeCompare(b.check_again_on ?? '9999'));

  async function remove(mosqueId: string) {
    const { error } = await supabase.from('mosque_visits').delete().eq('mosque_id', mosqueId);
    setNote(error ? { ok: false, text: errorText(error, lang) } : { ok: true, text: t.removed });
    await onChanged();
  }

  return (
    <Section title={latest.length ? `${t.title} (${num(latest.length, lang)})` : t.title} hint={t.hint}>
      <NoteBox note={note} />
      {latest.length === 0 && <p className="text-sm text-[#6b5145]">{t.none}</p>}
      <ul className="divide-y divide-[#e8d9c2]">
        {latest.map((v) => {
          const due = v.check_again_on !== null && v.check_again_on <= today;
          return (
            <li key={v.id} className="space-y-1 py-4 text-sm first:pt-0">
              <p className="text-base font-bold">{localizeMosqueName(v.mosques?.name, undefined, lang)}</p>
              <p className="text-[#6b5145]">{v.agreed ? t.agreed : t.waiting} · {t.visited} {formatDay(v.created_at, lang)}</p>
              {due ? (
                <p className="inline-block rounded-lg bg-amber-100 px-2.5 py-1 font-semibold text-amber-950">{t.due}</p>
              ) : (
                v.check_again_on && <p>{t.again}: {formatDay(v.check_again_on, lang)}</p>
              )}
              {v.contact_name && <p className="break-words">{[v.contact_name, v.contact_role, v.contact_phone, v.contact_email].filter(Boolean).join(' · ')}</p>}
              {v.agreed && <p>{v.updates_self ? t.self : t.help}</p>}
              {v.notes && <p className="whitespace-pre-line break-words rounded-lg bg-[#fbf5ea] p-3">{v.notes}</p>}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {v.contact_phone && <a href={`tel:${v.contact_phone}`} className={plainButton}><Phone className="h-4 w-4" /> {t.call}</a>}
                <Link href={`/admin?mosque=${v.mosque_id}`} className={plainButton}>{t.open}</Link>
                <RemoveButton lang={lang} onRemove={() => remove(v.mosque_id)} />
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
