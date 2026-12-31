'use client';

import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { localizeMosqueName } from '@/lib/bnMosque';
import { errorText } from '@/lib/errors';
import type { Lang } from '@/lib/useLang';
import { Field, NoteBox, Section, inputClass, mainButton, type Note } from './ui';

type Option = { id: string; name: string; area: string | null; address: string | null };
type Claim = { status: string; custom_mosque_name: string | null; mosques: { name: string } | null };

const COPY = {
  en: {
    waiting: 'We are checking your request', waitingHint: 'We may call you to confirm. When it is approved, your mosque page opens here.',
    rejected: 'Your last request was not approved. You can send a new one with the correct details.',
    title: 'Which mosque do you look after?', hint: 'We check each request so that nobody else can change your mosque page.',
    search: 'Find your mosque', type: 'Type the mosque name or area', missing: 'My mosque is not in the list', back: 'Choose from the list',
    name: 'Mosque name', area: 'Area and road', person: 'Your name and role', personEx: 'For example: Karim Uddin, Secretary',
    phone: 'Your phone number', send: 'Send request', sending: 'Sending...', change: 'Change', none: 'No mosque found with that name.',
  },
  bn: {
    waiting: 'আপনার আবেদন যাচাই করা হচ্ছে', waitingHint: 'নিশ্চিত হতে আমরা ফোন করতে পারি। অনুমোদন হলে আপনার মসজিদের পাতা এখানেই খুলবে।',
    rejected: 'আপনার আগের আবেদন অনুমোদন হয়নি। সঠিক তথ্য দিয়ে আবার আবেদন করতে পারেন।',
    title: 'আপনি কোন মসজিদের দায়িত্বে আছেন?', hint: 'অন্য কেউ যেন আপনার মসজিদের পাতা বদলাতে না পারে, তাই প্রতিটি আবেদন যাচাই করা হয়।',
    search: 'আপনার মসজিদ খুঁজুন', type: 'মসজিদের নাম বা এলাকা লিখুন', missing: 'তালিকায় আমার মসজিদ নেই', back: 'তালিকা থেকে বেছে নিন',
    name: 'মসজিদের নাম', area: 'এলাকা ও রাস্তা', person: 'আপনার নাম ও পদবি', personEx: 'যেমন: করিম উদ্দীন, সেক্রেটারি',
    phone: 'আপনার ফোন নম্বর', send: 'আবেদন পাঠান', sending: 'পাঠানো হচ্ছে...', change: 'বদলান', none: 'এই নামে কোনো মসজিদ পাওয়া যায়নি।',
  },
};

export default function ClaimForm({ user, lang }: { user: User; lang: Lang }) {
  const t = COPY[lang];
  const [options, setOptions] = useState<Option[]>([]);
  const [claim, setClaim] = useState<Claim | null | undefined>(undefined);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Option | null>(null);
  const [unlisted, setUnlisted] = useState(false);
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [person, setPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      supabase.from('mosque_claims').select('status, custom_mosque_name, mosques(name)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1),
      supabase.from('mosques').select('id, name, area, address').is('admin_user_id', null).order('name'),
    ]).then(([claims, mosques]) => {
      if (!active) return;
      const list = (mosques.data ?? []) as Option[];
      setOptions(list);
      setClaim(((claims.data?.[0] as unknown) as Claim) ?? null);
      const wanted = new URLSearchParams(window.location.search).get('mosqueId');
      setPicked(list.find((m) => m.id === wanted) ?? null);
    });
    return () => {
      active = false;
    };
  }, [user.id]);

  const label = (value?: string | null) => localizeMosqueName(value, undefined, lang);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!unlisted && !picked) return setNote({ ok: false, text: t.type });
    setBusy(true);
    setNote(null);
    const { error } = await supabase.from('mosque_claims').insert({
      user_id: user.id,
      user_email: user.email ?? '',
      committee_name: person.trim(),
      phone: phone.trim(),
      ...(unlisted ? { custom_mosque_name: name.trim(), custom_mosque_area: area.trim() } : { mosque_id: picked!.id }),
    });
    if (error) {
      setNote({ ok: false, text: errorText(error, lang) });
      setBusy(false);
      return;
    }
    const mosqueName = unlisted ? name.trim() : picked!.name;
    const { data } = await supabase.auth.getSession();
    // The request is already saved. The email only tells the owner sooner.
    await fetch('/api/notify-claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
      body: JSON.stringify({ mosqueName, committeeName: person.trim(), phone: phone.trim() }),
    }).catch(() => {});
    setClaim({ status: 'pending', custom_mosque_name: mosqueName, mosques: null });
    setBusy(false);
  }

  if (claim === undefined) return null;
  if (claim?.status === 'pending')
    return (
      <Section title={t.waiting} hint={t.waitingHint}>
        <p className="font-semibold">{label(claim.mosques?.name ?? claim.custom_mosque_name)}</p>
      </Section>
    );

  const q = query.trim().toLowerCase();
  const found = q
    ? options.filter((m) => [m.name, m.area, m.address, label(m.name), label(m.area), label(m.address)].some((v) => v?.toLowerCase().includes(q))).slice(0, 8)
    : [];

  return (
    <Section title={t.title} hint={t.hint}>
      {claim?.status === 'rejected' && <NoteBox note={{ ok: false, text: t.rejected }} />}
      <NoteBox note={note} />
      <form onSubmit={submit} className="space-y-4">
        {unlisted ? (
          <>
            <Field label={t.name}><input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></Field>
            <Field label={t.area}><input required maxLength={160} value={area} onChange={(e) => setArea(e.target.value)} className={inputClass} /></Field>
          </>
        ) : picked ? (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-[#e9f2ee] p-4">
            <div>
              <p className="font-semibold text-[#1b4332]">{label(picked.name)}</p>
              <p className="text-sm text-[#4b5563]">{label(picked.address || picked.area)}</p>
            </div>
            <button type="button" onClick={() => setPicked(null)} className="cursor-pointer text-sm font-semibold underline">{t.change}</button>
          </div>
        ) : (
          <div>
            <Field label={t.search}><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.type} className={inputClass} /></Field>
            {q && (
              <ul className="mt-2 divide-y divide-[#ece6dc] rounded-xl border border-[#e8e2d9]">
                {found.map((m) => (
                  <li key={m.id}>
                    <button type="button" onClick={() => setPicked(m)} className="w-full cursor-pointer px-4 py-3 text-left hover:bg-[#faf8f5]">
                      <span className="block font-semibold">{label(m.name)}</span>
                      <span className="block text-sm text-[#6b7280]">{label(m.address || m.area)}</span>
                    </button>
                  </li>
                ))}
                {!found.length && <li className="px-4 py-3 text-sm text-[#6b7280]">{t.none}</li>}
              </ul>
            )}
          </div>
        )}
        <button type="button" onClick={() => setUnlisted(!unlisted)} className="cursor-pointer text-sm font-semibold text-emerald-800 underline underline-offset-2">
          {unlisted ? t.back : t.missing}
        </button>
        <Field label={t.person}><input required maxLength={120} value={person} onChange={(e) => setPerson(e.target.value)} placeholder={t.personEx} className={inputClass} /></Field>
        <Field label={t.phone}><input required type="tel" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className={inputClass} /></Field>
        <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.sending : t.send}</button>
      </form>
    </Section>
  );
}
