'use client';

const AREA_EN_MAP: Record<string, string> = {
  "বাড্ডা / রামপুরা": "Badda / Rampura",
  "বনানী": "Banani",
  "বসুন্ধরা আবাসিক এলাকা": "Bashundhara R/A",
  "ধানমন্ডি": "Dhanmondi",
  "গুলশান": "Gulshan",
  "কাকরাইল": "Kakrail",
  "মানিকনগর / যাত্রাবাড়ী": "Maniknagar / Jatrabari",
  "মানিকনগর": "Maniknagar",
  "যাত্রাবাড়ী": "Jatrabari",
  "মিরপুর": "Mirpur",
  "উত্তরা": "Uttara",
  "মোহাম্মদপুর": "Mohammadpur",
  "মগবাজার": "Mogbazar",
  "মতিঝিল": "Motijheel",
};
import { useEffect, useState } from 'react';
import { Lang, TRANSLATIONS } from '@/lib/i18n';

const enToBn = new Map<string, string>(TRANSLATIONS.map((t) => [t.en.trim(), t.bn]));
const bnToEn = new Map<string, string>(TRANSLATIONS.map((t) => [t.bn.trim(), t.en]));

// Sort longest phrases first so full mosque names & addresses match before partial words
const sortedEnKeys = Array.from(enToBn.keys()).sort((a, b) => b.length - a.length);
const sortedBnKeys = Array.from(bnToEn.keys()).sort((a, b) => b.length - a.length);

function mapText(value: string, lang: Lang): string {
  const trimmed = value.trim();
  if (!trimmed) return value;

  if (lang === 'bn') {
    if (enToBn.has(trimmed)) {
      return value.replace(trimmed, enToBn.get(trimmed)!);
    }
    let next = value;
    for (const key of sortedEnKeys) {
      if (next.includes(key)) {
        next = next.split(key).join(enToBn.get(key)!);
      }
    }
    return next;
  }

  if (lang === 'en') {
    if (bnToEn.has(trimmed)) {
      return value.replace(trimmed, bnToEn.get(trimmed)!);
    }
    let next = value;
    for (const key of sortedBnKeys) {
      if (next.includes(key)) {
        next = next.split(key).join(bnToEn.get(key)!);
      }
    }
    return next;
  }

  return value;
}

export function applySiteLanguage(lang: Lang) {
  if (typeof document !== "undefined" && document.body) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n: Node | null = w.nextNode();
    while (n) {
      const p = n.parentElement;
      if (p && !["SCRIPT", "STYLE", "TEXTAREA", "INPUT"].includes(p.tagName) && n.nodeValue) {
        if (n.nodeValue.includes("পূর্বাহ্ণ") || n.nodeValue.includes("অপরাহ্ণ")) {
          n.nodeValue = n.nodeValue.split("পূর্বাহ্ণ").join("AM").split("অপরাহ্ণ").join("PM");
        }
      }
      n = w.nextNode();
    }
  }
  if (typeof document === 'undefined' || !document.body) return;
  document.documentElement.lang = lang;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.nextNode();

  while (node) {
    const parent = node.parentElement;
    if (parent && !['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT'].includes(parent.tagName)) {
      if (node.nodeValue) {
        const nextVal = mapText(node.nodeValue, lang);
        if (nextVal !== node.nodeValue) {
          node.nodeValue = nextVal;
        }
      }
    }
    node = walker.nextNode();
  }

  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[placeholder], textarea[placeholder]').forEach((el) => {
    const nextPlaceholder = mapText(el.placeholder, lang);
    if (nextPlaceholder !== el.placeholder) {
      el.placeholder = nextPlaceholder;
    }
  });

  document.querySelectorAll<HTMLOptionElement>('option').forEach((opt) => {
    const nextLabel = mapText(opt.textContent || '', lang);
    if (nextLabel !== opt.textContent) {
      opt.textContent = nextLabel;
    }
  });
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
      window.dispatchEvent(new CustomEvent('jamatfinder-lang-change', { detail: { lang: next } }));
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
