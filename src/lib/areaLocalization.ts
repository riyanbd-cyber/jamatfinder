export const AREA_NAME_BN: Record<string, string> = {
  "dhanmondi": "ধানমন্ডি",
  "maniknagar": "মানিকনগর",
  "motijheel": "মতিঝিল",
  "gulshan": "গুলশান",
  "gulshan 1": "গুলশান ১",
  "gulshan 2": "গুলশান ২",
  "banani": "বনানী",
  "uttara": "উত্তরা",
  "mirpur": "মিরপুর",
  "mohammadpur": "মোহাম্মদপুর",
  "bashundhara": "বসুন্ধরা",
  "bashundhara r/a": "বসুন্ধরা আবাসিক এলাকা",
  "bashundhara residential area": "বসুন্ধরা আবাসিক এলাকা",
  "rampura": "রামপুরা",
  "badda": "বাড্ডা",
  "jatrabari": "যাত্রাবাড়ী",
  "old dhaka": "পুরান ঢাকা",
  "puran dhaka": "পুরান ঢাকা",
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
  "savar": "সাভার",
  "narayanganj": "নারায়ণগঞ্জ",
  "gazipur": "গাজীপুর",
  "chattogram": "চট্টগ্রাম",
  "chittagong": "চট্টগ্রাম",
  "cox's bazar": "কক্সবাজার",
  "coxs bazar": "কক্সবাজার",
  "sylhet": "সিলেট",
  "rajshahi": "রাজশাহী",
  "khulna": "খুলনা",
  "barishal": "বরিশাল",
  "rangpur": "রংপুর",
  "mymensingh": "ময়মনসিংহ",
  "cumilla": "কুমিল্লা",
  "comilla": "কুমিল্লা",
  "kushtia": "কুষ্টিয়া",
  "pirojpur": "পিরোজপুর",
  "jhalokathi": "ঝালকাঠি",
  "naogaon": "নওগাঁ",
  "bogura": "বগুড়া",
  "jessore": "যশোর",
  "jashore": "যশোর",
  "narail": "নড়াইল"
};

export function formatAreaName(area: string | null | undefined, isBangla: boolean): string {
  const raw = (area ?? "").trim();
  if (!raw) return "";
  if (!isBangla) return raw;

  const key = raw.toLowerCase().replace(/\s+/g, " ");
  if (AREA_NAME_BN[key]) return AREA_NAME_BN[key];

  // Fallback for comma/slash-separated area strings like "Dhanmondi, Dhaka"
  const parts = raw.split(/\s*[,/·|]+\s*/);
  const mapped = parts.map((part) => {
    const pKey = part.toLowerCase().replace(/\s+/g, " ");
    return AREA_NAME_BN[pKey] ?? part;
  });
  return mapped.join("، ");
}
