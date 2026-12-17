'use client';

import { useEffect, useState } from 'react';
import { Lang, TRANSLATIONS } from '@/lib/i18n';

const enToBn = new Map<string, string>(TRANSLATIONS.map((t) => [t.en.trim(), t.bn]));
const bnToEn = new Map<string, string>(TRANSLATIONS.map((t) => [t.bn.trim(), t.en]));

export function applySiteLanguage(lang: Lang) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.nextNode();

  while (node) {
    const parent = node.parentElement;
    if (parent && !['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT'].includes(parent.tagName)) {
      const current = node.nodeValue || '';
      const trimmed = current.trim();
      if (trimmed) {
        if (lang === 'bn' && enToBn.has(trimmed)) {
          node.nodeValue = current.replace(trimmed, enToBn.get(trimmed)!);
        } else if (lang === 'en' && bnToEn.has(trimmed)) {
          node.nodeValue = current.replace(trimmed, bnToEn.get(trimmed)!);
        }
      }
    }
    node = walker.nextNode();
  }
}

export default function LanguageToggle({ variant = 'dark' }: { variant?: 'dark' | 'light' }) {
  const [lang, setLang] = useState<Lang>('en');

  useEffect(() => {
    const saved = (localStorage.getItem('jf_lang') as Lang) || 'en';
    setLang(saved);
    applySiteLanguage(saved);

    const observer = new MutationObserver(() => {
      const activeLang = (localStorage.getItem('jf_lang') as Lang) || 'en';
      if (activeLang === 'bn') {
        applySiteLanguage('bn');
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const next: Lang = lang === 'en' ? 'bn' : 'en';
    setLang(next);
    localStorage.setItem('jf_lang', next);
    applySiteLanguage(next);
  }

  const styles =
    variant === 'light'
      ? 'border-slate-300 bg-slate-900 text-white hover:bg-slate-800'
      : 'border-emerald-400/50 bg-emerald-950/50 text-white hover:bg-emerald-950/80';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle language"
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${styles}`}
    >
      <span className={lang === 'en' ? 'text-white' : 'text-white/60'}>EN</span>
      <span className="text-white/50">/</span>
      <span className={lang === 'bn' ? 'text-white' : 'text-white/60'}>বাং</span>
    </button>
  );
}
