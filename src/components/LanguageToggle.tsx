'use client';

import { useEffect, useState } from 'react';

type Lang = 'en' | 'bn';

function applyLang(lang: Lang) {
  document.querySelectorAll<HTMLElement>('[data-en][data-bn]').forEach((el) => {
    el.textContent = lang === 'bn' ? el.dataset.bn || '' : el.dataset.en || '';
  });
  document.documentElement.lang = lang;
}

export default function LanguageToggle() {
  const [lang, setLang] = useState<Lang>('en');

  useEffect(() => {
    const saved = (localStorage.getItem('jf_lang') as Lang) || 'en';
    setLang(saved);
    applyLang(saved);
  }, []);

  function toggle() {
    const next: Lang = lang === 'en' ? 'bn' : 'en';
    setLang(next);
    localStorage.setItem('jf_lang', next);
    applyLang(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle language"
      className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-900/40 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-900/70 transition cursor-pointer"
    >
      <span className={lang === 'en' ? 'text-white' : 'text-emerald-200/70'}>EN</span>
      <span className="text-emerald-300/60">/</span>
      <span className={lang === 'bn' ? 'text-white' : 'text-emerald-200/70'}>বাং</span>
    </button>
  );
}
