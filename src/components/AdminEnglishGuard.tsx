'use client';

import { useEffect } from 'react';

const PHRASE_MAP: [string, string][] = [
  ['যেমন: বিকাশ পার্সোনাল: ০১৭XXXXXXXX | ব্যাংক: সিটি ব্যাংক, অ্যাকাউন্ট ...', 'e.g., bKash Personal: 017XXXXXXXX | Bank: City Bank, Account ...'],
  ['প্রত্যাখ্যান', 'Reject'],
  ['অনুমোদন', 'Approve'],
  ['পর্যালোচনা', 'Review'],
  ['অবস্থা', 'Status'],
  ['মসজিদের নাম নেই', 'Mosque name unavailable'],
  ['জামাতের সময়সূচি সংরক্ষণ ও প্রকাশ করুন', 'Save & Publish Jamat Timings'],
  ['সংরক্ষণ হচ্ছে...', 'Saving...'],
  ['ওয়াশরুম', 'Washroom'],
  ['লিফট', 'Elevator'],
  ['মহিলাদের নামাজের জায়গা', 'Women Prayer Area'],
  ['ওজুখানা', 'Wudu Area'],
  ['শীতাতপ নিয়ন্ত্রিত (AC)', 'Air Conditioned (AC)'],
  ['Jummah জামাত', 'Jummah Jamat'],
  ['Isha জামাত', 'Isha Jamat'],
  ['Maghrib জামাত', 'Maghrib Jamat'],
  ['একটি অ্যাকাউন্ট তৈরি করুন এবং আপনার মসজিদ নির্বাচন করুন যাতে আমাদের টিম যাচাই করে অ্যাক্সেস যুক্ত করতে পারে।', 'Create an account and select your mosque so our team can verify and grant access.'],
  ['একটি অ্যাকাউন্ট তৈরি করুন এবং Select Your Mosque যাতে আমাদের টিম যাচাই করে অ্যাক্সেস যুক্ত করতে পারে।', 'Create an account and select your mosque so our team can verify and grant access.'],
  ['জামাত ফাইন্ডার', 'JamatFinder'],
  ['জামাতফাইন্ডার', 'JamatFinder'],
  ['জামাত ফাইন্ডার Committee পোর্টাল', 'JamatFinder Committee Portal'],
  ['জামাত ফাইন্ডার কমিটি পোর্টাল', 'JamatFinder Committee Portal'],
  ['← মূল পাতা', '← Home'],
  ['মূল পাতা', 'Home'],
  ['যাচাইকৃত Masjid সময়সূচি ব্যবস্থাপনা', 'Verified Masjid Schedule Management'],
  ['যাচাইকৃত মসজিদ সময়সূচি ব্যবস্থাপনা', 'Verified Masjid Schedule Management'],
  ['Committee সাইন আপ', 'Committee Sign Up'],
  ['কমিটি সাইন আপ', 'Committee Sign Up'],
  ['Committee দাবির অনুরোধসমূহ', 'Committee Claim Requests'],
  ['কমিটির দাবির অনুরোধসমূহ', 'Committee Claim Requests'],
  ['মসজিদ অ্যাডমিন লগইন', 'Masjid Admin Login'],
  ['কমিটি অ্যাকাউন্ট তৈরি করুন', 'Create Committee Account'],
  ['জামাতের সময়সূচি আপডেট করতে আপনার কমিটির ইমেইল ও পাসওয়ার্ড দিয়ে সাইন ইন করুন।', 'Sign in with your committee email and password to update Jamat timings.'],
  ['আপনার মসজিদ নির্বাচন করুন', 'Select Your Mosque'],
  ['আপনার তালিকাভুক্ত মসজিদ নির্বাচন করুন', 'Select your listed mosque'],
  ['আপনার নাম ও পদবি', 'Your Name & Role'],
  ['ফোন / হোয়াটসঅ্যাপ নম্বর', 'Phone / WhatsApp Number'],
  ['যাচাইকরণের অনুরোধ জমা দিন', 'Submit Verification Request'],
  ['জামাতের সময়সূচি সংরক্ষণ করুন', 'Save Jamat Timings'],
  ['কোনো দাবির অনুরোধ পাওয়া যায়নি।', 'No claim requests found.'],
  ['বিকাশ / নগদ / ব্যাংক অ্যাকাউন্টের বিবরণ', 'bKash / Nagad / Bank Account Details'],
  ['সাইন ইন', 'Sign In'],
  ['লগআউট', 'Logout'],
  ['সব', 'All'],
  ['অপেক্ষমাণ', 'Pending'],
  ['অনুমোদিত', 'Approved'],
  ['প্রত্যাখ্যাত', 'Rejected'],
  ['মসজিদ', 'Masjid'],
  ['মসজিদের', 'Mosque'],
  ['কমিটি', 'Committee'],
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
            el.setAttribute(attr, translateBanglaToEnglish(val));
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
    };
  }, [lang]);

  return null;
}
