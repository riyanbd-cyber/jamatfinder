'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { methodName, recentDonations, type Donation } from '@/lib/donations';
import { formatDay, taka } from '@/lib/mosqueInfo';
import type { TabProps } from './Dashboard';
import { NoteBox, Section, mainButton, plainButton, type Note } from './ui';

const COPY = {
  en: {
    waiting: 'Donations to check', hint: 'Look for each transaction ID in your own account. The reference should say JF. Confirm only the payments you can see there.', none: 'Nothing to check right now.',
    yes: 'Money received', no: 'Not found', done: 'Confirmed donations', doneHint: 'The latest 20. Each one is added to its project total by itself.', noneDone: 'No confirmed donations yet.',
    missing: 'Not found', undo: 'Undo', anon: 'Anonymous donor', general: 'General donation', report: 'Monthly report', saved: 'Saved.', trx: 'Transaction ID',
  },
  bn: {
    waiting: 'যে দানগুলো মিলিয়ে দেখতে হবে', hint: 'প্রতিটি ট্রানজেকশন আইডি নিজেদের হিসাবে খুঁজুন। রেফারেন্সে JF লেখা থাকার কথা। সেখানে টাকা দেখলে তবেই নিশ্চিত করুন।', none: 'এখন মিলিয়ে দেখার কিছু নেই।',
    yes: 'টাকা পেয়েছি', no: 'পাওয়া যায়নি', done: 'নিশ্চিত হওয়া দান', doneHint: 'সর্বশেষ ২০টি। প্রতিটি দান নিজে থেকেই কাজের মোট টাকায় যোগ হয়।', noneDone: 'এখনো কোনো দান নিশ্চিত হয়নি।',
    missing: 'পাওয়া যায়নি', undo: 'ফিরিয়ে নিন', anon: 'নাম প্রকাশে অনিচ্ছুক', general: 'সাধারণ দান', report: 'মাসিক প্রতিবেদন', saved: 'সংরক্ষণ হয়েছে।', trx: 'ট্রানজেকশন আইডি',
  },
};

export default function RecordsTab({ mosque, lang }: TabProps) {
  const t = COPY[lang];
  const [lists, setLists] = useState<Record<Donation['status'], Donation[]> | null>(null);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  const load = useCallback(async () => {
    const [pending, confirmed, rejected, works] = await Promise.all([
      recentDonations(mosque.id, 'pending', 100),
      recentDonations(mosque.id, 'confirmed', 20),
      recentDonations(mosque.id, 'rejected', 20),
      supabase.from('mosque_works').select('id, title').eq('mosque_id', mosque.id),
    ]);
    const error = pending.error || confirmed.error || rejected.error;
    if (error) return setNote({ ok: false, text: errorText(error, lang) });
    setTitles(Object.fromEntries((works.data ?? []).map((w) => [w.id, w.title])));
    setLists({ pending: pending.rows, confirmed: confirmed.rows, rejected: rejected.rows });
  }, [mosque.id, lang]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request finishes
    load();
  }, [load]);

  async function review(id: string, verdict: Donation['status']) {
    setBusy(true);
    const { error } = await supabase.rpc('review_donation', { donation: id, verdict });
    setNote(error ? { ok: false, text: errorText(error, lang) } : { ok: true, text: t.saved });
    await load();
    setBusy(false);
  }

  const row = (d: Donation) => (
    <li key={d.id} className="rounded-xl bg-[#fbf5ea] p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-lg font-bold">{taka(d.amount, lang)}</p>
        <p className="text-sm text-[#6b5145]">{formatDay(d.created_at, lang)}</p>
      </div>
      <p className="text-sm">{(d.work_id && titles[d.work_id]) || t.general} · {d.donor_name ?? t.anon}</p>
      <p className="mt-1 break-all text-sm">{methodName(d.method, lang)} · {t.trx}: <strong>{d.trx_id}</strong></p>
      <div className="mt-3 flex flex-wrap gap-2">
        {d.status === 'pending' ? (
          <>
            <button type="button" disabled={busy} onClick={() => review(d.id, 'confirmed')} className={mainButton}>{t.yes}</button>
            <button type="button" disabled={busy} onClick={() => review(d.id, 'rejected')} className={plainButton}>{t.no}</button>
          </>
        ) : (
          <button type="button" disabled={busy} onClick={() => review(d.id, 'pending')} className="cursor-pointer py-1 text-sm font-semibold underline underline-offset-2">{t.undo}</button>
        )}
      </div>
    </li>
  );

  return (
    <>
      <Section title={t.waiting} hint={t.hint}>
        <NoteBox note={note} />
        {lists && (lists.pending.length ? <ul className="space-y-3">{lists.pending.map(row)}</ul> : <p className="text-sm text-[#6b5145]">{t.none}</p>)}
      </Section>
      <Section title={t.done} hint={t.doneHint}>
        <Link href={`/mosque/${mosque.id}/report`} className={plainButton}>{t.report}</Link>
        {lists && (lists.confirmed.length ? <ul className="space-y-3">{lists.confirmed.map(row)}</ul> : <p className="text-sm text-[#6b5145]">{t.noneDone}</p>)}
      </Section>
      {lists && lists.rejected.length > 0 && <Section title={t.missing}><ul className="space-y-3">{lists.rejected.map(row)}</ul></Section>}
    </>
  );
}
