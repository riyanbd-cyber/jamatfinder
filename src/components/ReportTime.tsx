'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { PRAYERS } from '@/lib/mosqueInfo';
import type { Lang } from '@/lib/useLang';
import { Field, NoteBox, inputClass, mainButton, type Note } from './committee/ui';

/** Lets a visitor say a time is wrong. The mosque decides whether to change it. */
export default function ReportTime({ mosqueId, lang }: { mosqueId: string; lang: Lang }) {
  const bn = lang === 'bn';
  const [prayer, setPrayer] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.rpc('report_wrong_time', { target: mosqueId, which: prayer, suggested: null, message: text });
    setNote(
      error
        ? { ok: false, text: errorText(error, lang) }
        : { ok: true, text: bn ? 'ধন্যবাদ। দায়িত্বশীল ব্যক্তি এটি যাচাই করবেন।' : 'Thank you. The person who looks after this page will check it.' }
    );
    if (!error) setText('');
    setBusy(false);
  }

  return (
    <details className="mt-4">
      <summary className="cursor-pointer text-sm font-semibold text-emerald-800">{bn ? 'সময় ভুল আছে? জানান' : 'Is a time wrong? Tell us'}</summary>
      <form onSubmit={send} className="mt-3 space-y-3 rounded-xl bg-[#faf8f5] p-4">
        <Field label={bn ? 'কোন নামাজ?' : 'Which prayer?'}>
          <select required value={prayer} onChange={(e) => setPrayer(e.target.value)} className={inputClass}>
            <option value="">{bn ? 'বেছে নিন' : 'Choose'}</option>
            {PRAYERS.map((p) => <option key={p.key} value={p.key}>{p[lang]}</option>)}
          </select>
        </Field>
        <Field label={bn ? 'সঠিক সময় কত?' : 'What is the correct time?'}>
          <input required maxLength={300} value={text} onChange={(e) => setText(e.target.value)} className={inputClass} />
        </Field>
        <NoteBox note={note} />
        <button type="submit" disabled={busy} className={mainButton}>{bn ? 'পাঠান' : 'Send'}</button>
      </form>
    </details>
  );
}
