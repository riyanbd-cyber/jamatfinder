'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import type { Lang } from '@/lib/useLang';

type Claim = {
  id: string;
  user_email: string;
  committee_name: string | null;
  phone: string | null;
  custom_mosque_name: string | null;
  mosques: { name: string } | null;
};

/** Waiting mosque claims. The database only answers the site owner, so nobody else sees this. */
export default function ClaimReview({ lang, onReviewed }: { lang: Lang; onReviewed?: () => void }) {
  const bn = lang === 'bn';
  const [claims, setClaims] = useState<Claim[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data: isOwner } = await supabase.rpc('is_site_owner');
    if (!isOwner) return;
    const { data } = await supabase
      .from('mosque_claims')
      .select('id, user_email, committee_name, phone, custom_mosque_name, mosques(name)')
      .eq('status', 'pending')
      .order('created_at');
    setClaims((data as unknown as Claim[]) ?? []);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request finishes
    load();
  }, [load]);

  async function review(id: string, approve: boolean) {
    setBusy(true);
    setError('');
    const { error } = await supabase.rpc('review_mosque_claim', { claim_id: id, approve });
    if (error)
      setError(
        /already has a manager/.test(error.message)
          ? bn ? 'এই মসজিদের দায়িত্বে আগে থেকেই একজন আছেন।' : 'This mosque already has a manager.'
          : /to the list first/.test(error.message)
            ? bn ? 'মসজিদটি এখনো তালিকায় নেই।' : 'This mosque is not in the list yet.'
            : errorText(error, lang)
      );
    else onReviewed?.();
    await load();
    setBusy(false);
  }

  if (!claims) return null;
  return (
    <section className="rounded-2xl border border-[#e8e2d9] bg-white p-5">
      <h2 className="font-bold text-[#1b4332]">{bn ? 'মসজিদের দায়িত্ব নেওয়ার আবেদন' : 'Requests to manage a mosque'}</h2>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      {claims.length === 0 && <p className="mt-2 text-sm text-[#6b7280]">{bn ? 'কোনো আবেদন বাকি নেই।' : 'No requests waiting.'}</p>}
      <ul className="mt-3 space-y-3">
        {claims.map((c) => (
          <li key={c.id} className="rounded-xl bg-[#faf8f5] p-4 text-sm">
            <p className="font-semibold">{c.mosques?.name ?? c.custom_mosque_name}</p>
            <p className="text-[#4b5563]">{c.committee_name} · {c.phone}</p>
            <p className="text-[#6b7280]">{c.user_email}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" disabled={busy} onClick={() => review(c.id, true)} className="cursor-pointer rounded-lg bg-[#1b4332] px-4 py-2 font-semibold text-white disabled:opacity-60">
                {bn ? 'অনুমোদন' : 'Approve'}
              </button>
              <button type="button" disabled={busy} onClick={() => review(c.id, false)} className="cursor-pointer rounded-lg border border-[#d8cbb8] px-4 py-2 font-semibold disabled:opacity-60">
                {bn ? 'বাতিল' : 'Reject'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
