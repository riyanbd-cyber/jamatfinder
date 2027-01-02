'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { goalOf, num, raisedTotal, taka, type Work } from '@/lib/mosqueInfo';
import { removePhoto, uploadPhoto } from '@/lib/uploadPhoto';
import type { Lang } from '@/lib/useLang';
import { Field, FileButton, NoteBox, RemoveButton, Section, inputClass, mainButton, plainButton, type Note } from './ui';

const COPY = {
  en: {
    title: 'What the mosque needs', hint: 'Show people what is broken or missing. They can donate for each need on your page.', add: 'Add a need', what: 'What do you need?', whatEx: 'For example: 4 fans for the prayer hall',
    why: 'Details (optional)', goal: 'Amount needed (taka)', photo: 'Add a photo of the problem', changePhoto: 'Change photo', chosen: 'Photo chosen', photoHint: 'For example the broken toilet, or the ceiling with no fans.', create: 'Show this need on our page',
    through: 'Through Jamat Finder', throughHint: 'Goes up by itself when you confirm a donation under Records.', box: 'From the donation box and other places (taka)', saveBox: 'Save', finished: 'Finished', total: (a: string, b: string) => `${a} of ${b} raised`,
    finish: 'The work is finished', finishHint: 'Add a photo of the finished work. Everyone who visits your page can see it.', donePhoto: 'Add a photo of the finished work', words: 'A few words for the donors (optional)', wordsEx: 'For example: The fans are running, alhamdulillah.', publish: 'Show the finished work', needPhoto: 'Add a photo of the finished work first.',
    reopen: 'Open again', tell: 'Send the news to donors', sent: (n: string) => `The news was sent to ${n} donors by email.`, nobody: 'No donor is waiting for an email about this work.', notReady: 'Emails to donors are not switched on yet. Donors can see the finished work on your page and on their receipt.', mailFailed: 'The emails could not be sent. Please try again later.',
    spent: 'Tell donors how the money was used', spentAmount: 'Amount spent (taka, optional)', post: 'Post update', ok: 'Saved.', busy: 'Saving...',
  },
  bn: {
    title: 'মসজিদের যা প্রয়োজন', hint: 'কী নষ্ট বা কী নেই, তা মানুষকে দেখান। আপনার পাতা থেকে প্রতিটি কাজের জন্য তাঁরা দান করতে পারবেন।', add: 'নতুন প্রয়োজন যোগ করুন', what: 'কী প্রয়োজন?', whatEx: 'যেমন: নামাজঘরের জন্য ৪টি ফ্যান',
    why: 'বিস্তারিত (ঐচ্ছিক)', goal: 'কত টাকা প্রয়োজন', photo: 'সমস্যার ছবি দিন', changePhoto: 'ছবি বদলান', chosen: 'ছবি বাছা হয়েছে', photoHint: 'যেমন ভাঙা টয়লেট, অথবা ফ্যান ছাড়া ছাদ।', create: 'আমাদের পাতায় দেখান',
    through: 'জামাত ফাইন্ডারের মাধ্যমে', throughHint: 'রেকর্ড থেকে দান নিশ্চিত করলে নিজে থেকেই বাড়ে।', box: 'দানবাক্স ও অন্যান্য জায়গা থেকে (টাকা)', saveBox: 'সংরক্ষণ', finished: 'সম্পন্ন', total: (a: string, b: string) => `${b}-এর মধ্যে ${a} সংগৃহীত`,
    finish: 'কাজ শেষ হয়েছে', finishHint: 'শেষ হওয়া কাজের ছবি দিন। আপনার পাতায় সবাই দেখতে পাবেন।', donePhoto: 'শেষ হওয়া কাজের ছবি দিন', words: 'দাতাদের জন্য কিছু কথা (ঐচ্ছিক)', wordsEx: 'যেমন: আলহামদুলিল্লাহ, ফ্যানগুলো চলছে।', publish: 'শেষ হওয়া কাজ দেখান', needPhoto: 'আগে শেষ হওয়া কাজের ছবি দিন।',
    reopen: 'আবার চালু করুন', tell: 'দাতাদের খবর পাঠান', sent: (n: string) => `${n} জন দাতাকে ইমেইলে খবর পাঠানো হয়েছে।`, nobody: 'এই কাজের খবরের জন্য কোনো দাতা ইমেইলের অপেক্ষায় নেই।', notReady: 'দাতাদের ইমেইল পাঠানো এখনো চালু হয়নি। দাতারা আপনার পাতায় ও তাঁদের রসিদে শেষ হওয়া কাজ দেখতে পাবেন।', mailFailed: 'ইমেইল পাঠানো যায়নি। পরে আবার চেষ্টা করুন।',
    spent: 'টাকা কীভাবে খরচ হয়েছে দাতাদের জানান', spentAmount: 'খরচের পরিমাণ (টাকা, ঐচ্ছিক)', post: 'খবর প্রকাশ করুন', ok: 'সংরক্ষণ হয়েছে।', busy: 'সংরক্ষণ হচ্ছে...',
  },
};
const summary = 'flex min-h-11 cursor-pointer items-center font-semibold text-[#173f4a]';

export default function Needs({ mosqueId, lang }: { mosqueId: string; lang: Lang }) {
  const t = COPY[lang];
  const [works, setWorks] = useState<Work[]>([]);
  const [title, setTitle] = useState('');
  const [why, setWhy] = useState('');
  const [goal, setGoal] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from('mosque_works').select('*').eq('mosque_id', mosqueId).order('created_at', { ascending: false });
    setWorks((data as Work[]) ?? []);
  }, [mosqueId]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request finishes
    load();
  }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    let url: string | null = null;
    try {
      if (photo) url = await uploadPhoto(mosqueId, 'need', photo);
      const { error } = await supabase.from('mosque_works').insert({
        mosque_id: mosqueId, title: title.trim(), description: why.trim() || null, target_amount: Number(goal), status: 'open', need_photo_url: url,
      });
      if (error) throw error;
      setTitle('');
      setWhy('');
      setGoal('');
      setPhoto(null);
      setNote({ ok: true, text: t.ok });
      await load();
    } catch (error) {
      await removePhoto(url).catch(() => {});
      setNote({ ok: false, text: errorText(error, lang) });
    }
    setBusy(false);
  }

  return (
    <Section title={t.title} hint={t.hint}>
      {works.map((w) => <NeedCard key={w.id} work={w} mosqueId={mosqueId} lang={lang} onChanged={load} />)}
      <form onSubmit={add} className="space-y-4 border-t border-[#e8d9c2] pt-4">
        <h3 className="text-lg font-bold text-[#173f4a]">{t.add}</h3>
        <Field label={t.what}><input required maxLength={120} value={title} placeholder={t.whatEx} onChange={(e) => setTitle(e.target.value)} className={inputClass} /></Field>
        <div>
          <FileButton label={photo ? t.chosen : t.photo} busy={busy} onFile={setPhoto} />
          <p className="mt-1 text-sm text-[#6b5145]">{t.photoHint}</p>
        </div>
        <Field label={t.goal}><input required type="number" inputMode="numeric" min={1} max={2000000000} value={goal} onChange={(e) => setGoal(e.target.value)} className={inputClass} /></Field>
        <Field label={t.why}><textarea rows={2} maxLength={1000} value={why} onChange={(e) => setWhy(e.target.value)} className={inputClass} /></Field>
        <NoteBox note={note} />
        <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.busy : t.create}</button>
      </form>
    </Section>
  );
}

function NeedCard({ work: w, mosqueId, lang, onChanged }: { work: Work; mosqueId: string; lang: Lang; onChanged: () => Promise<unknown> }) {
  const t = COPY[lang];
  const [box, setBox] = useState(String(w.box_amount ?? 0));
  const [photo, setPhoto] = useState<File | null>(null);
  const [words, setWords] = useState(w.done_note ?? '');
  const [story, setStory] = useState('');
  const [spent, setSpent] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const finished = w.status === 'completed';

  async function run(job: () => Promise<Note | void>) {
    setBusy(true);
    setNote(null);
    try {
      setNote((await job()) ?? { ok: true, text: t.ok });
      await onChanged();
    } catch (error) {
      setNote({ ok: false, text: errorText(error, lang) });
    }
    setBusy(false);
  }
  async function change(values: Record<string, unknown>) {
    const { error } = await supabase.from('mosque_works').update(values).eq('id', w.id);
    if (error) throw error;
  }
  /** Stores a new photo first, and only then lets go of the old one. */
  async function savePhoto(kind: 'need' | 'done', file: File, values: Record<string, unknown> = {}) {
    const url = await uploadPhoto(mosqueId, kind, file);
    try {
      await change({ ...values, [`${kind}_photo_url`]: url });
    } catch (error) {
      await removePhoto(url).catch(() => {});
      throw error;
    }
    await removePhoto(w[`${kind}_photo_url`]).catch(() => {});
  }

  async function tellDonors(): Promise<Note> {
    const { data } = await supabase.auth.getSession();
    const answer = await fetch('/api/work-done', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
      body: JSON.stringify({ workId: w.id }),
    }).catch(() => null);
    if (answer?.status === 503) return { ok: true, text: t.notReady };
    if (!answer?.ok) return { ok: false, text: t.mailFailed };
    const { sent } = (await answer.json()) as { sent: number };
    return { ok: true, text: sent ? t.sent(num(sent, lang)) : t.nobody };
  }

  return (
    <article className="space-y-3 rounded-xl bg-[#fbf5ea] p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-lg font-bold">{w.title}</h3>
          <p className="text-sm text-[#5a4338]">{finished && `${t.finished} · `}{t.total(taka(raisedTotal(w), lang), taka(goalOf(w), lang))}</p>
        </div>
        <RemoveButton
          lang={lang}
          onRemove={() => run(async () => {
            const { error } = await supabase.from('mosque_works').delete().eq('id', w.id);
            if (error) throw error;
            await Promise.all([removePhoto(w.need_photo_url), removePhoto(w.done_photo_url)]).catch(() => {});
          })}
        />
      </div>
      {(finished ? w.done_photo_url : w.need_photo_url) && <img src={(finished ? w.done_photo_url : w.need_photo_url)!} alt={w.title} className="aspect-[4/3] w-full rounded-xl object-cover" />}
      <NoteBox note={note} />

      {finished ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} className={plainButton} onClick={() => run(tellDonors)}>{t.tell}</button>
          <button type="button" disabled={busy} className={plainButton} onClick={() => run(() => change({ status: 'open', done_at: null }))}>{t.reopen}</button>
        </div>
      ) : (
        <>
          <FileButton label={w.need_photo_url ? t.changePhoto : t.photo} busy={busy} onFile={(file) => run(() => savePhoto('need', file))} />
          <div>
            <p className="font-semibold">{t.through}: {taka(Number(w.raised_amount ?? 0), lang)}</p>
            <p className="text-sm text-[#6b5145]">{t.throughHint}</p>
          </div>
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => change({ box_amount: Number(box) }));
            }}
          >
            <Field label={t.box}><input type="number" inputMode="numeric" min={0} max={2000000000} step={1} required value={box} onChange={(e) => setBox(e.target.value)} className={inputClass} /></Field>
            <button type="submit" disabled={busy} className={plainButton}>{t.saveBox}</button>
          </form>
          <details className="rounded-xl border border-[#b9cdd0] bg-white px-4">
            <summary className={summary}>{t.finish}</summary>
            <form
              className="space-y-3 pb-4"
              onSubmit={(e) => {
                e.preventDefault();
                const values = { status: 'completed', done_note: words.trim() || null, done_at: new Date().toISOString() };
                if (!photo && !w.done_photo_url) return setNote({ ok: false, text: t.needPhoto });
                run(async () => {
                  if (photo) await savePhoto('done', photo, values);
                  else await change(values);
                  setPhoto(null);
                  return tellDonors();
                });
              }}
            >
              <p className="text-sm text-[#6b5145]">{t.finishHint}</p>
              <FileButton label={photo ? t.chosen : t.donePhoto} busy={busy} onFile={setPhoto} />
              <Field label={t.words}><textarea rows={2} maxLength={500} placeholder={t.wordsEx} value={words} onChange={(e) => setWords(e.target.value)} className={inputClass} /></Field>
              <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.busy : t.publish}</button>
            </form>
          </details>
        </>
      )}

      <details>
        <summary className={summary}>{t.spent}</summary>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              const { error } = await supabase.from('mosque_work_updates').insert({ mosque_id: mosqueId, work_id: w.id, body: story.trim(), spent_amount: spent ? Number(spent) : null });
              if (error) throw error;
              setStory('');
              setSpent('');
            });
          }}
        >
          <textarea required aria-label={t.spent} rows={2} maxLength={1000} value={story} onChange={(e) => setStory(e.target.value)} className={inputClass} />
          <Field label={t.spentAmount}><input type="number" min={0} max={2000000000} value={spent} onChange={(e) => setSpent(e.target.value)} className={inputClass} /></Field>
          <button type="submit" disabled={busy} className={plainButton}>{t.post}</button>
        </form>
      </details>
    </article>
  );
}
