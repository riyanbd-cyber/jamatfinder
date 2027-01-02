'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useLang } from '@/lib/useLang';
import PageTop from '@/components/PageTop';
import VisitForm from '@/components/visit/VisitForm';
import VisitList, { type Visit } from '@/components/visit/VisitList';
import type { MosqueRow } from '@/components/committee/Dashboard';
import { mainButton } from '@/components/committee/ui';

type State = 'loading' | 'notOwner' | 'failed' | 'ready';

export default function VisitPage() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [state, setState] = useState<State>('loading');
  const [mosques, setMosques] = useState<MosqueRow[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);

  const load = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return setState('notOwner');
    const owner = await supabase.rpc('is_site_owner');
    if (owner.error) return setState('failed');
    if (!owner.data) return setState('notOwner');
    const [list, past] = await Promise.all([
      supabase.from('mosques').select('*').order('name'),
      supabase.from('mosque_visits').select('*, mosques(name, area)').order('created_at', { ascending: false }),
    ]);
    if (list.error || past.error) return setState('failed');
    setMosques(list.data);
    setVisits(past.data as unknown as Visit[]);
    setState('ready');
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request finishes
    load();
  }, [load]);

  return (
    <div className="min-h-screen">
      <PageTop back={bn ? 'আপনার পাতা' : 'Your page'} href="/admin">
        <h1 className="pt-2 text-[28px] font-bold">{bn ? 'মসজিদ পরিদর্শন' : 'Mosque visit'}</h1>
      </PageTop>
      <main className="mx-auto max-w-3xl space-y-4 px-4 pb-10 pt-2">
        {state === 'loading' && <p className="py-12 text-center text-[#6b5145]">{bn ? 'তথ্য আসছে...' : 'Loading...'}</p>}
        {state === 'failed' && <p role="alert">{bn ? 'তথ্য আনা যায়নি। ইন্টারনেট দেখে পাতাটি আবার খুলুন।' : 'Could not load this page. Check your internet and refresh.'}</p>}
        {state === 'notOwner' && (
          <div className="space-y-4 py-8 text-center">
            <p>{bn ? 'এই পাতা শুধু ওয়েবসাইটের মালিকের জন্য।' : 'This page is only for the website owner.'}</p>
            <Link href="/admin" className={mainButton}>{bn ? 'লগইন করুন' : 'Log in'}</Link>
          </div>
        )}
        {state === 'ready' && (
          <>
            <VisitForm lang={lang} mosques={mosques} onSaved={load} />
            <VisitList lang={lang} visits={visits} onChanged={load} />
          </>
        )}
      </main>
    </div>
  );
}
