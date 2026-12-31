'use client';

import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { hasLocation, num } from '@/lib/mosqueInfo';
import { removePhoto, uploadPhoto } from '@/lib/uploadPhoto';
import { errorText } from '@/lib/errors';
import type { TabProps } from './Dashboard';
import { Field, FileButton, NoteBox, RemoveButton, Section, inputClass, mainButton, plainButton, type Note } from './ui';

const FACILITIES = [
  ['has_ac', 'AC', 'এসি'], ['has_wudu', 'Wudu area', 'অজুখানা'], ['has_washroom', 'Washroom', 'ওয়াশরুম'],
  ['women', "Women's prayer space", 'মহিলাদের নামাজের জায়গা'], ['lift', 'Lift', 'লিফট'],
  ['wheelchair_accessible', 'Wheelchair access', 'হুইলচেয়ার সুবিধা'], ['has_parking', 'Parking', 'পার্কিং'],
] as const;

const COPY = {
  en: {
    notice: 'Notice', noticeHint: 'Shown at the top of your page. Use it for Eid jamaat, Ramadan times, a janazah or an event.',
    heading: 'Heading', details: 'Details', show: 'Show this notice on the page', saveNotice: 'Save notice', saved: 'Saved.', busy: 'Saving...',
    photos: 'Photos', photosHint: 'A clear photo of the front of the mosque helps travellers recognise it.', cover: 'Main photo',
    addCover: 'Choose main photo', changeCover: 'Change main photo', more: 'More photos', add: 'Add a photo', uploading: 'Uploading...',
    place: 'Location on the map', placeHint: 'Open this page on your phone while you are at the mosque, then tap the button.',
    set: 'The location is set.', unset: 'No location yet, so your mosque cannot appear in "nearest mosque".',
    locate: 'Use my current location', locating: 'Finding your location...', denied: 'Your phone did not share its location. Allow location for this site and try again.',
    vague: 'The location is not exact enough. Step outside the building and try again.', exact: 'Location found, accurate to about', metres: 'metres. Are you at the mosque now?',
    yes: 'Yes, save this location', about: 'About the mosque', address: 'Address', words: 'A few words about the mosque', capacity: 'How many people can pray here?',
    facilities: 'Facilities', save: 'Save details',
  },
  bn: {
    notice: 'নোটিশ', noticeHint: 'আপনার পাতার একদম উপরে দেখা যাবে। ঈদের জামাত, রমজানের সময়, জানাজা বা কোনো আয়োজনের খবর দিন।',
    heading: 'শিরোনাম', details: 'বিস্তারিত', show: 'নোটিশটি পাতায় দেখান', saveNotice: 'নোটিশ সংরক্ষণ করুন', saved: 'সংরক্ষণ হয়েছে।', busy: 'সংরক্ষণ হচ্ছে...',
    photos: 'ছবি', photosHint: 'মসজিদের সামনের পরিষ্কার ছবি থাকলে পথচারীরা সহজে চিনতে পারেন।', cover: 'প্রধান ছবি',
    addCover: 'প্রধান ছবি বেছে নিন', changeCover: 'প্রধান ছবি বদলান', more: 'আরও ছবি', add: 'ছবি যোগ করুন', uploading: 'আপলোড হচ্ছে...',
    place: 'মানচিত্রে অবস্থান', placeHint: 'মসজিদে থাকা অবস্থায় মোবাইলে এই পাতা খুলে বোতামটি চাপুন।',
    set: 'অবস্থান দেওয়া আছে।', unset: 'অবস্থান দেওয়া নেই, তাই "কাছের মসজিদ" তালিকায় আপনার মসজিদ আসবে না।',
    locate: 'আমার বর্তমান অবস্থান ব্যবহার করুন', locating: 'অবস্থান খোঁজা হচ্ছে...', denied: 'মোবাইল থেকে অবস্থান পাওয়া যায়নি। এই সাইটকে অবস্থান দেখার অনুমতি দিয়ে আবার চেষ্টা করুন।',
    vague: 'অবস্থান যথেষ্ট নির্ভুল নয়। ভবনের বাইরে গিয়ে আবার চেষ্টা করুন।', exact: 'অবস্থান পাওয়া গেছে, প্রায়', metres: 'মিটার পর্যন্ত নির্ভুল। আপনি কি এখন মসজিদে আছেন?',
    yes: 'হ্যাঁ, এই অবস্থান সংরক্ষণ করুন', about: 'মসজিদ পরিচিতি', address: 'ঠিকানা', words: 'মসজিদ সম্পর্কে কিছু কথা', capacity: 'একসঙ্গে কতজন নামাজ পড়তে পারেন?',
    facilities: 'সুযোগ-সুবিধা', save: 'তথ্য সংরক্ষণ করুন',
  },
};

export default function PageTab({ mosque, lang, save, busy }: TabProps) {
  const t = COPY[lang];
  const [title, setTitle] = useState(mosque.announcement_title ?? '');
  const [body, setBody] = useState(mosque.announcement_body ?? '');
  const [active, setActive] = useState(Boolean(mosque.announcement_active));
  const [address, setAddress] = useState(mosque.address ?? '');
  const [words, setWords] = useState(mosque.description ?? '');
  const [capacity, setCapacity] = useState(mosque.capacity ? String(mosque.capacity) : '');
  const [on, setOn] = useState<Record<string, boolean>>({
    ...Object.fromEntries(FACILITIES.map(([key]) => [key, Boolean(mosque[key])])),
    women: Boolean(mosque.has_women_space || mosque.women_prayer_space),
    lift: Boolean(mosque.has_elevator || mosque.has_lift),
  });
  const [uploading, setUploading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [spot, setSpot] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const say = (where: string, note: Note) => setNotes({ [where]: note });
  const cover = mosque.cover_image_url || mosque.watermark_url;
  const gallery: string[] = mosque.gallery_urls ?? [];

  async function store(where: string, values: Record<string, unknown>) {
    const error = await save(values);
    say(where, error ? { ok: false, text: errorText(error, lang) } : { ok: true, text: t.saved });
    return !error;
  }

  async function addPhoto(kind: 'cover' | 'gallery', file: File) {
    setUploading(true);
    try {
      const url = await uploadPhoto(mosque.id, kind, file);
      const old = mosque.cover_image_url;
      const done = await store('photos', kind === 'cover' ? { cover_image_url: url } : { gallery_urls: [...gallery, url] });
      await removePhoto(done ? (kind === 'cover' ? old : null) : url);
    } catch (error) {
      say('photos', { ok: false, text: errorText(error, lang) });
    }
    setUploading(false);
  }

  function locate() {
    setLocating(true);
    setSpot(null);
    const fail = (text: string) => {
      setLocating(false);
      say('place', { ok: false, text });
    };
    if (!navigator.geolocation) return fail(t.denied);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (coords.accuracy > 100) return fail(t.vague);
        setLocating(false);
        setNotes({});
        setSpot({ latitude: coords.latitude, longitude: coords.longitude, accuracy: Math.max(1, Math.round(coords.accuracy)) });
      },
      () => fail(t.denied),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  }

  return (
    <>
      <Section title={t.notice} hint={t.noticeHint}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            store('notice', { announcement_title: title.trim() || null, announcement_body: body.trim() || null, announcement_active: active });
          }}
        >
          <Field label={t.heading}><input maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} /></Field>
          <Field label={t.details}><textarea rows={3} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} className={inputClass} /></Field>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-5 w-5 accent-[#1b4332]" /> {t.show}
          </label>
          <NoteBox note={notes.notice ?? null} />
          <button type="submit" disabled={busy} className={mainButton}>{t.saveNotice}</button>
        </form>
      </Section>

      <Section title={t.photos} hint={t.photosHint}>
        <p className="text-sm font-semibold">{t.cover}</p>
        {cover && <img src={cover} alt={t.cover} className="aspect-[16/9] w-full rounded-xl object-cover" />}
        <FileButton label={uploading ? t.uploading : cover ? t.changeCover : t.addCover} busy={uploading} onFile={(f) => addPhoto('cover', f)} />
        <p className="text-sm font-semibold">{t.more}</p>
        {gallery.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {gallery.map((url) => (
              <li key={url}>
                <img src={url} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
                <RemoveButton
                  lang={lang}
                  onRemove={async () => {
                    if (await store('photos', { gallery_urls: gallery.filter((u) => u !== url) })) await removePhoto(url);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
        <FileButton label={uploading ? t.uploading : t.add} busy={uploading} onFile={(f) => addPhoto('gallery', f)} />
        <NoteBox note={notes.photos ?? null} />
      </Section>

      <Section title={t.place} hint={t.placeHint}>
        <p className="text-sm font-medium">{hasLocation(mosque) ? t.set : t.unset}</p>
        {spot ? (
          <div className="space-y-3 rounded-xl bg-[#e9f2ee] p-4">
            <p>{t.exact} {num(spot.accuracy, lang)} {t.metres}</p>
            <button
              type="button"
              disabled={busy}
              className={mainButton}
              onClick={async () => {
                if (await store('place', { latitude: spot.latitude, longitude: spot.longitude })) setSpot(null);
              }}
            >
              {t.yes}
            </button>
          </div>
        ) : (
          <button type="button" onClick={locate} disabled={locating} className={plainButton}>
            <MapPin className="h-4 w-4" /> {locating ? t.locating : t.locate}
          </button>
        )}
        <NoteBox note={notes.place ?? null} />
      </Section>

      <Section title={t.about}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const { women, lift, ...rest } = on;
            store('about', {
              ...rest, has_women_space: women, women_prayer_space: women, has_elevator: lift, has_lift: lift,
              address: address.trim() || mosque.address, description: words.trim() || null, capacity: capacity ? Number(capacity) : null,
            });
          }}
        >
          <Field label={t.address}><input required maxLength={200} value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} /></Field>
          <Field label={t.words}><textarea rows={4} maxLength={2000} value={words} onChange={(e) => setWords(e.target.value)} className={inputClass} /></Field>
          <Field label={t.capacity}><input type="number" min={1} max={500000} value={capacity} onChange={(e) => setCapacity(e.target.value)} className={inputClass} /></Field>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-[#374151]">{t.facilities}</legend>
            <div className="grid gap-1 sm:grid-cols-2">
              {FACILITIES.map(([key, en, bn]) => (
                <label key={key} className="flex cursor-pointer items-center gap-3 py-1.5">
                  <input type="checkbox" checked={Boolean(on[key])} onChange={(e) => setOn({ ...on, [key]: e.target.checked })} className="h-5 w-5 accent-[#1b4332]" />
                  {lang === 'bn' ? bn : en}
                </label>
              ))}
            </div>
          </fieldset>
          <NoteBox note={notes.about ?? null} />
          <button type="submit" disabled={busy} className={mainButton}>{busy ? t.busy : t.save}</button>
        </form>
      </Section>
    </>
  );
}
