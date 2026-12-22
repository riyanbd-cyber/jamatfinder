'use client';

import { useEffect } from 'react';

const PHRASE_MAP: [string, string][] = [
  ['জামাতফাইন্ডার', 'JamatFinder'],
  ['জামাত ফাইন্ডার', 'JamatFinder'],
  ['জামাত ফাইন্ডার Committee পোর্টাল', 'জামাত ফাইন্ডার কমিটি পোর্টাল'],
  ['জামাত ফাইন্ডার কমিটি পোর্টাল', 'জামাত ফাইন্ডার কমিটি পোর্টাল'],
  ['← মূল পাতা', '← Home'],
  ['মূল পাতা', 'Home'],
  ['যাচাইকৃত Masjid সময়সূচি ব্যবস্থাপনা', 'Verified Masjid Schedule Management'],
  ['যাচাইকৃত মসজিদ সময়সূচি ব্যবস্থাপনা', 'Verified Masjid Schedule Management'],
  ['Committee Sign Up', 'কমিটি সাইন আপ'],
  ['কমিটি সাইন আপ', 'কমিটি সাইন আপ'],
  ['Committee দাবির অনুরোধসমূহ', 'কমিটির দাবির অনুরোধসমূহ'],
  ['কমিটির দাবির অনুরোধসমূহ', 'কমিটির দাবির অনুরোধসমূহ'],
  ['মসজিদ অ্যাডমিন লগইন', 'Masjid Admin Login'],
  ['কমিটি অ্যাকাউন্ট তৈরি করুন', 'কমিটি অ্যাকাউন্ট তৈরি করুন'],
  ['একটি অ্যাকাউন্ট তৈরি করুন এবং Select Your Mosque যাতে আমাদের টিম যাচাই করে অ্যাক্সেস যুক্ত করতে পারে।', 'Create an account and select your mosque so our team can verify and grant access.'],
  ['একটি অ্যাকাউন্ট তৈরি করুন এবং আপনার মসজিদ নির্বাচন করুন যাতে আমাদের টিম যাচাই করে অ্যাক্সেস যুক্ত করতে পারে।', 'Create an account and select your mosque so our team can verify and grant access.'],
  ['জামাতের সময়সূচি আপডেট করতে আপনার কমিটির ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।', 'Sign in with your committee email and password to update Jamat timings.'],
  ['আপনার মসজিদ নির্বাচন করুন', 'Select Your Mosque'],
  ['আপনার তালিকাভুক্ত মসজিদ নির্বাচন করুন', 'Select your listed mosque'],
  ['আপনার নাম ও পদবি', 'Your Name & Role'],
  ['ফোন / হোয়াটসঅ্যাপ নম্বর', 'Phone / WhatsApp Number'],
  ['যাচাইকরণের অনুরোধ জমা দিন', 'Submit Verification Request'],
  ['জামাতের সময়সূচি সংরক্ষণ করুন', 'Save Jamat Timings'],
  ['সংরক্ষণ হচ্ছে...', 'Saving...'],
  ['জামাতের সময়সূচি সংরক্ষণ ও প্রকাশ করুন', 'Save & Publish Jamat Timings'],
  ['কোনো দাবির অনুরোধ পাওয়া যায়নি।', 'No claim requests found.'],
  ['মসজিদের নাম নেই', 'Mosque name unavailable'],
  ['বিকাশ / নগদ / ব্যাংক অ্যাকাউন্টের বিবরণ', 'bKash / Nagad / Bank Account Details'],
  ['যেমন: বিকাশ পার্সোনাল: ০১৭XXXXXXXX | ব্যাংক: সিটি ব্যাংক, অ্যাকাউন্ট ...', 'e.g., bKash Personal: 017XXXXXXXX | Bank: City Bank, Account ...'],
  ['Maghrib জামাত', 'Maghrib Jamat'],
  ['Isha জামাত', 'Isha Jamat'],
  ['Jummah জামাত', 'Jummah Jamat'],
  ['শীতাতপ নিয়ন্ত্রিত (AC)', 'Air Conditioned (AC)'],
  ['ওজুখানা', 'Wudu Area'],
  ['মহিলাদের নামাজের জায়গা', 'Women Prayer Area'],
  ['লিফট', 'Elevator'],
  ['ওয়াশরুম', 'Washroom'],
  ['অবস্থা', 'Status'],
  ['পর্যালোচনা', 'Review'],
  ['অনুমোদন', 'Approve'],
  ['প্রত্যাখ্যান', 'Reject'],
  ['লগইন', 'Login'],
  ['লগআউট', 'Logout'],
  ['সব', 'All'],
  ['অপেক্ষমাণ', 'Pending'],
  ['অনুমোদিত', 'Approved'],
  ['প্রত্যাখ্যাত', 'Rejected'],
  ['মসজিদ', 'Masjid'],
  ['মসজিদের', 'Mosque'],
  ['কমিটি', 'Committee'],
  ['Masjid অ্যাক্সেসের অনুরোধ', 'Request Masjid Access'],
  ['মসজিদ অ্যাক্সেসের অনুরোধ', 'Request Masjid Access'],
  ['Login করা হয়েছে:', 'Logged in as:'],
  ['লগইন করা হয়েছে:', 'Logged in as:'],
  ['আপনার MASJID নির্বাচন করুন', 'Select Your Masjid'],
  ['আপনার Masjid নির্বাচন করুন', 'Select Your Masjid'],
  ['-- তালিকাভুক্ত Masjid নির্বাচন করুন --', '-- Select a Listed Masjid --'],
  ['-- তালিকাভুক্ত মসজিদ নির্বাচন করুন --', '-- Select a Listed Masjid --'],
  ['আপনার নাম ও ROLE', 'Your Name & Role'],
  ['আপনার নাম ও Role', 'Your Name & Role'],
  ['যেমন: করিম উদ্দীন, সেক্রেটারি', 'e.g., Karim Uddin, Secretary'],
  ['পোর্টাল', 'Portal'],
  ['লগইন', 'Login'],
  ['হিসাব', 'Account'],
  ['সংরক্ষণ', 'Save'],
  ['বাতিল', 'Cancel'],
];

const SORTED_PHRASES = [...PHRASE_MAP].sort((a, b) => b[0].length - a[0].length);

function translateBanglaToEnglish(input: string): string {
  if (!/[\u0980-\u09FF]/.test(input)) return input;
  let out = input;
  for (const [bn, en] of SORTED_PHRASES) {
    if (out.includes(bn)) out = out.split(bn).join(en);
  }
  return out;
}

export function AdminEnglishGuard({ lang }: { lang: 'en' | 'bn' }) {
  useEffect(() => {
    if (lang !== 'en') return;
const root = document.body;
    const originals = new Map<Node, string>();
    const attrOriginals = new Map<Element, Map<string, string>>();

    const applyToNode = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const current = node.nodeValue ?? '';
        const next = translateBanglaToEnglish(current);
        if (next !== current) {
          if (!originals.has(node)) originals.set(node, current);
          node.nodeValue = next;
        }
        return;
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        for (const attr of ['placeholder', 'title', 'aria-label']) {
          const val = el.getAttribute(attr);
          if (val && /[\u0980-\u09FF]/.test(val)) {
            const next = translateBanglaToEnglish(val);
            if (next !== val) {
              let map = attrOriginals.get(el);
              if (!map) {
                map = new Map<string, string>();
                attrOriginals.set(el, map);
              }
              if (!map.has(attr)) map.set(attr, val);
              el.setAttribute(attr, next);
            }
          }
        }
      }
    };

    const walk = (node: Node) => {
      applyToNode(node);
      node.childNodes.forEach(walk);
    };

    walk(root);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData' && m.target) {
          applyToNode(m.target);
        } else if (m.type === 'attributes' && m.target) {
          applyToNode(m.target);
        } else {
          m.addedNodes.forEach(walk);
        }
      }
    });

    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'aria-label'],
    });

    return () => {
      observer.disconnect();
      originals.forEach((prev, node) => {
        if (node.isConnected) node.nodeValue = prev;
      });
      attrOriginals.forEach((attrs, el) => {
        if (el.isConnected) {
          attrs.forEach((prev, attr) => el.setAttribute(attr, prev));
        }
      });
      originals.clear();
      attrOriginals.clear();
    };
  }, [lang]);

  return null;
}
