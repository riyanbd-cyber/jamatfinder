'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { ROLES, roleName } from '@/lib/mosqueInfo';
import { removePhoto, uploadPhoto } from '@/lib/uploadPhoto';
import type { TabProps } from './Dashboard';
import { Field, FileButton, NoteBox, RemoveButton, Section, inputClass, mainButton, type Note } from './ui';

const COPY = {
  en: {
    title: 'Imam and staff', hint: 'Shown on your public page. Ask each person before adding their name or photo.', none: 'Nobody added yet.',
    add: 'Add a person', name: 'Full name', role: 'Role', degree: 'Qualification (optional)', degreeEx: 'For example: Hafez, Kamil',
    photo: 'Choose photo (optional)', chosen: 'Photo chosen', save: 'Add to the page', busy: 'Saving...', saved: 'Added.', removed: 'Removed.',
  },
  bn: {
    title: 'ইমাম ও কর্মীবৃন্দ', hint: 'আপনার পাতায় সবাই দেখতে পাবেন। নাম বা ছবি দেওয়ার আগে তাঁদের অনুমতি নিন।', none: 'এখনো কাউকে যোগ করা হয়নি।',
    add: 'নতুন নাম যোগ করুন', name: 'পুরো নাম', role: 'দায়িত্ব', degree: 'যোগ্যতা (ঐচ্ছিক)', degreeEx: 'যেমন: হাফেজ, কামিল',
    photo: 'ছবি বেছে নিন (ঐচ্ছিক)', chosen: 'ছবি বাছা হয়েছে', save: 'পাতায় যোগ করুন', busy: 'সংরক্ষণ হচ্ছে...', saved: 'যোগ হয়েছে।', removed: 'মুছে ফেলা হয়েছে।',
  },
};
type Person = { id: string; name: string; role: string; degrees: string | null; photo_url: string | null };

export default function StaffTab({ mosque, lang }: TabProps) {
  const t = COPY[lang];
  const [people, setPeople] = useState<Person[] | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Imam');
  const [degree, setDegree] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from('mosque_staff').select('id, name, role, degrees, photo_url').eq('mosque_id', mosque.id).order('sort_order').order('created_at');
    setPeople((data as Person[]) ?? []);
  }, [mosque.id]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request finishes
    load();
  }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const photo_url = photo ? await uploadPhoto(mosque.id, 'staff', photo) : null;
      const { error } = await supabase.from('mosque_staff').insert({
        mosque_id: mosque.id, name: name.trim(), role, degrees: degree.trim() || null, photo_url, sort_order: ROLES.findIndex((r) => r.key === role),
      });
      if (error) throw error;
      setName('');
      setDegree('');
      setPhoto(null);
      setNote({ ok: true, text: t.saved });
      await load();
    } catch (error) {
      setNote({ ok: false, text: errorText(error, lang) });
    }
    setBusy(false);
  }

  async function remove(p: Person) {
    const { error } = await supabase.from('mosque_staff').delete().eq('id', p.id);
    if (!error) await removePhoto(p.photo_url);
    setNote(error ? { ok: false, text: errorText(error, lang) } : { ok: true, text: t.removed });
    await load();
  }

  return (
    <>
      <Section title={t.title} hint={t.hint}>
        {people?.length === 0 && <p className="text-sm text-[#6b7280]">{t.none}</p>}
        <ul className="divide-y divide-[#ece6dc]">
          {people?.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3">
              {p.photo_url && <img src={p.photo_url} alt="" className="h-12 w-12 rounded-full object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{p.name}</p>
                <p className="text-sm text-[#6b7280]">{[roleName(p.role, lang), p.degrees].filter(Boolean).join(' · ')}</p>
              </div>
              <RemoveButton lang={lang} onRemove={() => remove(p)} />
            </li>
          ))}
        </ul>
        <NoteBox note={note} />
      </Section>
      <Section title={t.add}>
        <form onSubmit={add} className="space-y-4">
          <Field label={t.name}><input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></Field>
          <Field label={t.role}>
            <select value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
              {ROLES.map((r) => <option key={r.key} value={r.key}>{roleName(r.key, lang)}</option>)}
            </select>
          </Field>
          <Field label={t.degree}><input maxLength={120} value={degree} placeholder={t.degreeEx} onChange={(e) => setDegree(e.target.value)} className={inputClass} /></Field>
          <div><FileButton label={photo ? t.chosen : t.photo} busy={busy} onFile={setPhoto} /></div>
          <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.busy : t.save}</button>
        </form>
      </Section>
    </>
  );
}
