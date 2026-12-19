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
function _prevLocalizeMosqueName(name?: string | null, nameBn?: string | null, lang?: string): string {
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

const _SEED_BN_PHRASES: Record<string, string> = {
  "umme kulsum jame mosque": "উম্মে কুলসুম জামে মসজিদ",
  "bashundhara mosque": "বসুন্ধরা মসজিদ",
  "jamuna future park central masjid": "যমুনা ফিউচার পার্ক কেন্দ্রীয় মসজিদ",
  "banani central jame masjid": "বনানী কেন্দ্রীয় জামে মসজিদ",
  "jamia madania baridhara mosque": "জামিয়া মাদানিয়া বারিধারা মসজিদ",
  "dohs baridhara mosque": "ডিওএইচএস বারিধারা মসজিদ",
  "masjid al mustafa": "মসজিদ আল মোস্তফা",
  "baiting huda jame masjid complex": "বায়তুল হুদা জামে মসজিদ কমপ্লেক্স",
  "baitul huda jame masjid complex": "বায়তুল হুদা জামে মসজিদ কমপ্লেক্স",
  "sayednogor mosjid madrasa": "সৈয়দনগর মসজিদ মাদ্রাসা",
  "adarsha nagar jame mosjid": "আদর্শ নগর জামে মসজিদ",
  "moddho badda puratun paka jame mosjid": "মধ্য বাড্ডা পুরাতন পাকা জামে মসজিদ",
  "moddho badda school road jame mosjid": "মধ্য বাড্ডা স্কুল রোড জামে মসজিদ",
  "baitul abedin jame mosjid": "বায়তুল আবেদীন জামে মসজিদ",
  "mosjidul eqram": "মসজিদুল একরাম",
  "moynarbag mosjid": "ময়নারবাগ মসজিদ",
  "loyhartec baitul jannat jame mosjid": "লোয়ারটেক বায়তুল জান্নাত জামে মসজিদ",
  "vatara mor shahi jame masjid": "ভাটারা মোড় শাহী জামে মসজিদ",
  "maniknagar jame masjid": "মানিকনগর জামে মসজিদ",
  "manik nagar jheelpar jame mosjid": "মানিকনগর ঝিলপাড় জামে মসজিদ",
  "maniknagar model high school jame masjid": "মানিকনগর মডেল হাই স্কুল জামে মসজিদ",
  "madina monawaah jame masjid": "মদিনা মনোয়ারা জামে মসজিদ",
  "east maniknagar jame masjid": "পূর্ব মানিকনগর জামে মসজিদ",
  "baitul mojid jame masjid": "বায়তুল মজিদ জামে মসজিদ",
  "south mugda madrasha-mosque": "দক্ষিণ মুগদা মাদ্রাসা-মসজিদ",
  "kazir dargha jame masjid": "কাজীর দরগা জামে মসজিদ",
  "gausul azam jame masjid": "গাউসুল আজম জামে মসজিদ",
  "saidabad baitul rahmat jame masjid": "সায়েদাবাদ বায়তুল রহমত জামে মসজিদ",
  "masjid an nur": "মসজিদ আন নূর",
  "mohammadia jame masjid": "মোহাম্মাদিয়া জামে মসজিদ",
  "dhalpur narikel bagan mosque": "ধলপুর নারিকেল বাগান মসজিদ",
  "narikal bagan boro jame masjid and madrasha complex": "নারিকেল বাগান বড় জামে মসজিদ ও মাদ্রাসা কমপ্লেক্স",
  "dhalpur jakerin jame mosque": "ধলপুর জাকেরিন জামে মসজিদ",
  "sutikhal baytul momen jame masjid": "সুতীখাল বায়তুল মোমেন জামে মসজিদ",
  "baitul aman jame masjid": "বায়তুল আমান জামে মসজিদ",
  "masjid-ut-taqwa": "মসজিদ-উত-তাকওয়া",
  "dhanmondi eidgah jame masjid": "ধানমন্ডি ঈদগাহ জামে মসজিদ",
  "sobhanbagh jame masjid": "সোবহানবাগ জামে মসজিদ",
  "kalabagan jame masjid": "কলাবাগান জামে মসজিদ",
  "green road jame masjid": "গ্রিন রোড জামে মসজিদ",
  "dhanmondi 32 jame masjid": "ধানমন্ডি ৩২ জামে মসজিদ",
  "lake circus / kalabagan staff quarter jame masjid": "লেক সার্কাস / কলাবাগান স্টাফ কোয়ার্টার জামে মসজিদ",
  "gulshan central mosque": "গুলশান সেন্ট্রাল মসজিদ",
  "gulshan society jame masjid": "গুলশান সোসাইটি জামে মসজিদ",
  "gulshan 1 jame masjid": "গুলশান ১ জামে মসজিদ",
  "niketan society jame masjid": "নিকেতন সোসাইটি জামে মসজিদ",
  "baridhara central jame masjid": "বারিধারা কেন্দ্রীয় জামে মসজিদ",
  "shahjadpur jame masjid": "শাহজাদপুর জামে মসজিদ",
  "kakrail markaz masjid": "কাকরাইল মারকাজ মসজিদ",
  "kakrail circuit house jame masjid": "কাকরাইল সার্কিট হাউস জামে মসজিদ",
  "shantinagar jame masjid": "শান্তিনগর জামে মসজিদ",
  "siddheshwari jame masjid": "সিদ্ধেশ্বরী জামে মসজিদ",
  "bailey road jame masjid": "বেইলি রোড জামে মসজিদ",
  "malibagh jame masjid": "মালিবাগ জামে মসজিদ",
  "mirpur 10 central jame masjid": "মিরপুর ১০ কেন্দ্রীয় জামে মসজিদ",
  "shah ali shrine mosque": "শাহ আলী মাজার মসজিদ",
  "mirpur 11 central jame masjid": "মিরপুর ১১ কেন্দ্রীয় জামে মসজিদ",
  "mirpur 12 central jame masjid": "মিরপুর ১২ কেন্দ্রীয় জামে মসজিদ",
  "mirpur 14 central jame masjid": "মিরপুর ১৪ কেন্দ্রীয় জামে মসজিদ",
  "mirpur dohs central jame masjid": "মিরপুর ডিওএইচএস কেন্দ্রীয় জামে মসজিদ",
  "pallabi central jame masjid": "পল্লবী কেন্দ্রীয় জামে মসজিদ",
  "kazipara jame masjid": "কাজীপাড়া জামে মসজিদ",
  "shewrapara central jame masjid": "শেওড়াপাড়া কেন্দ্রীয় জামে মসজিদ",
  "agargaon jame masjid": "আগারগাঁও জামে মসজিদ",
  "section 6 central jame masjid": "সেকশন ৬ কেন্দ্রীয় জামে মসজিদ",
  "section 2 central jame masjid": "সেকশন ২ কেন্দ্রীয় জামে মসজিদ",
  "sat gambuj mosque": "সাত গম্বুজ মসজিদ",
  "lalmatia block d jame masjid": "লালমাটিয়া ব্লক ডি জামে মসজিদ",
  "lalmatia block c / a jame masjid": "লালমাটিয়া ব্লক সি / এ জামে মসজিদ",
  "mohammadpur town hall jame masjid": "মোহাম্মদপুর টাউন হল জামে মসজিদ",
  "tajmahal road jame masjid": "তাজমহল রোড জামে মসজিদ",
  "noorjahan road jame masjid": "নূরজাহান রোড জামে মসজিদ",
  "asad avenue jame masjid": "আসাদ এভিনিউ জামে মসজিদ",
  "shia mosque": "শিয়া মসজিদ",
  "bosila central jame masjid": "বছিলা কেন্দ্রীয় জামে মসজিদ",
  "adabor central jame masjid": "আদাবর কেন্দ্রীয় জামে মসজিদ",
  "geneva camp jame masjid": "জেনেভা ক্যাম্প জামে মসজিদ",
  "tara masjid": "তারা মসজিদ",
  "chawk bazar shahi mosque": "চকবাজার শাহী মসজিদ",
  "khan mohammad mridha mosque": "খান মোহাম্মদ মৃধা মসজিদ",
  "lalbagh fort mosque": "লালবাগ কেল্লা মসজিদ",
  "musa khan mosque": "মুসা খান মসজিদ",
  "sitara begum mosque": "সিতারা বেগম মসজিদ",
  "binat bibi mosque": "বিনত বিবি মসজিদ",
  "kartalab khan mosque": "কারতালাব খান মসজিদ",
  "azimpur dayera sharif jame masjid": "আজিমপুর দায়েরা শরীফ জামে মসজিদ",
  "babubazar jame masjid": "বাবুবাজার জামে মসজিদ",
  "nayabazar jame masjid": "নয়াবাজার জামে মসজিদ",
  "wari central jame masjid": "ওয়ারী কেন্দ্রীয় জামে মসজিদ",
  "baitul mukarram national mosque": "বায়তুল মোকাররম জাতীয় মসজিদ",
  "paltan central jame masjid": "পল্টন কেন্দ্রীয় জামে মসজিদ",
  "naya paltan jame masjid": "নয়া পল্টন জামে মসজিদ",
  "purana paltan jame masjid": "পুরানা পল্টন জামে মসজিদ",
  "segunbagicha jame masjid": "সেগুনবাগিচা জামে মসজিদ",
  "motijheel central jame masjid": "মতিঝিল কেন্দ্রীয় জামে মসজিদ",
  "dilkusha jame masjid": "দিলকুশা জামে মসজিদ",
  "bijoynagar jame masjid": "বিজয়নগর জামে মসজিদ",
  "dhaka university central mosque": "ঢাকা বিশ্ববিদ্যালয় কেন্দ্রীয় মসজিদ",
  "shahbagh jame masjid": "শাহবাগ জামে মসজিদ",
  "aziz supermarket jame masjid": "আজিজ সুপার মার্কেট জামে মসজিদ",
  "katabon central jame masjid": "কাঁটাবন কেন্দ্রীয় জামে মসজিদ",
  "hatirpool jame masjid": "হাতিরপুল জামে মসজিদ",
  "nilkhet jame masjid": "নীলক্ষেত জামে মসজিদ",
  "ramna park / high court mazar mosque": "রমনা পার্ক / হাইকোর্ট মাজার মসজিদ",
  "elephant road jame masjid": "এলিফ্যান্ট রোড জামে মসজিদ",
  "uttara sector 1 jame masjid": "উত্তরা সেক্টর ১ জামে মসজিদ",
  "uttara sector 3 central jame masjid": "উত্তরা সেক্টর ৩ কেন্দ্রীয় জামে মসজিদ",
  "uttara sector 4 central jame masjid": "উত্তরা সেক্টর ৪ কেন্দ্রীয় জামে মসজিদ",
  "uttara sector 6 central jame masjid": "উত্তরা সেক্টর ৬ কেন্দ্রীয় জামে মসজিদ",
  "uttara sector 7 central jame masjid": "উত্তরা সেক্টর ৭ কেন্দ্রীয় জামে মসজিদ",
  "uttara sector 10 central jame masjid": "উত্তরা সেক্টর ১০ কেন্দ্রীয় জামে মসজিদ",
  "uttara sector 11 central jame masjid": "উত্তরা সেক্টর ১১ কেন্দ্রীয় জামে মসজিদ",
  "uttara sector 13 central jame masjid": "উত্তরা সেক্টর ১৩ কেন্দ্রীয় জামে মসজিদ",
  "uttara sector 14 central jame masjid": "উত্তরা সেক্টর ১৪ কেন্দ্রীয় জামে মসজিদ",
  "uttara azampur jame masjid": "উত্তরা আজমপুর জামে মসজিদ",
  "uttara diabari jame masjid": "উত্তরা দিয়াবাড়ি জামে মসজিদ",
  "abdullahpur jame masjid": "আব্দুল্লাহপুর জামে মসজিদ"
};
const _SEED_BN_WORDS: Record<string, string> = {
  "abdullahpur": "আব্দুল্লাহপুর",
  "adabor": "আদাবর",
  "adarsha": "আদর্শ",
  "agargaon": "আগারগাঁও",
  "asad": "আসাদ",
  "avenue": "এভিনিউ",
  "azimpur": "আজিমপুর",
  "babubazar": "বাবুবাজার",
  "bailey": "বেইলি",
  "baitul": "বায়তুল",
  "baiting": "বায়তুল",
  "banani": "বনানী",
  "baridhara": "বারিধারা",
  "bashundhara": "বসুন্ধরা",
  "badda": "বাড্ডা",
  "rampura": "রামপুরা",
  "dhanmondi": "ধানমন্ডি",
  "dohs": "ডিওএইচএস",
  "eidgah": "ঈদগাহ",
  "dilkusha": "দিলকুশা",
  "gulshan": "গুলশান",
  "kakrail": "কাকরাইল",
  "uttara": "উত্তরা",
  "mohammadpur": "মোহাম্মদপুর",
  "motijheel": "মতিঝিল",
  "mirpur": "মিরপুর",
  "maniknagar": "মানিকনগর",
  "jatrabari": "যাত্রাবাড়ী",
  "jame": "জামে",
  "masjid": "মসজিদ",
  "mosjid": "মসজিদ",
  "mosque": "মসজিদ",
  "central": "কেন্দ্রীয়",
  "complex": "কমপ্লেক্স",
  "madrasa": "মাদ্রাসা",
  "madrasha": "মাদ্রাসা",
  "road": "রোড",
  "sector": "সেক্টর",
  "section": "সেকশন",
  "block": "ব্লক",
  "shahi": "শাহী",
  "national": "জাতীয়",
  "old": "পুরান",
  "purana": "পুরানা",
  "puratun": "পুরাতন",
  "paka": "পাকা",
  "east": "পূর্ব",
  "west": "পশ্চিম",
  "north": "উত্তর",
  "south": "দক্ষিণ",
  "and": "ও"
};
const _BN_DIGIT_MAP: Record<string, string> = { "0":"০","1":"১","2":"২","3":"৩","4":"৪","5":"৫","6":"৬","7":"৭","8":"৮","9":"৯" };
function _toBnDigits(s: string): string { return s.replace(/[0-9]/g, (d) => _BN_DIGIT_MAP[d] ?? d); }
function _escapePat(s: string): string { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"); }
function _phoneticBn(token: string): string {
  const low = token.toLowerCase();
  if (_SEED_BN_WORDS[low]) return _SEED_BN_WORDS[low];
  const pairs: [string, string][] = [["sh","শ"],["ch","চ"],["kh","খ"],["gh","ঘ"],["th","থ"],["dh","ধ"],["ph","ফ"],["bh","ভ"],["ng","ং"]];
  const singles: Record<string, string> = { a:"আ",b:"ব",c:"ক",d:"দ",e:"এ",f:"ফ",g:"গ",h:"হ",i:"ই",j:"জ",k:"ক",l:"ল",m:"ম",n:"ন",o:"ও",p:"প",q:"ক",r:"র",s:"স",t:"ত",u:"উ",v:"ভ",w:"ও",x:"ক্স",y:"ই",z:"জ" };
  let s = low;
  for (const [k, v] of pairs) s = s.split(k).join(v);
  let out = "";
  for (const ch of s) out += singles[ch] ?? ch;
  return out;
}
export function localizeMosqueName(name?: string | null, nameBn?: string | null, lang?: string): string {
  const rawName = (name ?? "").trim();
  const rawBn = (nameBn ?? "").trim();
  if (lang !== "bn") return rawName || rawBn;
  const base = rawBn && /[\u0980-\u09FF]/.test(rawBn) ? rawBn : rawName || rawBn;
  const norm = base.toLowerCase().replace(/\s+/g, " ").trim();
  if (_SEED_BN_PHRASES[norm]) return _SEED_BN_PHRASES[norm];
  let out = base;
  const phraseKeys = Object.keys(_SEED_BN_PHRASES).sort((a, b) => b.length - a.length);
  for (const k of phraseKeys) {
    out = out.replace(new RegExp("(^|[^\\p{L}\\p{N}])(" + _escapePat(k) + ")(?=$|[^\\p{L}\\p{N}])", "giu"), (_, pre) => pre + _SEED_BN_PHRASES[k]);
  }
  const wordKeys = Object.keys(_SEED_BN_WORDS).sort((a, b) => b.length - a.length);
  for (const k of wordKeys) {
    out = out.replace(new RegExp("(^|[^\\p{L}\\p{N}])(" + _escapePat(k) + ")(?=$|[^\\p{L}\\p{N}])", "giu"), (_, pre) => pre + _SEED_BN_WORDS[k]);
  }
  out = out.replace(/[A-Za-z]{2,}/g, (tok) => _phoneticBn(tok));
  return _toBnDigits(out).replace(/\s+/g, " ").trim();
}
