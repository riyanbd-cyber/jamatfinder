'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import QRCode from 'qrcode';
import { supabase } from '@/lib/supabase';
import { localizeMosqueName } from '@/lib/bnMosque';
import { useLang } from '@/lib/useLang';
import LanguageToggle from '@/components/LanguageToggle';
import MosqueScene from '@/components/MosqueScene';
import { SKIES } from '@/lib/sky';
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
    <div className="min-h-screen pb-8 print:pb-0">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 p-4 print:hidden">
        <Link href={`/mosque/${id}`} className="font-semibold underline">{bn ? 'মসজিদের পাতা' : 'Mosque page'}</Link>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <button type="button" onClick={() => window.print()} className={mainButton}>{bn ? 'প্রিন্ট করুন' : 'Print'}</button>
        </div>
      </div>
      <article style={{ backgroundColor: SKIES.asr_jamat.bg, color: SKIES.asr_jamat.ink }} className="poster mx-auto flex aspect-[210/297] w-full max-w-[595px] flex-col items-center overflow-hidden text-center">
        <p className="font-heading px-[5%] pt-[6%] text-[1.5em] font-semibold leading-tight">{localizeMosqueName(name, undefined, lang)}</p>
        <h1 className="px-[4%] pt-[1.5%] text-[3em] font-bold">{bn ? 'জামাত কখন?' : 'When is the jamaat?'}</h1>
        <p className="font-heading text-[1.65em] font-semibold">{bn ? 'স্ক্যান করলেই জানবেন' : 'Scan to find out'}</p>
        <img src={qr} alt={bn ? 'মসজিদের পাতার কিউআর কোড' : "QR code for this mosque's page"} className="mt-[3%] w-[44%] rounded-[18px] bg-white p-[1.5%]" />
        <p className="mt-[2.5%] text-[1.1em] font-semibold">{bn ? 'জামাতের সময় · নোটিশ · দান' : 'Jamaat times · Notices · Donations'}</p>
        <div className="mt-auto w-full">
          <MosqueScene sky={SKIES.asr_jamat} ground={false} />
          <p className="bg-[#173f4a] py-[2.5%] text-[1.1em] font-semibold text-[#fff9ee]">jamatfinderbd.com</p>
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
