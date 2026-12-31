'use client';

import { useEffect, useSyncExternalStore } from 'react';

export type Lang = 'en' | 'bn';
const EVENT = 'jamatfinder-lang-change';

function read(): Lang {
  try {
    return localStorage.getItem('jf_lang') === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function setLang(lang: Lang) {
  localStorage.setItem('jf_lang', lang);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { lang } }));
}

/** The visitor's language, shared by every page and remembered between visits. */
export function useLang(): Lang {
  const lang = useSyncExternalStore<Lang>(subscribe, read, () => 'en');
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return lang;
}
