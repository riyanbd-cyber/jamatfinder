const EXTRA_BN_TERMS: Record<string, string> = {
  "abdullahpur": "আব্দুল্লাহপুর",
  "adabor": "আদাবর",
  "adarsha nagar": "আদর্শ নগর",
  "adarshonagar": "আদর্শ নগর",
  "agargaon": "আগারগাঁও",
  "asad avenue": "আসাদ এভিনিউ",
  "azimpur dayerha sharif": "আজিমপুর দায়েরা শরীফ",
  "azimpur": "আজিমপুর",
  "aziz super market": "আজিজ সুপার মার্কেট",
  "babubazar": "বাবুবাজার",
  "bailey road": "বেইলি রোড",
  "baitul huda": "বায়তুল হুদা",
  "abedin": "আবেদীন",
  "aman": "আমান",
  "majid": "মজিদ",
  "masjid": "মসজিদ",
  "jame masjid": "জামে মসজিদ",
  "kendriya jame masjid": "কেন্দ্রীয় জামে মসজিদ",
  "badda / rampura": "বাড্ডা / রামপুরা",
  "badda": "বাড্ডা",
  "rampura": "রামপুরা",
  "banani": "বনানী",
  "bashundhara r/a": "বসুন্ধরা আবাসিক এলাকা",
  "bashundhara residential area": "বসুন্ধরা আবাসিক এলাকা",
  "bashundhara": "বসুন্ধরা",
  "maniknagar": "মানিকনগর",
  "jatrabari": "যাত্রাবাড়ী",
  "jattrabari": "যাত্রাবাড়ী",
  "dhanmondi": "ধানমন্ডি",
  "gulshan": "গুলশান",
  "kakrail": "কাকরাইল",
  "uttara": "উত্তরা",
  "mohammadpur": "মোহাম্মদপুর",
  "motijheel": "মতিঝিল",
  "mirpur": "মিরপুর",
  "baridhara": "বারিধারা",
  "khilkhet": "খিলক্ষেত",
  "banasree": "বনশ্রী",
  "aftabnagar": "আফতাবনগর",
  "niketon": "নিকেতন",
  "mohakhali": "মহাখালী",
  "farmgate": "ফার্মগেট",
  "shahbagh": "শাহবাগ",
  "tejgaon": "তেজগাঁও",
  "malibagh": "মালিবাগ",
  "moghbazar": "মগবাজার",
  "shantinagar": "শান্তিনগর",
  "lalmatia": "লালমাটিয়া",
  "jigatola": "জিগাতলা",
  "shonkor": "শংকর",
  "hatirpool": "হাতিরপুল",
  "panthapath": "পান্থপথ",
  "khilgaon": "খিলগাঁও",
  "mugda": "মুগদা",
  "demra": "ডেমরা",
  "old dhaka": "পুরান ঢাকা",
  "puran dhaka": "পুরান ঢাকা",
  "narayanganj": "নারায়ণগঞ্জ",
  "savar": "সাভার",
  "gazipur": "গাজীপুর",
  "chattogram": "চট্টগ্রাম",
  "chittagong": "চট্টগ্রাম",
  "cox's bazar": "কক্সবাজার",
  "sylhet": "সিলেট",
  "rajshahi": "রাজশাহী",
  "khulna": "খুলনা",
  "barishal": "বরিশাল",
  "rangpur": "রংপুর",
  "mymensingh": "ময়মনসিংহ",
  "cumilla": "কুমিল্লা",
  "kushtia": "কুষ্টিয়া",
  "pirojpur": "পিরোজপুর",
  "jhalokathi": "ঝালকাঠি",
  "naogaon": "নওগাঁ"
};
const SORTED_EXTRA_KEYS = Object.keys(EXTRA_BN_TERMS).sort((a, b) => b.length - a.length);
function escapeTerm(s: string): string { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"); }
export function forceBanglaText(value: string | null | undefined, lang?: string): string {
  const raw = (value ?? "").trim();
  if (!raw) return "";
  if (lang && lang !== "bn") return raw;
  let out = raw;
  for (const key of SORTED_EXTRA_KEYS) {
    const re = new RegExp("(^|[^\\p{L}\\p{N}])(" + escapeTerm(key) + ")(?=$|[^\\p{L}\\p{N}])", "giu");
    out = out.replace(re, (_, prefix) => prefix + EXTRA_BN_TERMS[key]);
  }
  return out;
}

const AREA_MAP: Array<[string, string]> = [
  ["Bashundhara R/A", "\u09ac\u09b8\u09c1\u09a8\u09cd\u09a7\u09b0\u09be \u0986\u09ac\u09be\u09b8\u09bf\u0995 \u098f\u09b2\u09be\u0995\u09be"],
  ["Maniknagar / Jatrabari", "\u09ae\u09be\u09a8\u09bf\u0995\u09a8\u0997\u09b0 / \u09af\u09be\u09a4\u09cd\u09b0\u09be\u09ac\u09be\u09a1\u09bc\u09c0"],
  ["Badda / Rampura", "\u09ac\u09be\u09a1\u09cd\u09a1\u09be / \u09b0\u09be\u09ae\u09aa\u09c1\u09b0\u09be"],
  ["Dhaka University", "\u09a2\u09be\u0995\u09be \u09ac\u09bf\u09b6\u09cd\u09ac\u09ac\u09bf\u09a6\u09cd\u09af\u09be\u09b2\u09af\u09bc"],
  ["High Court Road", "\u09b9\u09be\u0987\u0995\u09cb\u09b0\u09cd\u099f \u09b0\u09cb\u09a1"],
  ["Purana Dhaka", "\u09aa\u09c1\u09b0\u09be\u09a8 \u09a2\u09be\u0995\u09be"],
  ["Old Dhaka", "\u09aa\u09c1\u09b0\u09be\u09a8 \u09a2\u09be\u0995\u09be"],
  ["Mohammadpur", "\u09ae\u09cb\u09b9\u09be\u09ae\u09cd\u09ae\u09a6\u09aa\u09c1\u09b0"],
  ["Dhanmondi", "\u09a7\u09be\u09a8\u09ae\u09a8\u09cd\u09a1\u09bf"],
  ["Chawkbazar", "\u099a\u0995\u09ac\u09be\u099c\u09be\u09b0"],
  ["Faidabad", "\u09ab\u09be\u09af\u09bc\u09a6\u09be\u09ac\u09be\u09a6"],
  ["Narinda", "\u0993\u09af\u09bc\u09be\u09b0\u09c0 / \u09a8\u09be\u09b0\u09bf\u09a8\u09cd\u09a6\u09be"],
  ["Nilkhet", "\u09a8\u09c0\u09b2\u0995\u09cd\u09b7\u09c7\u09a4"],
  ["Lalbagh", "\u09b2\u09be\u09b2\u09ac\u09be\u0997"],
  ["Shahbagh", "\u09b6\u09be\u09b9\u09ac\u09be\u0997"],
  ["Motijheel", "\u09ae\u09a4\u09bf\u099d\u09bf\u09b2"],
  ["Banani", "\u09ac\u09a8\u09be\u09a8\u09c0"],
  ["Gulshan", "\u0997\u09c1\u09b2\u09b6\u09be\u09a8"],
  ["Uttara", "\u0989\u09a4\u09cd\u09a4\u09b0\u09be"],
  ["Mirpur", "\u09ae\u09bf\u09b0\u09aa\u09c1\u09b0"],
  ["Adabor", "\u0986\u09a6\u09be\u09ac\u09b0"],
  ["Paltan", "\u09aa\u09b2\u09cd\u099f\u09a8"],
  ["Kakrail", "\u0995\u09be\u0995\u09b0\u09be\u0987\u09b2"],
  ["Wari", "\u0993\u09af\u09bc\u09be\u09b0\u09c0"],
  ["Dhaka", "\u09a2\u09be\u0995\u09be"],
];

const MOSQUE_TOKENS: Array<[RegExp, string]> = [
  [/\s*\([^)]*[A-Za-z][^)]*\)/g, ""],
  [/\bUttara\s+Sector\s+1\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09b8\u09c7\u0995\u09cd\u099f\u09b0 \u09e7"],
  [/\bUttara\s+Sector\s+3\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09b8\u09c7\u0995\u09cd\u099f\u09b0 \u09e9"],
  [/\bUttara\s+Sector\s+4\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09b8\u09c7\u0995\u09cd\u099f\u09b0 \u09ea"],
  [/\bUttara\s+Sector\s+6\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09b8\u09c7\u0995\u09cd\u099f\u09b0 \u09ec"],
  [/\bUttara\s+Sector\s+7\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09b8\u09c7\u0995\u09cd\u099f\u09b0 \u09ed"],
  [/\bUttara\s+Sector\s+10\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09b8\u09c7\u0995\u09cd\u099f\u09b0 \u09e7\u09e6"],
  [/\bUttara\s+Sector\s+11\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09b8\u09c7\u0995\u09cd\u099f\u09b0 \u09e7\u09e7"],
  [/\bUttara\s+Sector\s+13\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09b8\u09c7\u0995\u09cd\u099f\u09b0 \u09e7\u09e9"],
  [/\bUttara\s+Sector\s+14\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09b8\u09c7\u0995\u09cd\u099f\u09b0 \u09e7\u09ea"],
  [/\bUttara\s+Azampur\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u0986\u099c\u09ae\u09aa\u09c1\u09b0"],
  [/\bUttara\s+Diabari\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be \u09a6\u09bf\u09af\u09bc\u09be\u09ac\u09be\u09a1\u09bc\u09bf"],
  [/\bUttara\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0\u09be"],
  [/\bComplex\b/gi, "\u0995\u09ae\u09aa\u09cd\u09b2\u09c7\u0995\u09cd\u09b8"],
  [/\bNational\b/gi, "\u099c\u09be\u09a4\u09c0\u09af\u09bc"],
  [/\bCentral\s+Jame\s+Masjid\b/gi, "\u0995\u09c7\u09a8\u09cd\u09a6\u09cd\u09b0\u09c0\u09af\u09bc \u099c\u09be\u09ae\u09c7 \u09ae\u09b8\u099c\u09bf\u09a6"],
  [/\bJame\s+Mosjid\b/gi, "\u099c\u09be\u09ae\u09c7 \u09ae\u09b8\u099c\u09bf\u09a6"],
  [/\bJame\s+Masjid\b/gi, "\u099c\u09be\u09ae\u09c7 \u09ae\u09b8\u099c\u09bf\u09a6"],
  [/\bJamea?\s+Mosque\b/gi, "\u099c\u09be\u09ae\u09c7 \u09ae\u09b8\u099c\u09bf\u09a6"],
  [/\bCentral\b/gi, "\u0995\u09c7\u09a8\u09cd\u09a6\u09cd\u09b0\u09c0\u09af\u09bc"],
  [/\bMosjid\b/gi, "\u09ae\u09b8\u099c\u09bf\u09a6"],
  [/\bMasjid\b/gi, "\u09ae\u09b8\u099c\u09bf\u09a6"],
  [/\bMosque\b/gi, "\u09ae\u09b8\u099c\u09bf\u09a6"],
  [/\bBaitul\b/gi, "\u09ac\u09be\u09af\u09bc\u09a4\u09c1\u09b2"],
  [/\bMukarram\b/gi, "\u09ae\u09cb\u0995\u09be\u09b0\u09b0\u09ae"],
  [/\bShahi\b/gi, "\u09b6\u09be\u09b9\u09c0"],
  [/\bNorth\b/gi, "\u0989\u09a4\u09cd\u09a4\u09b0"],
  [/\bSouth\b/gi, "\u09a6\u0995\u09cd\u09b7\u09bf\u09a3"],
  [/\bEast\b/gi, "\u09aa\u09c2\u09b0\u09cd\u09ac"],
  [/\bWest\b/gi, "\u09aa\u09b6\u09cd\u099a\u09bf\u09ae"],
  [/\band\b/gi, "\u0993"],
];

function _legacyLocalizeMosqueName(name?: string | null, nameBn?: string | null, lang?: string): string {
  if (lang !== "bn") return (name || nameBn || "").trim();
  const base = (nameBn && /[\u0980-\u09FF]/.test(nameBn) ? nameBn : name) || "";
  return forceBanglaText(base, "bn");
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

const _CARD_BN_WORDS: Record<string, string> = {
  "abdullahpur": "আব্দুল্লাহপুর",
  "adabor": "আদাবর",
  "adabor central": "আদাবর কেন্দ্রীয়",
  "adarsha nagar": "আদর্শ নগর",
  "adarshonagar": "আদর্শ নগর",
  "agargaon": "আগারগাঁও",
  "asad avenue": "আসাদ এভিনিউ",
  "azimpur dayerha sharif": "আজিমপুর দায়েরা শরীফ",
  "azimpur": "আজিমপুর",
  "aziz super market": "আজিজ সুপার মার্কেট",
  "babubazar": "বাবুবাজার",
  "bailey road": "বেইলি রোড",
  "baitul huda": "বায়তুল হুদা",
  "abedin": "আবেদীন",
  "aman": "আমান",
  "majid": "মজিদ",
  "masjid": "মসজিদ",
  "jame masjid": "জামে মসজিদ",
  "kendriya jame masjid": "কেন্দ্রীয় জামে মসজিদ",
  "central": "কেন্দ্রীয়",
  "badda / rampura": "বাড্ডা / রামপুরা",
  "badda": "বাড্ডা",
  "rampura": "রামপুরা",
  "banani": "বনানী",
  "bashundhara r/a": "বসুন্ধরা আবাসিক এলাকা",
  "bashundhara residential area": "বসুন্ধরা আবাসিক এলাকা",
  "bashundhara": "বসুন্ধরা",
  "maniknagar": "মানিকনগর",
  "jatrabari": "যাত্রাবাড়ী",
  "jattrabari": "যাত্রাবাড়ী",
  "dhanmondi": "ধানমন্ডি",
  "gulshan": "গুলশান",
  "kakrail": "কাকরাইল",
  "uttara": "উত্তরা",
  "mohammadpur": "মোহাম্মদপুর",
  "motijheel": "মতিঝিল",
  "mirpur": "মিরপুর",
  "baridhara": "বারিধারা",
  "khilkhet": "খিলক্ষেত",
  "banasree": "বনশ্রী",
  "aftabnagar": "আফতাবনগর",
  "niketon": "নিকেতন",
  "mohakhali": "মহাখালী",
  "farmgate": "ফার্মগেট",
  "shahbagh": "শাহবাগ",
  "tejgaon": "তেজগাঁও",
  "malibagh": "মালিবাগ",
  "moghbazar": "মগবাজার",
  "shantinagar": "শান্তিনগর",
  "lalmatia": "লালমাটিয়া",
  "jigatola": "জিগাতলা",
  "shonkor": "শংকর",
  "hatirpool": "হাতিরপুল",
  "panthapath": "পান্থপথ",
  "khilgaon": "খিলগাঁও",
  "mugda": "মুগদা",
  "demra": "ডেমরা",
  "old dhaka": "পুরান ঢাকা",
  "puran dhaka": "পুরান ঢাকা",
  "narayanganj": "নারায়ণগঞ্জ",
  "savar": "সাভার",
  "gazipur": "গাজীপুর",
  "chattogram": "চট্টগ্রাম",
  "chittagong": "চট্টগ্রাম",
  "cox's bazar": "কক্সবাজার",
  "sylhet": "সিলেট",
  "rajshahi": "রাজশাহী",
  "khulna": "খুলনা",
  "barishal": "বরিশাল",
  "rangpur": "রংপুর",
  "mymensingh": "ময়মনসিংহ",
  "cumilla": "কুমিল্লা",
  "kushtia": "কুষ্টিয়া",
  "pirojpur": "পিরোজপুর",
  "jhalokathi": "ঝালকাঠি",
  "naogaon": "নওগাঁ"
};
const _CARD_BN_KEYS = Object.keys(_CARD_BN_WORDS).sort((a, b) => b.length - a.length);
function _escapeCardKey(s: string): string { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"); }
export function localizeMosqueName(name?: string | null, nameBn?: string | null, lang?: string): string {
  const rawName = (name ?? "").trim();
  const rawBn = (nameBn ?? "").trim();
  if (lang !== "bn") return rawName || rawBn;
  let out = (rawBn && /[\u0980-\u09FF]/.test(rawBn) ? rawBn : rawName || rawBn);
  for (const key of _CARD_BN_KEYS) {
    const re = new RegExp("(^|[^\\p{L}\\p{N}])(" + _escapeCardKey(key) + ")(?=$|[^\\p{L}\\p{N}])", "giu");
    out = out.replace(re, (_, prefix) => prefix + _CARD_BN_WORDS[key]);
  }
  return out.replace(/\s+/g, " ").trim();
}
