'use client';

import { setLang, useLang } from '@/lib/useLang';

export default function LanguageToggle({ variant = 'dark' }: { variant?: 'dark' | 'light' }) {
  const lang = useLang();

  function toggle() {
    setLang(lang === 'en' ? 'bn' : 'en');
  }

  const styles =
    variant === 'light'
      ? 'border-slate-300 bg-slate-900 text-white hover:bg-slate-800'
      : 'border-emerald-400/50 bg-emerald-950/50 text-white hover:bg-emerald-950/80';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={lang === 'en' ? 'বাংলায় দেখুন' : 'View in English'}
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${styles}`}
    >
      <span className={lang === 'en' ? 'text-white' : 'text-white/60'}>{lang === 'en' ? 'EN' : 'ইং'}</span>
      <span className="text-white/50">/</span>
      <span className={lang === 'bn' ? 'text-white' : 'text-white/60'}>বাং</span>
    </button>
  );
}
