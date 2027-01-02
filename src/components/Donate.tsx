'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Copy } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { methodName } from '@/lib/donations';
import { WALLETS, num, taka, toEnDigits } from '@/lib/mosqueInfo';
import type { Lang } from '@/lib/useLang';
import { Field, NoteBox, inputClass, mainButton, type Note } from './committee/ui';

/** What the donor writes in the payment's reference box, so the mosque can see it came through this site. */
const MARK = 'JF';
const AMOUNTS = [20, 50, 100, 500, 1000];

const COPY = {
  en: {
    intro: (m: string) => `Fill in these details and you will get the mosque's ${m} number.`, number: 'donation', name: 'Your name', hide: 'Keep my name private',
    nameHint: 'Only the mosque committee and Jamat Finder see your name. It is never shown to the public.',
    hideHint: 'We will not save your name. The mosque may still see it in its own bKash or bank account.',
    amount: 'How much would you like to give?', other: 'Or type any amount (taka)', hidden: 'Name kept private', forWhat: 'What is it for?', general: 'Whatever the mosque needs most', next: (m: string) => `Show the ${m} number`, nextMany: 'Show the number',
    badAmount: 'Enter the amount in whole taka.', badName: 'Write your name, or tick "Keep my name private".',
    change: 'Change', using: 'How will you send it?', send: (a: string) => `Send ${a} to this number`, sendBank: (a: string) => `Send ${a} to this account`, holder: 'Account name', check: 'Check that your app shows this name before you confirm.',
    ref: 'In the Reference box, write', refWhy: 'This shows the mosque that your donation came through Jamat Finder.', copy: 'Copy', copied: 'Copied',
    bank: 'Bank', branch: 'Branch', routing: 'Routing number', trx: 'After paying, paste the transaction ID here', trxHint: 'It is in the message you get after paying. You can leave this page to pay. Your details will still be here.',
    done: 'Done', busy: 'Saving...', badTrx: 'Check the transaction ID. It has letters and numbers, without spaces.', twice: 'This transaction ID has already been recorded.',
    thanks: 'JazakAllahu khairan. May Allah accept your donation.', after: 'The mosque can now see your donation and transaction ID.', receipt: 'See my receipt', again: 'Donate again',
    follow: 'Want to see the finished work?', followHint: 'Leave your email and we will send you one message when the mosque finishes it. The mosque does not see your email.', email: 'Your email (optional)', followSend: 'Tell me when it is finished', followed: 'Done. We will email you when the work is finished, in sha Allah.', badEmail: 'Check the email address.',
    later: 'Keep your receipt link. When the work is finished, you will see the photo there.',
  },
  bn: {
    intro: (m: string) => `এই তথ্যগুলো দিলেই মসজিদের ${m} নম্বর পাবেন।`, number: 'দানের', name: 'আপনার নাম', hide: 'আমার নাম গোপন রাখুন',
    nameHint: 'শুধু মসজিদ কমিটি ও জামাত ফাইন্ডার আপনার নাম দেখবে। সবার সামনে কখনো দেখানো হবে না।',
    hideHint: 'আমরা আপনার নাম সংরক্ষণ করব না। তবে মসজিদ নিজের বিকাশ বা ব্যাংক হিসাবে নামটি দেখতে পারে।',
    amount: 'কত টাকা দিতে চান?', other: 'অথবা যেকোনো পরিমাণ লিখুন (টাকা)', hidden: 'নাম গোপন থাকবে', forWhat: 'কোন কাজের জন্য?', general: 'মসজিদের যেখানে বেশি প্রয়োজন', next: (m: string) => `${m} নম্বর দেখুন`, nextMany: 'নম্বর দেখুন',
    badAmount: 'পূর্ণ টাকায় পরিমাণ লিখুন।', badName: 'আপনার নাম লিখুন, অথবা "আমার নাম গোপন রাখুন" ঘরে টিক দিন।',
    change: 'বদলান', using: 'কীভাবে পাঠাবেন?', send: (a: string) => `এই নম্বরে ${a} পাঠান`, sendBank: (a: string) => `এই হিসাবে ${a} পাঠান`, holder: 'হিসাবের নাম', check: 'নিশ্চিত করার আগে অ্যাপে এই নামটি মিলিয়ে নিন।',
    ref: 'রেফারেন্স ঘরে লিখুন', refWhy: 'এতে মসজিদ বুঝবে, দানটি জামাত ফাইন্ডারের মাধ্যমে এসেছে।', copy: 'কপি', copied: 'কপি হয়েছে',
    bank: 'ব্যাংক', branch: 'শাখা', routing: 'রাউটিং নম্বর', trx: 'টাকা পাঠানোর পর ট্রানজেকশন আইডি এখানে দিন', trxHint: 'টাকা পাঠানোর পর যে মেসেজ পাবেন, তাতে এটি থাকে। টাকা পাঠাতে এই পাতা থেকে বের হলেও আপনার তথ্য থেকে যাবে।',
    done: 'সম্পন্ন করুন', busy: 'সংরক্ষণ হচ্ছে...', badTrx: 'ট্রানজেকশন আইডি মিলিয়ে দেখুন। এতে ইংরেজি অক্ষর ও সংখ্যা থাকে, ফাঁকা জায়গা থাকে না।', twice: 'এই ট্রানজেকশন আইডি আগেই জমা দেওয়া হয়েছে।',
    thanks: 'জাযাকাল্লাহু খাইরান। আল্লাহ আপনার দান কবুল করুন।', after: 'মসজিদ এখন আপনার দান ও ট্রানজেকশন আইডি দেখতে পাবে।', receipt: 'আমার রসিদ দেখুন', again: 'আবার দান করুন',
    follow: 'শেষ হওয়া কাজটি দেখতে চান?', followHint: 'ইমেইল দিলে মসজিদ কাজ শেষ করার পর আমরা আপনাকে একটি বার্তা পাঠাব। মসজিদ আপনার ইমেইল দেখবে না।', email: 'আপনার ইমেইল (ঐচ্ছিক)', followSend: 'কাজ শেষ হলে জানান', followed: 'ঠিক আছে। কাজ শেষ হলে আপনাকে ইমেইলে জানাব, ইনশাআল্লাহ।', badEmail: 'ইমেইল ঠিকানা মিলিয়ে দেখুন।',
    later: 'রসিদের লিংকটি রেখে দিন। কাজ শেষ হলে সেখানে ছবি দেখতে পাবেন।',
  },
};
const ACCOUNT_BN: Record<string, string> = { Personal: 'পার্সোনাল', Merchant: 'মার্চেন্ট', Agent: 'এজেন্ট' };

function CopyButton({ value, copy, copied }: { value: string; copy: string; copied: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={`${copy} ${value}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          // The text stays on screen, so it can still be copied by hand.
        }
      }}
      className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-[#173f4a] shadow-sm ring-1 ring-black/10"
    >
      {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {done ? copied : copy}
    </button>
  );
}

const blank = { amount: '', name: '', hide: false, work: '', via: '', paying: false, trx: '' };
type Draft = typeof blank;

/** Paying happens in another app, and phones often reload this page afterwards, so the donor's place is kept on their own phone. */
function savedDraft(key: string): Draft {
  try {
    return { ...blank, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
  } catch {
    return blank;
  }
}

/** Shown after giving for one need. Emails are only asked for once the site can really send them. */
function Follow({ code, lang }: { code: string; lang: Lang }) {
  const t = COPY[lang];
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  if (process.env.NEXT_PUBLIC_DONOR_EMAILS !== 'on') return <p>{t.later}</p>;
  if (note?.ok) return <NoteBox note={note} />;
  return (
    <form
      noValidate
      className="space-y-3 rounded-xl bg-white p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setNote({ ok: false, text: t.badEmail });
        setBusy(true);
        const { error } = await supabase.rpc('follow_donation', { code, address: email.trim(), language: lang });
        setBusy(false);
        setNote(error ? { ok: false, text: errorText(error, lang) } : { ok: true, text: t.followed });
      }}
    >
      <div>
        <p className="font-bold">{t.follow}</p>
        <p className="text-sm text-[#5a4338]">{t.followHint}</p>
      </div>
      <Field label={t.email}><input type="email" autoComplete="email" maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></Field>
      <NoteBox note={note} />
      <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.busy : t.followSend}</button>
    </form>
  );
}

/** Two short details first, then the number to pay, then the transaction ID. The money goes straight to the mosque. */
export default function Donate({ mosque, lang, projects, start }: {
  mosque: { id: string } & Record<string, string | null>; lang: Lang; projects: { id: string; title: string }[]; start?: string;
}) {
  const t = COPY[lang];
  const key = `jf_give_${mosque.id}`;
  const methods = [...WALLETS.filter((w) => mosque[`${w.key}_number`]).map((w) => w.key as string), ...(mosque.bank_account_number ? ['bank'] : [])];
  const [f, setF] = useState(() => (start ? { ...savedDraft(key), work: start, paying: false } : savedDraft(key)));
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const [code, setCode] = useState('');
  const [forWork, setForWork] = useState(false);
  const put = (values: Partial<Draft>) => {
    setNote(null);
    setF((old) => ({ ...old, ...values }));
  };

  useEffect(() => {
    if (f.paying) localStorage.setItem(key, JSON.stringify(f));
    else localStorage.removeItem(key);
  }, [f, key]);

  const via = methods.includes(f.via) ? f.via : methods[0];
  const wallet = WALLETS.find((w) => w.key === via);
  const paid = Number(toEnDigits(f.amount).replace(/[,\s]/g, ''));
  const only = methods.length === 1 ? methodName(methods[0], lang) : '';

  function showNumber(e: React.FormEvent) {
    e.preventDefault();
    if (!f.hide && !f.name.trim()) return setNote({ ok: false, text: t.badName });
    if (!Number.isInteger(paid) || paid < 1 || paid > 10000000) return setNote({ ok: false, text: t.badAmount });
    setNote(null);
    // A name typed before choosing to stay private is thrown away.
    // If the phone reloads the page after paying, it opens at the donation part again.
    window.history.replaceState(window.history.state, '', '#donate');
    put({ paying: true, name: f.hide ? '' : f.name.trim() });
  }

  async function finish(e: React.FormEvent) {
    e.preventDefault();
    const trx = toEnDigits(f.trx).replace(/\s/g, '').toUpperCase();
    if (!/^[A-Z0-9/._-]{4,40}$/.test(trx)) return setNote({ ok: false, text: t.badTrx });
    const work = projects.some((p) => p.id === f.work) ? f.work : null;
    setBusy(true);
    setNote(null);
    const { data, error } = await supabase.rpc('record_donation', {
      target: mosque.id, work, paid, via, trx, donor: f.hide ? null : f.name,
    });
    setBusy(false);
    if (error) return setNote({ ok: false, text: error.code === '23505' ? t.twice : errorText(error, lang) });
    setF(blank);
    setForWork(work !== null);
    setCode(data as string);
  }

  if (code)
    return (
      <div role="status" className="mt-4 space-y-3 rounded-xl border border-[#b9cdd0] bg-[#e4eff0] p-4 text-[#173f4a]">
        <p className="text-lg font-bold">{t.thanks}</p>
        <p>{t.after}</p>
        {forWork && <Follow code={code} lang={lang} />}
        <Link href={`/receipt/${code}`} className={`${mainButton} w-full`}>{t.receipt}</Link>
        <button type="button" onClick={() => setCode('')} className="min-h-11 cursor-pointer text-sm font-semibold underline underline-offset-2">{t.again}</button>
      </div>
    );

  if (!f.paying)
    return (
      <form onSubmit={showNumber} noValidate className="mt-4 space-y-4">
        <p className="font-semibold">{t.intro(only || t.number)}</p>
        <div>
          {!f.hide && <Field label={t.name}><input maxLength={80} autoComplete="name" value={f.name} onChange={(e) => put({ name: e.target.value })} className={inputClass} /></Field>}
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input type="checkbox" checked={f.hide} onChange={(e) => put({ hide: e.target.checked })} className="h-5 w-5 accent-[#173f4a]" /> {t.hide}
          </label>
          <p className="text-sm text-[#6b5145]">{f.hide ? t.hideHint : t.nameHint}</p>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-[#4a342a]">{t.amount}</legend>
          <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {AMOUNTS.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={paid === a}
                onClick={() => put({ amount: String(a) })}
                className={`min-h-12 cursor-pointer rounded-xl border text-lg font-bold ${paid === a ? 'border-[#9c4a2f] bg-[#9c4a2f] text-[#fff9ee]' : 'border-[#cdbba3] bg-white text-[#173f4a]'}`}
              >
                {taka(a, lang)}
              </button>
            ))}
          </div>
          <Field label={t.other}><input inputMode="numeric" maxLength={14} value={lang === 'bn' ? num(f.amount, lang) : toEnDigits(f.amount)} onChange={(e) => put({ amount: toEnDigits(e.target.value) })} className={inputClass} /></Field>
        </fieldset>
        {projects.length > 0 && (
          <Field label={t.forWhat}>
            <select value={f.work} onChange={(e) => put({ work: e.target.value })} className={inputClass}>
              <option value="">{t.general}</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </Field>
        )}
        <NoteBox note={note} />
        <button type="submit" className={`${mainButton} w-full`}>{only ? t.next(only) : t.nextMany}</button>
      </form>
    );

  const number = (wallet ? mosque[`${via}_number`] : mosque.bank_account_number) ?? '';
  const holder = wallet ? mosque[`${via}_name`] : mosque.bank_account_name;
  const type = mosque[`${via}_type`];
  return (
    <form onSubmit={finish} noValidate className="mt-4 space-y-4">
      <p className="flex items-center justify-between gap-3 border-b border-[#e8d9c2] pb-2">
        <span className="min-w-0 break-words">
          <strong>{taka(paid, lang)}</strong> · {f.hide ? t.hidden : f.name}
          {projects.some((p) => p.id === f.work) && <span className="block text-sm text-[#5a4338]">{projects.find((p) => p.id === f.work)!.title}</span>}
        </span>
        <button type="button" onClick={() => put({ paying: false })} className="min-h-11 shrink-0 cursor-pointer text-sm font-semibold underline">{t.change}</button>
      </p>
      {methods.length > 1 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-[#4a342a]">{t.using}</legend>
          <div className="flex flex-wrap gap-2">
            {methods.map((m) => (
              <label key={m} className={`inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 font-semibold focus-within:ring-2 focus-within:ring-[#9c4a2f] ${m === via ? 'border-[#173f4a] bg-[#173f4a] text-white' : 'border-[#cdbba3]'}`}>
                <input type="radio" name="via" checked={m === via} onChange={() => put({ via: m })} className="sr-only" /> {methodName(m, lang)}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className={`rounded-xl border p-4 ${wallet?.tone ?? 'border-[#e8d9c2] bg-[#fbf5ea]'}`}>
        <p className="font-bold">{(wallet ? t.send : t.sendBank)(taka(paid, lang))}</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm">{methodName(via, lang)}{type && ` · ${lang === 'bn' ? ACCOUNT_BN[type] ?? type : type}`}</p>
            <p className="break-all text-2xl font-bold tabular-nums text-[#33211a]">{num(number, lang)}</p>
          </div>
          <CopyButton value={number} copy={t.copy} copied={t.copied} />
        </div>
        {holder && <p className="mt-1 text-sm text-[#4a342a]">{t.holder}: <strong>{holder}</strong>. {t.check}</p>}
        {!wallet && (
          <dl className="mt-2 space-y-1 text-sm text-[#4a342a]">
            {[[t.bank, mosque.bank_name], [t.branch, mosque.bank_branch], [t.routing, mosque.bank_routing_number && num(mosque.bank_routing_number, lang)]].map(([label, value]) =>
              value ? <div key={label} className="flex gap-2"><dt>{label}:</dt><dd className="font-semibold">{value}</dd></div> : null
            )}
          </dl>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl bg-[#fbe3b8] p-4 text-[#643a00]">
        <div>
          <p className="font-bold">{t.ref} <span className="ml-1 rounded-md bg-white px-2 py-0.5 text-xl">{MARK}</span></p>
          <p className="mt-1 text-sm">{t.refWhy}</p>
        </div>
        <CopyButton value={MARK} copy={t.copy} copied={t.copied} />
      </div>
      <div>
        <Field label={t.trx}><input maxLength={50} autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} value={f.trx} onChange={(e) => put({ trx: e.target.value })} className={inputClass} /></Field>
        <p className="mt-1 text-sm text-[#6b5145]">{t.trxHint}</p>
      </div>
      <NoteBox note={note} />
      <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.busy : t.done}</button>
    </form>
  );
}
