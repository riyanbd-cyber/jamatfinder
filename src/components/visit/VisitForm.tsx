'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { findSpot, type ExactSpot } from '@/lib/findSpot';
import { localizeMosqueName } from '@/lib/bnMosque';
import { formatAreaName } from '@/lib/areaLocalization';
import { hasLocation, num, toEnDigits } from '@/lib/mosqueInfo';
import { removePhoto, uploadPhoto } from '@/lib/uploadPhoto';
import { VISIT_DRAFT, dhakaDay } from '@/lib/visits';
import type { Lang } from '@/lib/useLang';
import type { MosqueRow } from '@/components/committee/Dashboard';
import TimeFields, { anyTime, startingTimes, timesToSave } from '@/components/committee/TimeFields';
import { FACILITIES, facilitiesToSave, startingFacilities } from '@/components/committee/PageTab';
import { Field, FileButton, NoteBox, Section, inputClass, mainButton, plainButton, type Note } from '@/components/committee/ui';

const COPY = {
  en: {
    which: 'Which mosque are you at?', find: 'Mosque name, road or area', none: 'No mosque found with that name.', add: 'It is not in the list. Add a new mosque', list: 'Choose from the list', change: 'Change',
    managed: 'This mosque has its own manager. What you save here replaces what they saved.', name: 'Mosque name in English letters', nameEx: 'For example: Baitul Aman Jame Masjid', inBangla: 'In Bangla it will show as:',
    area: 'Area', choose: 'Choose', other: 'Another area', otherArea: 'Name of the area, in English letters', address: 'Road and address, in English letters', letters: 'Please write the mosque name, area and address in English letters. The website changes them to Bangla by itself.',
    place: 'Location on the map', placeHint: 'Stand at the mosque and tap the button.', has: 'This mosque already has a location. Tap only if it is wrong.', locate: 'Use my current location', locating: 'Finding your location...',
    found: 'Location found, accurate to about', metres: 'metres. It is saved with the visit.', again: 'Try again', denied: 'Your phone did not share its location. Allow location for this site and try again.', vague: 'The location is not exact enough. Step outside the building and try again.',
    agree: 'Did the mosque agree?', agreeHint: 'The times, photo and facilities will be visible to everyone.', yes: 'Yes, they agreed', no: 'Not yet', noHint: 'Nothing about times or photos will be published. You can still save who you spoke to and come back later.',
    times: 'Jamaat times', timesHint: 'Enter when the jamaat starts, not the adhan. Leave one empty if they are not sure.', read: 'I read the times aloud and they said they are correct', needRead: 'Read the times aloud to them first, then tick the box under the times.',
    photo: 'Photo of the front', photoHint: 'Helps travellers recognise the mosque. You can take it now or choose one.', takePhoto: 'Take or choose a photo', changePhoto: 'Choose another photo',
    facilities: 'Facilities', capacity: 'How many people can pray here?', contact: 'Person you spoke to', contactHint: 'Private. Only you can see this. It is never shown on the website.', person: 'Name', role: 'Role', roleEx: 'For example: Imam, Secretary', phone: 'Phone number', email: 'Email (optional)',
    who: 'Who will keep the times up to date?', self: 'The committee will do it', help: 'They need our help', later: 'When will you ask about the times again?', days: [['7', 'In 1 week'], ['14', 'In 2 weeks'], ['30', 'In 1 month'], ['', 'No reminder']], notes: 'Notes for yourself (optional)',
    save: 'Save and publish', saveOnly: 'Save the visit', busy: 'Saving...', kept: 'Until you save, what you type stays on this phone. A photo has to be chosen again if the page closes.', clear: 'Clear the form', sure: 'Yes, clear it', keep: 'No',
    done: 'Saved, alhamdulillah', doneLive: 'The mosque page is updated. Open it and show it to them.', doneOnly: 'The visit is saved. No times or photos were published.', view: 'View the mosque page', poster: 'QR poster', donate: 'Add donation details', next: 'Start another visit',
  },
  bn: {
    which: 'আপনি কোন মসজিদে আছেন?', find: 'মসজিদের নাম, রোড বা এলাকা', none: 'এই নামে কোনো মসজিদ পাওয়া যায়নি।', add: 'তালিকায় নেই, নতুন মসজিদ যোগ করুন', list: 'তালিকা থেকে বেছে নিন', change: 'বদলান',
    managed: 'এই মসজিদের দায়িত্বে একজন আছেন। এখানে যা সংরক্ষণ করবেন, তা তাঁদের দেওয়া তথ্যের জায়গায় বসবে।', name: 'মসজিদের নাম (ইংরেজি অক্ষরে)', nameEx: '', inBangla: 'বাংলায় দেখা যাবে:',
    area: 'এলাকা', choose: 'বেছে নিন', other: 'অন্য এলাকা', otherArea: 'এলাকার নাম (ইংরেজি অক্ষরে)', address: 'রোড ও ঠিকানা (ইংরেজি অক্ষরে)', letters: 'মসজিদের নাম, এলাকা ও ঠিকানা ইংরেজি অক্ষরে লিখুন। ওয়েবসাইট নিজেই বাংলায় দেখাবে।',
    place: 'মানচিত্রে অবস্থান', placeHint: 'মসজিদে দাঁড়িয়ে বোতামটি চাপুন।', has: 'এই মসজিদের অবস্থান দেওয়া আছে। ভুল হলে তবেই চাপুন।', locate: 'আমার বর্তমান অবস্থান ব্যবহার করুন', locating: 'অবস্থান খোঁজা হচ্ছে...',
    found: 'অবস্থান পাওয়া গেছে, প্রায়', metres: 'মিটার পর্যন্ত নির্ভুল। পরিদর্শনের সঙ্গে সংরক্ষণ হবে।', again: 'আবার চেষ্টা করুন', denied: 'মোবাইল থেকে অবস্থান পাওয়া যায়নি। এই সাইটকে অবস্থান দেখার অনুমতি দিয়ে আবার চেষ্টা করুন।', vague: 'অবস্থান যথেষ্ট নির্ভুল নয়। ভবনের বাইরে গিয়ে আবার চেষ্টা করুন।',
    agree: 'মসজিদ কি সম্মতি দিয়েছে?', agreeHint: 'জামাতের সময়, ছবি ও সুযোগ-সুবিধা সবাই দেখতে পাবেন।', yes: 'হ্যাঁ, সম্মতি দিয়েছেন', no: 'এখনো না', noHint: 'সময় বা ছবি কিছুই প্রকাশ হবে না। কার সঙ্গে কথা হয়েছে তা সংরক্ষণ করে পরে আবার আসতে পারবেন।',
    times: 'জামাতের সময়', timesHint: 'আজান নয়, জামাত শুরু হওয়ার সময় দিন। তাঁরা নিশ্চিত না হলে ঘরটি খালি রাখুন।', read: 'সময়গুলো পড়ে শুনিয়েছি, তাঁরা সঠিক বলেছেন', needRead: 'আগে সময়গুলো তাঁদের পড়ে শোনান, তারপর সময়ের নিচের ঘরে টিক দিন।',
    photo: 'সামনের ছবি', photoHint: 'ছবি দেখে পথচারীরা মসজিদ চিনতে পারেন। এখনই তুলুন বা বেছে নিন।', takePhoto: 'ছবি তুলুন বা বেছে নিন', changePhoto: 'অন্য ছবি বেছে নিন',
    facilities: 'সুযোগ-সুবিধা', capacity: 'একসঙ্গে কতজন নামাজ পড়তে পারেন?', contact: 'যাঁর সঙ্গে কথা হয়েছে', contactHint: 'গোপন। শুধু আপনি দেখতে পাবেন, ওয়েবসাইটে কখনো দেখানো হবে না।', person: 'নাম', role: 'পদবি', roleEx: 'যেমন: ইমাম, সেক্রেটারি', phone: 'ফোন নম্বর', email: 'ইমেইল (ঐচ্ছিক)',
    who: 'সময় কে হালনাগাদ রাখবেন?', self: 'কমিটি নিজেই করবে', help: 'আমাদের সাহায্য লাগবে', later: 'আবার কবে সময়ের খোঁজ নেবেন?', days: [['7', '১ সপ্তাহ পর'], ['14', '২ সপ্তাহ পর'], ['30', '১ মাস পর'], ['', 'মনে করানোর দরকার নেই']], notes: 'নিজের জন্য নোট (ঐচ্ছিক)',
    save: 'সংরক্ষণ ও প্রকাশ করুন', saveOnly: 'পরিদর্শন সংরক্ষণ করুন', busy: 'সংরক্ষণ হচ্ছে...', kept: 'সংরক্ষণ না করা পর্যন্ত লেখাগুলো এই ফোনেই থাকে। পাতা বন্ধ হয়ে গেলে ছবিটি আবার বেছে নিতে হবে।', clear: 'ফর্ম খালি করুন', sure: 'হ্যাঁ, খালি করুন', keep: 'না',
    done: 'সংরক্ষণ হয়েছে, আলহামদুলিল্লাহ', doneLive: 'মসজিদের পাতা হালনাগাদ হয়েছে। পাতাটি খুলে তাঁদের দেখান।', doneOnly: 'পরিদর্শন সংরক্ষণ হয়েছে। কোনো সময় বা ছবি প্রকাশ হয়নি।', view: 'মসজিদের পাতা দেখুন', poster: 'কিউআর পোস্টার', donate: 'দানের তথ্য যোগ করুন', next: 'আরেকটি পরিদর্শন শুরু করুন',
  },
};

const blank = () => ({
  // Both ids are made here, so pressing save again after a lost signal never creates a second copy.
  visitId: crypto.randomUUID() as string, newId: crypto.randomUUID() as string,
  mosqueId: '', adding: false, name: '', area: '', otherArea: '', address: '', spot: null as ExactSpot | null,
  agreed: '' as '' | 'yes' | 'no', times: startingTimes(), read: false, facilities: startingFacilities({}), capacity: '',
  person: '', role: '', phone: '', email: '', updates: 'help' as 'self' | 'help', again: '14', notes: '',
});
type Draft = ReturnType<typeof blank>;

function savedDraft(mosques: MosqueRow[]): Draft {
  try {
    const old = JSON.parse(localStorage.getItem(VISIT_DRAFT) ?? 'null') as Draft | null;
    if (old?.visitId && (!old.mosqueId || mosques.some((m) => m.id === old.mosqueId))) return { ...blank(), ...old };
  } catch {
    // A damaged draft is not worth keeping.
  }
  return blank();
}

export default function VisitForm({ lang, mosques, onSaved }: { lang: Lang; mosques: MosqueRow[]; onSaved: () => Promise<unknown> }) {
  const t = COPY[lang];
  const [f, setF] = useState(() => savedDraft(mosques));
  const [query, setQuery] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [locating, setLocating] = useState(false);
  const [placeNote, setPlaceNote] = useState<Note>(null);
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [done, setDone] = useState<{ id: string; live: boolean } | null>(null);
  const put = (values: Partial<Draft>) => setF((old) => ({ ...old, ...values }));
  const label = (value?: string | null) => localizeMosqueName(value, undefined, lang);

  useEffect(() => {
    if (!done) localStorage.setItem(VISIT_DRAFT, JSON.stringify(f));
  }, [f, done]);

  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const mosque = mosques.find((m) => m.id === f.mosqueId);
  const areas = useMemo(() => [...new Set(mosques.map((m) => m.area as string).filter(Boolean))].sort(), [mosques]);
  const q = query.trim().toLowerCase();
  const found = q
    ? mosques.filter((m) => [m.name, m.area, m.address, label(m.name), label(m.area), label(m.address)].some((v) => v?.toLowerCase().includes(q))).slice(0, 8)
    : [];
  const ready = Boolean(mosque || f.adding);
  const publish = f.agreed === 'yes';

  function pick(m: MosqueRow) {
    setQuery('');
    put({ mosqueId: m.id, adding: false, spot: null, times: startingTimes(m), read: false, facilities: startingFacilities(m), capacity: m.capacity ? String(m.capacity) : '' });
  }
  function unpick(adding: boolean) {
    put({ mosqueId: '', adding, spot: null, times: startingTimes(), read: false, facilities: startingFacilities({}), capacity: '' });
  }
  function restart() {
    setF(blank());
    setPhoto(null);
    setNote(null);
    setPlaceNote(null);
    setClearing(false);
    setDone(null);
    window.scrollTo(0, 0);
  }

  async function locate() {
    setLocating(true);
    setPlaceNote(null);
    try {
      put({ spot: await findSpot() });
    } catch (reason) {
      setPlaceNote({ ok: false, text: reason === 'vague' ? t.vague : t.denied });
    }
    setLocating(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const area = f.area === 'other' ? f.otherArea.trim() : f.area;
    if (f.adding && /[\u0980-\u09ff]/.test(f.name + area + f.address)) return setNote({ ok: false, text: t.letters });
    if (publish && anyTime(f.times) && !f.read) return setNote({ ok: false, text: t.needRead });
    setBusy(true);
    setNote(null);
    const id = mosque?.id ?? f.newId;
    let url: string | null = null;
    try {
      if (!mosque) {
        // 23.8103, 90.4125 is the site's "location not set yet" point.
        const { error } = await supabase.from('mosques').insert({ id, name: f.name.trim(), area, address: f.address.trim(), latitude: 23.8103, longitude: 90.4125 });
        if (error && error.code !== '23505') throw error;
      }
      // The private record of who agreed is stored before anything becomes public.
      const again = f.again ? dhakaDay(Number(f.again)) : null;
      const visit = await supabase.from('mosque_visits').upsert({
        id: f.visitId, mosque_id: id, agreed: publish, contact_name: f.person.trim() || null, contact_role: f.role.trim() || null,
        contact_phone: toEnDigits(f.phone).replace(/[^\d+]/g, '') || null, contact_email: f.email.trim() || null,
        updates_self: f.updates === 'self', notes: f.notes.trim() || null, check_again_on: again,
      });
      if (visit.error) throw visit.error;
      if (publish && photo) url = await uploadPhoto(id, 'cover', photo);
      const values = {
        ...(!mosque && { name: f.name.trim(), area, address: f.address.trim() }),
        ...(f.spot && { latitude: f.spot.latitude, longitude: f.spot.longitude }),
        // Leaving every time empty changes nothing, so a visit cannot wipe times by accident.
        ...(publish && anyTime(f.times) && timesToSave(f.times)),
        ...(publish && { ...facilitiesToSave(f.facilities), capacity: f.capacity ? Number(f.capacity) : null }),
        ...(url && { cover_image_url: url }),
      };
      if (Object.keys(values).length) {
        const { error } = await supabase.from('mosques').update({ ...values, updated_at: new Date().toISOString() }).eq('id', id).select('id').single();
        if (error) throw error;
      }
      if (url) await removePhoto(mosque?.cover_image_url);
      localStorage.removeItem(VISIT_DRAFT);
      setDone({ id, live: publish });
      window.scrollTo(0, 0);
      onSaved();
    } catch (error) {
      if (url) await removePhoto(url).catch(() => {});
      setNote({ ok: false, text: errorText(error, lang) });
    }
    setBusy(false);
  }

  if (done)
    return (
      <Section title={t.done} hint={done.live ? t.doneLive : t.doneOnly}>
        <div className="grid gap-2">
          <Link href={`/mosque/${done.id}`} className={mainButton}>{t.view}</Link>
          {done.live && <Link href={`/mosque/${done.id}/poster`} className={plainButton}>{t.poster}</Link>}
          {done.live && <Link href={`/admin?mosque=${done.id}&tab=donate`} className={plainButton}>{t.donate}</Link>}
          <button type="button" onClick={restart} className={plainButton}>{t.next}</button>
        </div>
      </Section>
    );

  const radio = (name: 'agreed' | 'updates', value: string, text: string) => (
    <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 font-semibold ${f[name] === value ? 'border-[#173f4a] bg-[#e4eff0]' : 'border-[#cdbba3]'}`}>
      <input type="radio" required name={name} checked={f[name] === value} onChange={() => put({ [name]: value } as Partial<Draft>)} className="h-5 w-5 shrink-0 accent-[#173f4a]" /> {text}
    </label>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <Section title={t.which}>
        {mosque ? (
          <>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#e4eff0] p-4">
              <div className="min-w-0">
                <p className="font-semibold text-[#173f4a]">{label(mosque.name)}</p>
                <p className="text-sm text-[#5a4338]">{label(mosque.address || mosque.area)}</p>
              </div>
              <button type="button" onClick={() => unpick(false)} className="min-h-11 shrink-0 cursor-pointer text-sm font-semibold underline">{t.change}</button>
            </div>
            {mosque.admin_user_id && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">{t.managed}</p>}
          </>
        ) : f.adding ? (
          <>
            <Field label={t.name}><input required maxLength={120} placeholder={t.nameEx} value={f.name} onChange={(e) => put({ name: e.target.value })} className={inputClass} /></Field>
            {lang === 'bn' && f.name.trim() && <p className="text-sm">{t.inBangla} <b>{label(f.name)}</b></p>}
            <Field label={t.area}>
              <select required value={f.area} onChange={(e) => put({ area: e.target.value })} className={inputClass}>
                <option value="">{t.choose}</option>
                {areas.map((a) => <option key={a} value={a}>{formatAreaName(a, lang === 'bn')}</option>)}
                <option value="other">{t.other}</option>
              </select>
            </Field>
            {f.area === 'other' && <Field label={t.otherArea}><input required maxLength={80} value={f.otherArea} onChange={(e) => put({ otherArea: e.target.value })} className={inputClass} /></Field>}
            <Field label={t.address}><input required maxLength={200} value={f.address} onChange={(e) => put({ address: e.target.value })} className={inputClass} /></Field>
          </>
        ) : (
          <div>
            <input type="search" aria-label={t.find} placeholder={t.find} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} className={inputClass} />
            {q && (
              <ul className="mt-2 divide-y divide-[#e8d9c2] rounded-xl border border-[#e8d9c2]">
                {found.map((m) => (
                  <li key={m.id}>
                    <button type="button" onClick={() => pick(m)} className="w-full cursor-pointer px-4 py-3 text-left hover:bg-[#fbf5ea]">
                      <span className="block font-semibold">{label(m.name)}</span>
                      <span className="block text-sm text-[#6b5145]">{label(m.address || m.area)}</span>
                    </button>
                  </li>
                ))}
                {!found.length && <li className="px-4 py-3 text-sm text-[#6b5145]">{t.none}</li>}
              </ul>
            )}
          </div>
        )}
        {!mosque && (
          <button type="button" onClick={() => unpick(!f.adding)} className="min-h-11 cursor-pointer text-left text-sm font-semibold text-[#173f4a] underline underline-offset-2">
            {f.adding ? t.list : t.add}
          </button>
        )}
      </Section>

      {ready && (
        <>
          <Section title={t.place} hint={mosque && hasLocation(mosque) ? t.has : t.placeHint}>
            {f.spot && <p className="rounded-xl bg-[#e4eff0] p-4">{t.found} {num(f.spot.accuracy, lang)} {t.metres}</p>}
            <button type="button" onClick={locate} disabled={locating} className={plainButton}>
              <MapPin className="h-4 w-4" /> {locating ? t.locating : f.spot ? t.again : t.locate}
            </button>
            <NoteBox note={placeNote} />
          </Section>

          <Section title={t.agree} hint={t.agreeHint}>
            <div className="grid gap-2 sm:grid-cols-2">{radio('agreed', 'yes', t.yes)}{radio('agreed', 'no', t.no)}</div>
            {f.agreed === 'no' && <p className="text-sm">{t.noHint}</p>}
          </Section>

          {publish && (
            <>
              <Section title={t.times} hint={t.timesHint}>
                <TimeFields times={f.times} lang={lang} onChange={(times) => put({ times, read: false })} />
                {anyTime(f.times) && (
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#fbf5ea] p-4 font-semibold">
                    <input type="checkbox" checked={f.read} onChange={(e) => put({ read: e.target.checked })} className="mt-0.5 h-5 w-5 shrink-0 accent-[#173f4a]" /> {t.read}
                  </label>
                )}
              </Section>
              <Section title={t.photo} hint={t.photoHint}>
                {(preview || mosque?.cover_image_url) && <img src={preview ?? mosque!.cover_image_url} alt={t.photo} className="aspect-[16/9] w-full rounded-xl object-cover" />}
                <FileButton label={preview || mosque?.cover_image_url ? t.changePhoto : t.takePhoto} busy={busy} onFile={setPhoto} />
              </Section>
              <Section title={t.facilities}>
                <div className="grid gap-1 sm:grid-cols-2">
                  {FACILITIES.map(([key, en, bn]) => (
                    <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3">
                      <input type="checkbox" checked={Boolean(f.facilities[key])} onChange={(e) => put({ facilities: { ...f.facilities, [key]: e.target.checked } })} className="h-5 w-5 accent-[#173f4a]" />
                      {lang === 'bn' ? bn : en}
                    </label>
                  ))}
                </div>
                <Field label={t.capacity}><input type="number" inputMode="numeric" min={1} max={500000} value={f.capacity} onChange={(e) => put({ capacity: e.target.value })} className={inputClass} /></Field>
              </Section>
            </>
          )}

          {f.agreed && (
            <Section title={t.contact} hint={t.contactHint}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t.person}><input required={publish} maxLength={120} value={f.person} onChange={(e) => put({ person: e.target.value })} className={inputClass} /></Field>
                <Field label={t.role}><input maxLength={120} placeholder={t.roleEx} value={f.role} onChange={(e) => put({ role: e.target.value })} className={inputClass} /></Field>
                <Field label={t.phone}><input type="tel" maxLength={25} placeholder="01XXXXXXXXX" value={f.phone} onChange={(e) => put({ phone: e.target.value })} className={inputClass} /></Field>
                <Field label={t.email}><input type="email" maxLength={200} value={f.email} onChange={(e) => put({ email: e.target.value })} className={inputClass} /></Field>
              </div>
              {publish && (
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-[#4a342a]">{t.who}</legend>
                  <div className="grid gap-2 sm:grid-cols-2">{radio('updates', 'self', t.self)}{radio('updates', 'help', t.help)}</div>
                </fieldset>
              )}
              <Field label={t.later}>
                <select value={f.again} onChange={(e) => put({ again: e.target.value })} className={inputClass}>
                  {t.days.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </Field>
              <Field label={t.notes}><textarea rows={3} maxLength={1000} value={f.notes} onChange={(e) => put({ notes: e.target.value })} className={inputClass} /></Field>
            </Section>
          )}

          <NoteBox note={note} />
          <button type="submit" disabled={busy || locating} className={`${mainButton} w-full`}>{busy ? t.busy : publish ? t.save : t.saveOnly}</button>
          <p className="text-sm text-[#6b5145]">{t.kept}</p>
          {clearing ? (
            <p className="flex gap-2">
              <button type="button" onClick={restart} className={plainButton}>{t.sure}</button>
              <button type="button" onClick={() => setClearing(false)} className={plainButton}>{t.keep}</button>
            </p>
          ) : (
            <button type="button" disabled={busy} onClick={() => setClearing(true)} className="min-h-11 cursor-pointer text-sm font-semibold underline">{t.clear}</button>
          )}
        </>
      )}
    </form>
  );
}
