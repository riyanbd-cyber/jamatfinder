import type { Lang } from './useLang';

export const PRAYERS = [
  { key: 'fajr_jamat', en: 'Fajr', bn: 'ফজর', partBn: 'ভোর' },
  { key: 'dhuhr_jamat', en: 'Dhuhr', bn: 'যোহর', partBn: 'দুপুর' },
  { key: 'asr_jamat', en: 'Asr', bn: 'আসর', partBn: 'বিকাল' },
  { key: 'maghrib_jamat', en: 'Maghrib', bn: 'মাগরিব', partBn: 'সন্ধ্যা' },
  { key: 'isha_jamat', en: 'Isha', bn: 'এশা', partBn: 'রাত' },
  { key: 'jummah_jamat', en: 'Jummah', bn: 'জুমা', partBn: 'দুপুর' },
] as const;

export type PrayerKey = (typeof PRAYERS)[number]['key'];

export function toBnDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

export function num(value: string | number, lang: Lang): string {
  return lang === 'bn' ? toBnDigits(value) : String(value);
}

export function taka(value: number, lang: Lang): string {
  return `৳${num(value.toLocaleString('en-IN'), lang)}`;
}

/** Minutes after midnight, or null when no real time has been entered. */
export function timeToMinutes(value?: string | null): number | null {
  const match = value?.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  // The database fills empty times with 00:00. No jamaat is held before 3 AM.
  return minutes < 180 ? null : minutes;
}

export function formatJamaat(value: string | null | undefined, key: PrayerKey, lang: Lang): string | null {
  const minutes = timeToMinutes(value);
  if (minutes === null) return null;
  const h = Math.floor(minutes / 60);
  const clock = `${h % 12 || 12}:${String(minutes % 60).padStart(2, '0')}`;
  if (lang === 'bn') return `${PRAYERS.find((p) => p.key === key)!.partBn} ${toBnDigits(clock)}`;
  return `${clock} ${h >= 12 ? 'PM' : 'AM'}`;
}

export function timesKnown(mosque: Partial<Record<PrayerKey, string | null>>): number {
  return PRAYERS.filter((p) => timeToMinutes(mosque[p.key]) !== null).length;
}

export function hasTimes(mosque: Partial<Record<PrayerKey, string | null>>): boolean {
  return timesKnown(mosque) > 0;
}

/** Times nobody at the mosque has confirmed are never shown to visitors. */
export function onlyConfirmedTimes<T extends object>(mosque: T): T {
  if ((mosque as { times_confirmed_at?: string | null }).times_confirmed_at) return mosque;
  return { ...mosque, ...Object.fromEntries(PRAYERS.map((p) => [p.key, null])) };
}

/** Imported mosques were all given this same centre-of-Dhaka point. It is not a real location. */
export function hasLocation(m: { latitude?: number | null; longitude?: number | null }): boolean {
  if (!m.latitude || !m.longitude) return false;
  return !(Math.abs(m.latitude - 23.8103) < 1e-6 && Math.abs(m.longitude - 90.4125) < 1e-6);
}

export function directionsUrl(m: {
  name: string;
  address?: string | null;
  area?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}): string {
  if (hasLocation(m)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${m.latitude},${m.longitude}`;
  }
  const place = [m.name, m.address || m.area, 'Dhaka'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place)}`;
}

/** Minutes after midnight in Dhaka, wherever the visitor's phone thinks it is. */
export function dhakaNow(now: Date): { minutes: number; isFriday: boolean } {
  const local = new Date(now.getTime() + 6 * 60 * 60 * 1000);
  return { minutes: local.getUTCHours() * 60 + local.getUTCMinutes(), isFriday: local.getUTCDay() === 5 };
}

export function nextJamaat(mosque: Partial<Record<PrayerKey, string | null>>, now: Date) {
  const { minutes, isFriday } = dhakaNow(now);
  const list = PRAYERS.filter((p) => p.key !== (isFriday ? 'dhuhr_jamat' : 'jummah_jamat'))
    .map((p) => ({ prayer: p, at: timeToMinutes(mosque[p.key]) }))
    .filter((x): x is { prayer: (typeof PRAYERS)[number]; at: number } => x.at !== null)
    .sort((a, b) => a.at - b.at);
  const next = list.find((x) => x.at >= minutes);
  if (next) return { ...next, inMinutes: next.at - minutes };
  const fajr = list.find((x) => x.prayer.key === 'fajr_jamat');
  return fajr ? { ...fajr, inMinutes: fajr.at + 1440 - minutes } : null;
}

export const ROLES = [
  { key: 'Imam', bn: 'ইমাম' },
  { key: 'Khatib', bn: 'খতিব' },
  { key: 'Muazzin', bn: 'মুয়াজ্জিন' },
  { key: 'Khadem', bn: 'খাদেম' },
  { key: 'Committee', bn: 'কমিটি' },
  { key: 'Staff', bn: 'কর্মী' },
];

export function roleName(role: string, lang: Lang): string {
  return lang === 'bn' ? ROLES.find((r) => r.key === role)?.bn ?? role : role;
}

export const WALLETS = [
  { key: 'bkash', en: 'bKash', bn: 'বিকাশ', typed: true, tone: 'border-pink-200 bg-pink-50 text-pink-800' },
  { key: 'nagad', en: 'Nagad', bn: 'নগদ', typed: true, tone: 'border-orange-200 bg-orange-50 text-orange-800' },
  { key: 'rocket', en: 'Rocket', bn: 'রকেট', typed: false, tone: 'border-purple-200 bg-purple-50 text-purple-800' },
  { key: 'upay', en: 'Upay', bn: 'উপায়', typed: false, tone: 'border-blue-200 bg-blue-50 text-blue-800' },
] as const;

/** A Bangladeshi mobile number. Rocket accounts carry one extra check digit. */
export function validWallet(value: string, wallet: string): boolean {
  return (wallet === 'rocket' ? /^01[3-9]\d{8,9}$/ : /^01[3-9]\d{8}$/).test(value);
}

export function toEnDigits(value: string): string {
  return value.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
}

export function formatDay(value: string, lang: Lang): string {
  return new Date(value).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka',
  });
}

export type Work = {
  id: string; title: string; description: string | null; status: string; work_type: string | null; target_amount: number | null; budget_bdt: number | null;
  raised_amount: number | null; box_amount: number | null; need_photo_url: string | null; done_photo_url: string | null; done_note: string | null; bank_details: string | null;
};

/** Confirmed donations through this site, plus what the mosque collected itself. */
export function raisedTotal(w: { raised_amount: number | null; box_amount?: number | null }): number {
  return Number(w.raised_amount ?? 0) + Number(w.box_amount ?? 0);
}

export function goalOf(w: { target_amount: number | null; budget_bdt?: number | null }): number {
  return Number(w.target_amount || w.budget_bdt || 0);
}
