'use client';

import { setLang, useLang } from '@/lib/useLang';

/** Shows the other language's own name, so people can find it whichever one they read. */
export default function LanguageToggle() {
  const lang = useLang();
  return (
    <button
      type="button"
      lang={lang === 'en' ? 'bn' : 'en'}
      onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
      className="min-h-11 cursor-pointer px-2 font-semibold underline-offset-4 hover:underline"
    >
      {lang === 'en' ? 'বাংলা' : 'English'}
    </button>
  );
}
