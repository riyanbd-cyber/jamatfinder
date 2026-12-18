const AREA_MAP: Array<[string, string]> = [
  ["Bashundhara R/A", "বসুন্ধরা আবাসিক এলাকা"],
  ["Maniknagar / Jatrabari", "মানিকনগর / যাত্রাবাড়ী"],
  ["Badda / Rampura", "বাড্ডা / রামপুরা"],
  ["Mohammadpur", "মোহাম্মদপুর"],
  ["Dhanmondi", "ধানমন্ডি"],
  ["Banani", "বনানী"],
  ["Gulshan", "গুলশান"],
  ["Uttara", "উত্তরা"],
  ["Mirpur", "মিরপুর"],
  ["Adabor", "আদাবর"],
];

const MOSQUE_TOKENS: Array<[RegExp, string]> = [
  [/\bAdabor\s+Central\b/gi, "আদাবর সেন্ট্রাল"],
  [/\bAbdullahpur\b/gi, "আব্দুল্লাহপুর"],
  [/\bCentral\s+Jame\s+Masjid\b/gi, "কেন্দ্রীয় জামে মসজিদ"],
  [/\bJame\s+Masjid\b/gi, "জামে মসজিদ"],
  [/\bJamea?\s+Mosque\b/gi, "জামে মসজিদ"],
  [/\bCentral\b/gi, "সেন্ট্রাল"],
  [/\bMasjid\b/gi, "মসজিদ"],
  [/\bMosque\b/gi, "মসজিদ"],
  [/\bBaitul\b/gi, "বায়তুল"],
  [/\bMukarram\b/gi, "মোকাররম"],
  [/\bShahi\b/gi, "শাহী"],
  [/\bNorth\b/gi, "উত্তর"],
  [/\bSouth\b/gi, "দক্ষিণ"],
  [/\bEast\b/gi, "পূর্ব"],
  [/\bWest\b/gi, "পশ্চিম"],
];

export function localizeMosqueName(
  name: string | null | undefined,
  nameBn: string | null | undefined,
  lang: string
): string {
  const base = (name || "").trim();
  const bn = (nameBn || "").trim();
  if (lang !== "bn") return base || bn;

  let candidate = bn || base;
  for (const [rx, replacement] of MOSQUE_TOKENS) {
    candidate = candidate.replace(rx, replacement);
  }
  candidate = candidate.replace(/\s{2,}/g, " ").trim();
  return candidate;
}

export function localizeAreaName(area: string | null | undefined, lang: string): string {
  const raw = (area || "").trim();
  if (lang !== "bn" || !raw) return raw;
  for (const [en, bn] of AREA_MAP) {
    if (raw.toLowerCase() === en.toLowerCase()) return bn;
  }
  let out = raw;
  for (const [en, bn] of AREA_MAP) {
    out = out.replace(new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), bn);
  }
  return out;
}
