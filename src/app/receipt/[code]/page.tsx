'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { methodName } from '@/lib/donations';
import { localizeMosqueName } from '@/lib/bnMosque';
import { formatDay, taka } from '@/lib/mosqueInfo';
import { useLang } from '@/lib/useLang';
import LanguageToggle from '@/components/LanguageToggle';
import { mainButton } from '@/components/committee/ui';

const COPY = {
  en: {
    loading: 'Opening your receipt...', missing: 'This receipt was not found. Check the link.', failed: 'Could not open the receipt. Check your internet and refresh the page.',
    home: 'Mosque page', print: 'Print', confirmed: 'Donation receipt', pending: 'Waiting for the mosque to confirm', rejected: 'The mosque could not find this payment',
    pendingHint: 'Save this link and come back later. The receipt will be ready after the mosque finds your payment.',
    rejectedHint: 'Check the transaction ID with the mosque. If it was typed wrongly, you can record the donation again.',
    amount: 'Amount', project: 'For', general: 'General donation', date: 'Recorded on', checked: 'Confirmed on', method: 'Sent by', trx: 'Transaction ID', name: 'Donor', anon: 'Anonymous donor', done: 'The work you donated for is finished, alhamdulillah',
    foot: 'The mosque committee confirmed receiving this payment. The money went straight to the mosque. Recorded through jamatfinderbd.com.',
  },
  bn: {
    loading: 'রসিদ খোলা হচ্ছে...', missing: 'রসিদটি পাওয়া যায়নি। লিংকটি মিলিয়ে দেখুন।', failed: 'রসিদ খোলা যায়নি। ইন্টারনেট দেখে পাতাটি আবার খুলুন।',
    home: 'মসজিদের পাতা', print: 'প্রিন্ট করুন', confirmed: 'দানের রসিদ', pending: 'মসজিদের নিশ্চিত করা বাকি আছে', rejected: 'মসজিদ এই টাকা খুঁজে পায়নি',
    pendingHint: 'লিংকটি রেখে দিন এবং পরে আবার দেখুন। মসজিদ টাকা মিলিয়ে দেখার পর রসিদ তৈরি হবে।',
    rejectedHint: 'মসজিদের সঙ্গে ট্রানজেকশন আইডি মিলিয়ে নিন। ভুল লেখা হয়ে থাকলে আবার জমা দিতে পারবেন।',
    amount: 'পরিমাণ', project: 'যে কাজের জন্য', general: 'সাধারণ দান', date: 'জমা দেওয়ার তারিখ', checked: 'নিশ্চিত হওয়ার তারিখ', method: 'যেভাবে পাঠানো হয়েছে', trx: 'ট্রানজেকশন আইডি', name: 'দাতা', anon: 'নাম প্রকাশে অনিচ্ছুক', done: 'আলহামদুলিল্লাহ, আপনার দানের কাজটি শেষ হয়েছে',
    foot: 'মসজিদ কমিটি এই টাকা পাওয়ার কথা নিশ্চিত করেছে। টাকা সরাসরি মসজিদে গেছে। jamatfinderbd.com-এর মাধ্যমে তথ্য সংরক্ষিত।',
  },
};
type Data = {
  mosque_id: string; mosque: string; address: string; project: string | null; amount: number; method: string; trx_id: string;
  donor_name: string | null; status: 'pending' | 'confirmed' | 'rejected'; created_at: string; reviewed_at: string | null;
  finished?: boolean; done_photo?: string | null; done_note?: string | null;
};

function Receipt() {
  const code = useParams()?.code as string;
  const lang = useLang();
  const t = COPY[lang];
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<'loading' | 'missing' | 'failed' | 'ready'>('loading');

  useEffect(() => {
    if (!code) return;
    supabase.rpc('get_receipt', { code }).then(({ data, error }) => {
      setData(data as Data | null);
      // 22P02: the link does not contain a valid code
      setState(error && error.code !== '22P02' ? 'failed' : data ? 'ready' : 'missing');
    });
  }, [code]);

  if (state !== 'ready' || !data) return <p className="p-10 text-center">{t[state === 'ready' ? 'missing' : state]}</p>;
  const lines: [string, string][] = [
    [t.project, data.project ?? t.general],
    [t.name, data.donor_name ?? t.anon],
    [t.method, methodName(data.method, lang)],
    [t.trx, data.trx_id],
    [t.date, formatDay(data.created_at, lang)],
    ...(data.status === 'confirmed' && data.reviewed_at ? [[t.checked, formatDay(data.reviewed_at, lang)] as [string, string]] : []),
  ];
  return (
    <div className="min-h-screen bg-[#fbf5ea] text-[#33211a] print:bg-white">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3 p-4 print:hidden">
        <Link href={`/mosque/${data.mosque_id}`} className="font-semibold text-[#173f4a] underline">{t.home}</Link>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          {data.status === 'confirmed' && <button type="button" onClick={() => window.print()} className={mainButton}>{t.print}</button>}
        </div>
      </div>
      <main className="mx-auto max-w-lg px-4 pb-10">
        <article className={`overflow-hidden rounded-[18px] border-2 bg-white ${data.status === 'confirmed' ? 'border-[#173f4a]' : 'border-dashed border-[#9c4a2f]'}`}>
          <div className={`px-6 pt-5 pb-3 ${data.status === 'confirmed' ? 'bg-[#173f4a] text-[#fff9ee]' : 'bg-[#fbe3b8] text-[#643a00]'}`}>
            <p className="font-semibold">{t[data.status]}</p>
            <h1 className="mt-1 text-[26px] font-bold">{localizeMosqueName(data.mosque, undefined, lang)}</h1>
            <p className="text-sm">{localizeMosqueName(data.address, undefined, lang)}</p>
          </div>
          <div className="px-6 pb-6">
          <p className="mt-5 text-sm">{t.amount}</p>
          <p className="font-heading text-[40px] font-bold leading-tight text-[#9c4a2f]">{taka(data.amount, lang)}</p>
          <dl className="mt-4 divide-y divide-[#e8d9c2]">
            {lines.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#6b5145]">{label}</dt>
                <dd className="break-all text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 border-t border-[#e8d9c2] pt-4 text-sm text-[#5a4338]">
            {data.status === 'confirmed' ? t.foot : data.status === 'pending' ? t.pendingHint : t.rejectedHint}
          </p>
          </div>
        </article>
        {data.finished && data.status !== 'rejected' && (
          <section className="mt-4 overflow-hidden rounded-[18px] border border-[#e8d9c2] bg-white print:hidden">
            {data.done_photo && <img src={data.done_photo} alt={data.project ?? ''} className="aspect-[4/3] w-full object-cover" />}
            <div className="p-5">
              <h2 className="text-xl font-bold text-[#14532d]">{t.done}</h2>
              <p className="mt-1 font-semibold">{data.project}</p>
              {data.done_note && <p className="mt-1 whitespace-pre-line">{data.done_note}</p>}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function ReceiptPage() {
  return (
    <Suspense fallback={null}>
      <Receipt />
    </Suspense>
  );
}
