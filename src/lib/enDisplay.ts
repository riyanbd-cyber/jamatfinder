export function hasBangla(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text || '');
}

const PHRASE_MAP: Array<[RegExp, string]> = [
  [/বায়তুল আমান/g, 'Baitul Aman'],
  [/বায়তুল মোকাররম/g, 'Baitul Mukarram'],
  [/বায়তুল/g, 'Baitul'],
  [/জামে মসজিদ/g, 'Jame Masjid'],
  [/মসজিদ/g, 'Masjid'],
  [/ধানমন্ডি/g, 'Dhanmondi'],
  [/গুলশান/g, 'Gulshan'],
  [/বনানী/g, 'Banani'],
  [/উত্তরা/g, 'Uttara'],
  [/মিরপুর/g, 'Mirpur'],
  [/মোহাম্মদপুর/g, 'Mohammadpur'],
  [/বসুন্ধরা/g, 'Bashundhara'],
  [/ঢাকা/g, 'Dhaka'],
  [/রোড/g, 'Road'],
  [/ব্লক/g, 'Block'],
  [/সেক্টর/g, 'Sector'],
  [/নির্ধারিত/g, 'Assigned'],
  [/অজুখানা/g, 'Wudu Area'],
  [/মেরামত/g, 'Repair'],
  [/চলমান/g, 'In Progress'],
];

const BN_TO_EN_DIGITS: Record<string, string> = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

export function toEnglishDisplay(text?: string | null): string {
  if (!text) return '';
  let out = text;
  for (const [pattern, replacement] of PHRASE_MAP) {
    out = out.replace(pattern, replacement);
  }
  out = out.replace(/[০-৯]/g, (d) => BN_TO_EN_DIGITS[d] || d);
  // If any stray Bangla remains, strip it cleanly and normalize spaces
  out = out.replace(/[\u0980-\u09FF]+/g, '').replace(/\s{2,}/g, ' ').trim();
  return out || text;
}
