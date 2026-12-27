"use client";

import { useEffect, useState } from "react";

const REMINDERS = [
  {
    arabic: "\u0625\u0650\u0646\u0651\u064e \u0627\u0644\u0635\u0651\u064e\u0644\u064e\u0627\u0629\u064e \u0643\u064e\u0627\u0646\u064e\u062a\u0652 \u0639\u064e\u0644\u064e\u0649 \u0627\u0644\u0652\u0645\u064f\u0624\u0652\u0645\u0650\u0646\u0650\u064a\u0646\u064e \u0643\u0650\u062a\u064e\u0627\u0628\u064b\u0627 \u0645\u0651\u064e\u0648\u0652\u0642\u064f\u0648\u062a\u064b\u0627",
    bn: "\u09a8\u09bf\u09b6\u09cd\u099a\u09af\u09bc\u0987 \u09a8\u09bf\u09b0\u09cd\u09a7\u09be\u09b0\u09bf\u09a4 \u09b8\u09ae\u09af\u09bc\u09c7 \u09b8\u09be\u09b2\u09be\u09a4 \u0986\u09a6\u09be\u09af\u09bc \u0995\u09b0\u09be \u09ae\u09c1\u09ae\u09bf\u09a8\u09a6\u09c7\u09b0 \u099c\u09a8\u09cd\u09af \u09ab\u09b0\u099c\u0964",
    source: "\u09b8\u09c2\u09b0\u09be \u0986\u09a8-\u09a8\u09bf\u09b8\u09be: \u09e7\u09e6\u09e9",
    en: "Guard strictly your (five obligatory) prayers, and especially the middle prayer.",
    sourceEn: "Surah Al-Baqarah 2:238",
  },
  {
    arabic: "\u062d\u064e\u0627\u0641\u0650\u0638\u064f\u0648\u0627 \u0639\u064e\u0644\u064e\u0649 \u0627\u0644\u0635\u0651\u064e\u0644\u064e\u0648\u064e\u0627\u062a\u0650 \u0648\u064e\u0627\u0644\u0635\u0651\u064e\u0644\u064e\u0627\u0629\u0650 \u0627\u0644\u0652\u0648\u064f\u0633\u0652\u0637\u064e\u0649\u0670",
    bn: "\u09b8\u0995\u09b2 \u09b8\u09be\u09b2\u09be\u09a4\u09c7\u09b0 \u098f\u09ac\u0982 \u09ac\u09bf\u09b6\u09c7\u09b7 \u0995\u09b0\u09c7 \u09ae\u09a7\u09cd\u09af\u09ac\u09b0\u09cd\u09a4\u09c0 \u09b8\u09be\u09b2\u09be\u09a4\u09c7\u09b0 \u09aa\u09cd\u09b0\u09a4\u09bf \u09af\u09a4\u09cd\u09a8\u09ac\u09be\u09a8 \u09b9\u0993\u0964",
    source: "\u09b8\u09c2\u09b0\u09be \u0986\u09b2-\u09ac\u09be\u0995\u09be\u09b0\u09be: \u09e8\u09e9\u09ee",
    en: "Establish prayer at the decline of the sun until the darkness of the night, and the dawn recitation.",
    sourceEn: "Surah Al-Isra 17:78",
  },
  {
    arabic: "\u0623\u064e\u062d\u064e\u0628\u064f\u0651 \u0627\u0644\u0652\u0623\u064e\u0639\u0652\u0645\u064e\u0627\u0644\u0650 \u0625\u0650\u0644\u094e\u0649 \u0627\u0944\u0644\u0651\u064e\u0647\u0650 \u0627\u0644\u0635\u0651\u064e\u0644\u064e\u0627\u0629\u064f \u0639\u064e\u0644\u064e\u0649 \u0648\u064e\u0642\u0652\u062a\u0650\u0647\u064e\u0627",
    bn: "\u0986\u09b2\u09cd\u09b2\u09be\u09b9\u09b0 \u09a8\u09bf\u0995\u099f \u09b8\u09ac\u099a\u09c7\u09af\u09bc\u09c7 \u09aa\u09cd\u09b0\u09bf\u09af\u09bc \u0986\u09ae\u09b2 \u09b9\u09b2\u09cb \u09b8\u09ae\u09af\u09bc\u09ae\u09a4\u09cb \u09b8\u09be\u09b2\u09be\u09a4 \u0986\u09a6\u09be\u09af\u09bc \u0995\u09b0\u09be\u0964",
    source: "\u09b8\u09b9\u09c0\u09b9 \u09ac\u09c1\u0996\u09be\u09b0\u09c0 \u0993 \u09ae\u09c1\u09b8\u09b2\u09bf\u09ae",
    en: "Indeed, prayer has been decreed upon the believers a decree of specified times.",
    sourceEn: "Surah An-Nisa 4:103",
  },
];

export default function SunnahBanner() {
  const [idx, setIdx] = useState(0);
  const [isBn, setIsBn] = useState(false);

  useEffect(() => {
    const syncLang = () => {
      try {
        setIsBn(window.localStorage.getItem("jf_lang") === "bn");
      } catch {}
    };
    syncLang();
    window.addEventListener("storage", syncLang);
    window.addEventListener("jamatfinder-lang-change", syncLang);
    return () => {
      window.removeEventListener("storage", syncLang);
      window.removeEventListener("jamatfinder-lang-change", syncLang);
    };
  }, []);
  useEffect(() => {
    const t = setInterval(() => setIdx((p) => (p + 1) % REMINDERS.length), 10000);
    return () => clearInterval(t);
  }, []);
  const item = REMINDERS[idx];
  return (
    <div className="w-full rounded-2xl border border-[#e6ddd2] bg-[#f5efe6]/80 px-5 py-4 text-center shadow-sm">
      <p dir="rtl" className="font-arabic text-lg sm:text-xl text-[#1b4332] leading-relaxed">{item.arabic}</p>
      <p className="mt-1.5 text-sm sm:text-base font-medium text-[#1f2937]">{isBn ? item.bn : item.en}</p>
      <p className="mt-0.5 text-xs font-medium text-[#b08968]">— {isBn ? item.source : item.sourceEn}</p>
    </div>
  );
}
