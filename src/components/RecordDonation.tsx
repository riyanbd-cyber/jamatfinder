'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { methodName } from '@/lib/donations';
import { toEnDigits } from '@/lib/mosqueInfo';
import type { Lang } from '@/lib/useLang';
import { Field, NoteBox, inputClass, mainButton, type Note } from './committee/ui';

const COPY = {
  en: {
    open: 'I have donated', intro: 'Tell the mosque about your donation. They will find it in their own account and confirm it.',
    amount: 'How much did you send? (taka)', how: 'How did you send it?', choose: 'Choose', forWhat: 'What is it for?', general: 'Whatever the mosque needs most',
    trx: 'Transaction ID', trxHint: 'You can find it in the message or receipt from your app or bank.',
    nameQ: 'Would you like to share your name?', hide: 'Keep my name private', show: 'Share my name with the mosque', name: 'Your name',
    showHint: 'The mosque committee and Jamat Finder will see your name. It is never shown on the public page.',
    hideHint: 'We will not save your name. The mosque may still see your name or number in its own bKash or bank account.',
    send: 'Save my donation', busy: 'Saving...', thanks: 'JazakAllahu khairan. Your donation has been recorded.',
    after: 'Your receipt will be ready once the mosque confirms the payment. Save this link to open it again.', receipt: 'Open my receipt', again: 'Record another donation',
    badAmount: 'Enter the amount in whole taka.', badTrx: 'Check the transaction ID. It has letters and numbers, without spaces.', twice: 'This transaction ID has already been recorded.',
  },
  bn: {
    open: 'আমি দান করেছি', intro: 'আপনার দানের কথা মসজিদকে জানান। তাঁরা নিজেদের হিসাবে টাকাটি মিলিয়ে নিশ্চিত করবেন।',
    amount: 'কত টাকা পাঠিয়েছেন?', how: 'কীভাবে পাঠিয়েছেন?', choose: 'বেছে নিন', forWhat: 'কোন কাজের জন্য?', general: 'মসজিদের যেখানে বেশি প্রয়োজন',
    trx: 'ট্রানজেকশন আইডি', trxHint: 'আপনার অ্যাপ বা ব্যাংকের মেসেজে অথবা রসিদে এটি পাবেন।',
    nameQ: 'আপনার নাম জানাতে চান?', hide: 'আমার নাম গোপন রাখুন', show: 'মসজিদকে আমার নাম জানান', name: 'আপনার নাম',
    showHint: 'মসজিদ কমিটি ও জামাত ফাইন্ডার আপনার নাম দেখবে। সবার জন্য খোলা পাতায় এটি কখনো দেখানো হয় না।',
    hideHint: 'আমরা আপনার নাম সংরক্ষণ করব না। তবে মসজিদ নিজের বিকাশ বা ব্যাংক হিসাবে আপনার নাম বা নম্বর দেখতে পারে।',
    send: 'আমার দান সংরক্ষণ করুন', busy: 'সংরক্ষণ হচ্ছে...', thanks: 'জাযাকাল্লাহু খাইরান। আপনার দানের তথ্য সংরক্ষণ হয়েছে।',
    after: 'মসজিদ টাকা পাওয়া নিশ্চিত করলে আপনার রসিদ তৈরি হবে। পরে দেখার জন্য লিংকটি রেখে দিন।', receipt: 'আমার রসিদ দেখুন', again: 'আরেকটি দান জানান',
    badAmount: 'পূর্ণ টাকায় পরিমাণ লিখুন।', badTrx: 'ট্রানজেকশন আইডি মিলিয়ে দেখুন। এতে ইংরেজি অক্ষর ও সংখ্যা থাকে, ফাঁকা জায়গা থাকে না।', twice: 'এই ট্রানজেকশন আইডি আগেই জমা দেওয়া হয়েছে।',
  },
};

/** The donor pays the mosque directly, then records the payment here so the mosque can confirm it. */
export default function RecordDonation({ mosqueId, lang, methods, projects }: {
  mosqueId: string; lang: Lang; methods: string[]; projects: { id: string; title: string }[];
}) {
  const t = COPY[lang];
  const [amount, setAmount] = useState('');
  const [via, setVia] = useState(methods.length === 1 ? methods[0] : '');
  const [work, setWork] = useState('');
  const [trx, setTrx] = useState('');
  const [share, setShare] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const [code, setCode] = useState('');

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const paid = Number(toEnDigits(amount).replace(/[,\s]/g, ''));
    const id = toEnDigits(trx).replace(/\s/g, '').toUpperCase();
    if (!Number.isInteger(paid) || paid < 1 || paid > 10000000) return setNote({ ok: false, text: t.badAmount });
    if (!/^[A-Z0-9/._-]{4,40}$/.test(id)) return setNote({ ok: false, text: t.badTrx });
    setBusy(true);
    setNote(null);
    const { data, error } = await supabase.rpc('record_donation', {
      target: mosqueId, work: work || null, paid, via, trx: id, donor: share ? name.trim() : null,
    });
    setBusy(false);
    if (error) return setNote({ ok: false, text: error.code === '23505' ? t.twice : errorText(error, lang) });
    setCode(data as string);
  }

  if (code)
    return (
      <div role="status" className="mt-5 space-y-3 rounded-xl border border-[#b9cdd0] bg-[#e4eff0] p-4 text-[#173f4a]">
        <p className="font-bold">{t.thanks}</p>
        <p className="text-sm">{t.after}</p>
        <Link href={`/receipt/${code}`} className={mainButton}>{t.receipt}</Link>
        <button
          type="button"
          onClick={() => {
            setAmount('');
            setTrx('');
            setCode('');
          }}
          className="block cursor-pointer py-1 text-sm font-semibold underline underline-offset-2"
        >
          {t.again}
        </button>
      </div>
    );

  return (
    <details className="mt-5 rounded-xl border border-[#b9cdd0] bg-[#eff5f6]">
      <summary className="cursor-pointer p-4 font-bold text-[#173f4a]">{t.open}</summary>
      <form onSubmit={send} className="space-y-4 px-4 pb-4">
        <p className="text-sm text-[#5a4338]">{t.intro}</p>
        <Field label={t.amount}><input required inputMode="numeric" maxLength={14} value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} /></Field>
        <Field label={t.how}>
          <select required value={via} onChange={(e) => setVia(e.target.value)} className={inputClass}>
            <option value="">{t.choose}</option>
            {methods.map((m) => <option key={m} value={m}>{methodName(m, lang)}</option>)}
          </select>
        </Field>
        {projects.length > 0 && (
          <Field label={t.forWhat}>
            <select value={work} onChange={(e) => setWork(e.target.value)} className={inputClass}>
              <option value="">{t.general}</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </Field>
        )}
        <div>
          <Field label={t.trx}><input required maxLength={50} autoCapitalize="characters" autoComplete="off" value={trx} onChange={(e) => setTrx(e.target.value)} className={inputClass} /></Field>
          <p className="mt-1 text-xs text-[#6b5145]">{t.trxHint}</p>
        </div>
        <fieldset className="space-y-2">
          <legend className="mb-1.5 text-sm font-semibold text-[#4a342a]">{t.nameQ}</legend>
          {[false, true].map((yes) => (
            <label key={String(yes)} className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#cdbba3] bg-white px-3.5 py-3">
              <input type="radio" name="share" checked={share === yes} onChange={() => setShare(yes)} className="h-5 w-5 accent-[#173f4a]" /> {yes ? t.show : t.hide}
            </label>
          ))}
          <p className="text-xs text-[#6b5145]">{share ? t.showHint : t.hideHint}</p>
        </fieldset>
        {share && <Field label={t.name}><input required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></Field>}
        <NoteBox note={note} />
        <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.busy : t.send}</button>
      </form>
    </details>
  );
}
