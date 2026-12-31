'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import QRCode from 'qrcode';
import { supabase } from '@/lib/supabase';
import { localizeMosqueName } from '@/lib/bnMosque';
import { useLang } from '@/lib/useLang';
import LanguageToggle from '@/components/LanguageToggle';
import { mainButton } from '@/components/committee/ui';

function Poster() {
  const id = useParams()?.id as string;
  const lang = useLang();
  const bn = lang === 'bn';
  const [name, setName] = useState<string | null>(null);
  const [qr, setQr] = useState('');
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase.from('mosques').select('name').eq('id', id).maybeSingle().then(({ data }) => (data ? setName(data.name) : setMissing(true)));
    QRCode.toDataURL(`https://www.jamatfinderbd.com/mosque/${id}`, { width: 900, margin: 1, errorCorrectionLevel: 'M' }).then(setQr);
  }, [id]);

  if (missing) return <p className="p-10 text-center">{bn ? 'মসজিদ পাওয়া যায়নি।' : 'Mosque not found.'}</p>;
  if (!name || !qr) return <p className="p-10 text-center">{bn ? 'পোস্টার তৈরি হচ্ছে...' : 'Making the poster...'}</p>;
  return (
    <div className="min-h-screen bg-white text-[#1b4332]">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 p-4 print:hidden">
        <Link href={`/mosque/${id}`} className="font-semibold underline">{bn ? 'মসজিদের পাতা' : 'Mosque page'}</Link>
        <div className="flex items-center gap-3">
          <LanguageToggle variant="light" />
          <button type="button" onClick={() => window.print()} className={mainButton}>{bn ? 'প্রিন্ট করুন' : 'Print'}</button>
        </div>
      </div>
      <article className="mx-auto max-w-xl px-6 py-8 text-center">
        <div className="rounded-3xl border-4 border-[#1b4332] px-6 py-10">
          <h1 className="text-4xl font-bold leading-tight">{localizeMosqueName(name, undefined, lang)}</h1>
          <p className="mt-4 text-xl font-semibold">
            {bn ? 'মোবাইল ক্যামেরা দিয়ে স্ক্যান করুন' : 'Scan with your phone camera'}
          </p>
          <img src={qr} alt="QR" className="mx-auto my-6 w-72" />
          <p className="text-lg">{bn ? 'জামাতের সময় · নোটিশ · দান' : 'Jamaat times · Notices · Donations'}</p>
          <p className="mt-6 text-base font-semibold">jamatfinderbd.com</p>
        </div>
      </article>
    </div>
  );
}

export default function PosterPage() {
  return (
    <Suspense fallback={null}>
      <Poster />
    </Suspense>
  );
}
