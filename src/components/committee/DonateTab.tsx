'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { errorText } from '@/lib/errors';
import { WALLETS, formatDay, num, toEnDigits, validWallet } from '@/lib/mosqueInfo';
import type { TabProps } from './Dashboard';
import Needs from './Needs';
import { Field, NoteBox, Section, inputClass, mainButton, type Note } from './ui';

const COPY = {
  en: {
    title: 'Where donations go', hint: 'Money goes straight to these accounts. Jamat Finder never receives it. Use an account that belongs to the mosque, not to one person.',
    number: 'number', type: 'Account type', Personal: 'Personal', Merchant: 'Merchant', holder: 'Account holder name', holderHint: 'Donors compare this with the name in their app.',
    bank: 'Bank account', bank_name: 'Bank name', bank_account_name: 'Account name', bank_account_number: 'Account number', bank_branch: 'Branch', bank_routing_number: 'Routing number',
    message: 'Message to donors (optional)', bad: 'is not a correct mobile number. It has 11 digits and starts with 01.', needName: 'Add the account holder name for',
    bankMissing: 'A bank account needs the bank name, account name and account number.', check: 'I compared every number with the real account.', needCheck: 'Please compare the numbers, then tick the box.',
    save: 'Save donation details', busy: 'Saving...', saved: 'Saved. Donors see these details now.', history: 'Changes to donation details', historyHint: 'If you do not recognise a change, change your password and contact us.',
  },
  bn: {
    title: 'দান যেখানে যাবে', hint: 'টাকা সরাসরি এই হিসাবে যায়। জামাত ফাইন্ডার কোনো টাকা গ্রহণ করে না। কোনো ব্যক্তির নয়, মসজিদের নিজস্ব হিসাব ব্যবহার করুন।',
    number: 'নম্বর', type: 'হিসাবের ধরন', Personal: 'পার্সোনাল', Merchant: 'মার্চেন্ট', holder: 'হিসাবধারীর নাম', holderHint: 'দাতারা তাঁদের অ্যাপে দেখানো নামের সঙ্গে এটি মিলিয়ে দেখেন।',
    bank: 'ব্যাংক হিসাব', bank_name: 'ব্যাংকের নাম', bank_account_name: 'হিসাবের নাম', bank_account_number: 'হিসাব নম্বর', bank_branch: 'শাখা', bank_routing_number: 'রাউটিং নম্বর',
    message: 'দাতাদের জন্য বার্তা (ঐচ্ছিক)', bad: 'সঠিক মোবাইল নম্বর নয়। নম্বরটি ১১ সংখ্যার এবং ০১ দিয়ে শুরু হবে।', needName: 'হিসাবধারীর নাম দিন:',
    bankMissing: 'ব্যাংক হিসাবের জন্য ব্যাংকের নাম, হিসাবের নাম ও হিসাব নম্বর দিতে হবে।', check: 'আমি প্রতিটি নম্বর আসল হিসাবের সঙ্গে মিলিয়ে দেখেছি।', needCheck: 'নম্বরগুলো মিলিয়ে দেখে ঘরে টিক দিন।',
    save: 'দানের তথ্য সংরক্ষণ করুন', busy: 'সংরক্ষণ হচ্ছে...', saved: 'সংরক্ষণ হয়েছে। দাতারা এখন এই তথ্য দেখছেন।', history: 'দানের তথ্যে পরিবর্তন', historyHint: 'কোনো পরিবর্তন অচেনা মনে হলে পাসওয়ার্ড বদলান এবং আমাদের জানান।',
  },
};
const BANK = ['bank_name', 'bank_account_name', 'bank_account_number', 'bank_branch', 'bank_routing_number'] as const;

export default function DonateTab({ mosque, lang, save, busy, extended }: TabProps) {
  const t = COPY[lang];
  const keys = [
    ...WALLETS.flatMap((w) => [`${w.key}_number`, ...(w.typed ? [`${w.key}_type`] : []), ...(extended ? [`${w.key}_name`] : [])]),
    ...BANK, 'donation_note',
  ];
  const [form, setForm] = useState<Record<string, string>>(() => Object.fromEntries(keys.map((k) => [k, mosque[k] ?? ''])));
  const [checked, setChecked] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const [history, setHistory] = useState<{ id: string; changed_at: string }[]>([]);
  const set = (key: string, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setChecked(false);
  };

  const loadHistory = useCallback(async () => {
    if (!extended) return;
    const { data } = await supabase.from('donation_changes').select('id, changed_at').eq('mosque_id', mosque.id).order('changed_at', { ascending: false }).limit(10);
    setHistory(data ?? []);
  }, [extended, mosque.id]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the request finishes
    loadHistory();
  }, [loadHistory]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const fail = (text: string) => setNote({ ok: false, text });
    const clean: Record<string, string | null> = Object.fromEntries(keys.map((k) => [k, form[k].trim() || null]));
    for (const w of WALLETS) {
      const value = clean[`${w.key}_number`];
      if (!value) continue;
      const digits = toEnDigits(value).replace(/[\s-]/g, '').replace(/^\+?880/, '0');
      if (!validWallet(digits, w.key)) return fail(`${w[lang]} ${t.number}: ${num(value, lang)} ${t.bad}`);
      if (extended && !clean[`${w.key}_name`]) return fail(`${t.needName} ${w[lang]}`);
      clean[`${w.key}_number`] = digits;
      if (w.typed) clean[`${w.key}_type`] ||= 'Personal';
    }
    if (BANK.some((k) => clean[k]) && !(clean.bank_name && clean.bank_account_name && clean.bank_account_number)) return fail(t.bankMissing);
    if (clean.bank_account_number) clean.bank_account_number = toEnDigits(clean.bank_account_number);
    if (clean.bank_routing_number) clean.bank_routing_number = toEnDigits(clean.bank_routing_number);
    if (!checked) return fail(t.needCheck);
    const error = await save(clean);
    setNote(error ? { ok: false, text: errorText(error, lang) } : { ok: true, text: t.saved });
    if (!error) {
      setForm(Object.fromEntries(keys.map((k) => [k, clean[k] ?? ''])));
      setChecked(false);
      loadHistory();
    }
  }

  // Once people can pay, the needs are what the committee comes back to change.
  const ready = WALLETS.some((w) => mosque[`${w.key}_number`]) || Boolean(mosque.bank_account_number);
  return (
    <>
      {ready && <Needs mosqueId={mosque.id} lang={lang} />}
      <Section title={t.title} hint={t.hint}>
        <form onSubmit={submit} className="space-y-4">
          {WALLETS.map((w) => (
            <fieldset key={w.key} className={`space-y-3 rounded-xl border p-4 ${w.tone}`}>
              <legend className="px-1 font-bold">{w[lang]}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={`${w[lang]} ${t.number}`}>
                  <input inputMode="tel" maxLength={20} value={form[`${w.key}_number`]} onChange={(e) => set(`${w.key}_number`, e.target.value)} placeholder="01XXXXXXXXX" className={inputClass} />
                </Field>
                {w.typed && (
                  <Field label={t.type}>
                    <select value={form[`${w.key}_type`] || 'Personal'} onChange={(e) => set(`${w.key}_type`, e.target.value)} className={inputClass}>
                      <option value="Personal">{t.Personal}</option>
                      <option value="Merchant">{t.Merchant}</option>
                    </select>
                  </Field>
                )}
                {extended && (
                  <Field label={t.holder}>
                    <input maxLength={120} value={form[`${w.key}_name`]} onChange={(e) => set(`${w.key}_name`, e.target.value)} className={inputClass} />
                  </Field>
                )}
              </div>
            </fieldset>
          ))}
          {extended && <p className="text-sm text-[#6b5145]">{t.holderHint}</p>}
          <fieldset className="rounded-xl border border-[#e8d9c2] p-4">
            <legend className="px-1 font-bold text-[#173f4a]">{t.bank}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {BANK.map((k) => <Field key={k} label={t[k]}><input maxLength={120} value={form[k]} onChange={(e) => set(k, e.target.value)} className={inputClass} /></Field>)}
            </div>
          </fieldset>
          <Field label={t.message}><textarea rows={2} maxLength={500} value={form.donation_note} onChange={(e) => set('donation_note', e.target.value)} className={inputClass} /></Field>
          <label className="flex cursor-pointer items-start gap-3 font-medium">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#173f4a]" /> {t.check}
          </label>
          <NoteBox note={note} />
          <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.busy : t.save}</button>
        </form>
        {history.length > 0 && (
          <div className="border-t border-[#e8d9c2] pt-4 text-sm">
            <h3 className="font-bold">{t.history}</h3>
            <p className="text-[#6b5145]">{t.historyHint}</p>
            <ul className="mt-2 space-y-1">{history.map((h) => <li key={h.id}>{formatDay(h.changed_at, lang)}</li>)}</ul>
          </div>
        )}
      </Section>
      {!ready && <Needs mosqueId={mosque.id} lang={lang} />}
    </>
  );
}
