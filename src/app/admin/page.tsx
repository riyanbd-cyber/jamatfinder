'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLang } from '@/lib/useLang';
import { localizeMosqueName } from '@/lib/bnMosque';
import LanguageToggle from '@/components/LanguageToggle';
import ClaimReview from '@/components/ClaimReview';
import OwnerDonations from '@/components/OwnerDonations';
import AuthPanel from '@/components/committee/AuthPanel';
import ClaimForm from '@/components/committee/ClaimForm';
import Dashboard, { type MosqueRow } from '@/components/committee/Dashboard';
import { Field, inputClass } from '@/components/committee/ui';

export default function CommitteePage() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [mosques, setMosques] = useState<MosqueRow[] | null>(null);
  const [owner, setOwner] = useState(false);
  const [chosen, setChosen] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // Keep the same object when only the token was refreshed, so open forms are not reset.
      setUser((old) => (old && old.id === session?.user.id ? old : session?.user ?? null));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const load = useCallback(async (userId: string) => {
    const [mine, isOwner] = await Promise.all([
      supabase.from('mosques').select('*').eq('admin_user_id', userId).order('name'),
      supabase.rpc('is_site_owner'),
    ]);
    if (mine.error) return setFailed(true);
    let list: MosqueRow[] = mine.data;
    if (isOwner.data) {
      const all = await supabase.from('mosques').select('*').order('name');
      // Until database change 002 is in place, the owner can only save mosques they manage.
      if (all.data?.[0] && 'bkash_name' in all.data[0]) list = all.data;
    }
    setOwner(Boolean(isOwner.data));
    setMosques(list);
    setChosen((old) => old || (list.length === 1 ? list[0].id : ''));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request finishes
    if (user) load(user.id);
  }, [user, load]);

  async function logout() {
    await supabase.auth.signOut({ scope: 'local' });
    setMosques(null);
    setOwner(false);
    setChosen('');
  }

  const mosque = mosques?.find((m) => m.id === chosen);

  return (
    <div className="min-h-screen bg-[#faf6ef] text-[#1f2937]">
      <header className="medina-pattern text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4">
          <Link href="/" className="inline-flex items-center gap-1.5 py-2 text-sm font-medium">
            <ArrowLeft className="h-4 w-4" /> {bn ? 'মূল পাতা' : 'Home'}
          </Link>
          <div className="flex items-center gap-3">
            {user && (
              <button type="button" onClick={logout} className="cursor-pointer py-2 text-sm font-medium underline underline-offset-2">
                {bn ? 'লগআউট' : 'Log out'}
              </button>
            )}
            <LanguageToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        {user === null && <AuthPanel lang={lang} />}
        {failed && <p role="alert">{bn ? 'তথ্য আনা যায়নি। ইন্টারনেট দেখে পাতাটি আবার খুলুন।' : 'Could not load your mosque. Check your internet and refresh the page.'}</p>}
        {(user === undefined || (user && !mosques && !failed)) && <p className="py-12 text-center text-[#6b7280]">{bn ? 'তথ্য আসছে...' : 'Loading...'}</p>}
        {user && owner && <ClaimReview lang={lang} onReviewed={() => load(user.id)} />}
        {user && owner && mosques && <OwnerDonations lang={lang} mosques={mosques as { id: string; name: string }[]} />}
        {user && mosques && mosques.length > 1 && (
          <Field label={bn ? 'কোন মসজিদ হালনাগাদ করবেন?' : 'Which mosque do you want to update?'}>
            <select value={chosen} onChange={(e) => setChosen(e.target.value)} className={inputClass}>
              <option value="">{bn ? 'বেছে নিন' : 'Choose'}</option>
              {mosques.map((m) => (
                <option key={m.id} value={m.id}>
                  {localizeMosqueName(m.name, undefined, lang)} · {localizeMosqueName(m.area, undefined, lang)}
                </option>
              ))}
            </select>
          </Field>
        )}
        {mosque && (
          <Dashboard key={mosque.id} mosque={mosque} lang={lang} onChange={(row) => setMosques((list) => list!.map((m) => (m.id === row.id ? row : m)))} />
        )}
        {user && mosques?.length === 0 && !owner && <ClaimForm user={user} lang={lang} />}
      </main>
    </div>
  );
}
