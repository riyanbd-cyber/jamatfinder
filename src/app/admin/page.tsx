'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { ArrowLeft, ClipboardList } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLang } from '@/lib/useLang';
import { localizeMosqueName } from '@/lib/bnMosque';
import LanguageToggle from '@/components/LanguageToggle';
import MosqueScene from '@/components/MosqueScene';
import PageTop from '@/components/PageTop';
import { SKIES, skyAbovePaper } from '@/lib/sky';
import ClaimReview from '@/components/ClaimReview';
import OwnerDonations from '@/components/OwnerDonations';
import AuthPanel from '@/components/committee/AuthPanel';
import ClaimForm from '@/components/committee/ClaimForm';
import Dashboard, { type MosqueRow } from '@/components/committee/Dashboard';
import { VISIT_DRAFT } from '@/lib/visits';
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
    // The visit form links here with the mosque that was just saved.
    const wanted = new URLSearchParams(window.location.search).get('mosque');
    setChosen((old) => (list.some((m) => m.id === wanted) ? wanted! : old || (list.length === 1 ? list[0].id : '')));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request finishes
    if (user) load(user.id);
  }, [user, load]);

  async function logout() {
    await supabase.auth.signOut({ scope: 'local' });
    localStorage.removeItem(VISIT_DRAFT);
    setMosques(null);
    setOwner(false);
    setChosen('');
  }

  const mosque = mosques?.find((m) => m.id === chosen);

  return (
    <div className="min-h-screen">
      {user === null ? (
        <header style={{ background: skyAbovePaper(SKIES.asr_jamat), color: SKIES.asr_jamat.ink }} className="overflow-hidden">
          <div className="mx-auto max-w-3xl px-5 pt-2">
            <div className="flex items-center justify-between">
              <Link href="/" className="inline-flex min-h-11 items-center gap-2 font-semibold"><ArrowLeft className="h-5 w-5" /> {bn ? 'মূল পাতা' : 'Home'}</Link>
              <LanguageToggle />
            </div>
            <h1 className="pt-2 text-[34px] font-bold sm:text-center sm:text-5xl">{bn ? 'আপনার মসজিদ, আপনার হাতে' : 'Your mosque, in your hands'}</h1>
            <p className="mt-1 sm:text-center">{bn ? 'জামাতের সময়, নোটিশ ও দানের তথ্য নিজেরাই হালনাগাদ করুন।' : 'Keep your jamaat times, notices and donation details up to date.'}</p>
          </div>
          <MosqueScene sky={SKIES.asr_jamat} className="sm:h-60" />
        </header>
      ) : (
        <PageTop
          back={bn ? 'মূল পাতা' : 'Home'}
          extra={user && (
            <button type="button" onClick={logout} className="min-h-11 cursor-pointer px-2 font-semibold underline-offset-4 hover:underline">
              {bn ? 'লগআউট' : 'Log out'}
            </button>
          )}
        />
      )}
      <main className="mx-auto max-w-3xl space-y-4 px-4 pb-10 pt-2">
        {user === null && <AuthPanel lang={lang} />}
        {failed && <p role="alert">{bn ? 'তথ্য আনা যায়নি। ইন্টারনেট দেখে পাতাটি আবার খুলুন।' : 'Could not load your mosque. Check your internet and refresh the page.'}</p>}
        {(user === undefined || (user && !mosques && !failed)) && <p className="py-12 text-center text-[#6b5145]">{bn ? 'তথ্য আসছে...' : 'Loading...'}</p>}
        {user && owner && (
          <Link href="/admin/visit" className="flex items-center gap-4 rounded-[18px] bg-[#173f4a] p-5 text-[#fff9ee]">
            <ClipboardList className="h-7 w-7 shrink-0" />
            <span>
              <span className="block text-lg font-bold">{bn ? 'মসজিদ পরিদর্শন' : 'Mosque visits'}</span>
              <span className="block text-sm">{bn ? 'মসজিদে বসেই সময়, ছবি ও অবস্থান যোগ করুন' : 'Add times, a photo and the location while you are there'}</span>
            </span>
          </Link>
        )}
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
