import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import LanguageToggle from './LanguageToggle';
import { Cornice } from './MosqueScene';

export default function PageTop({ back, href = '/', extra, children }: { back: string; href?: string; extra?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="print:hidden">
      <div className="bg-[#173f4a] text-[#fff9ee]">
        <div className="mx-auto max-w-3xl px-5 pb-3 pt-2">
          <div className="flex items-center justify-between gap-3">
            <Link href={href} className="inline-flex min-h-11 items-center gap-2 font-semibold">
              <ArrowLeft className="h-5 w-5" /> {back}
            </Link>
            <div className="-mr-2 flex items-center">
              {extra}
              <LanguageToggle />
            </div>
          </div>
          {children}
        </div>
      </div>
      <Cornice />
    </header>
  );
}
