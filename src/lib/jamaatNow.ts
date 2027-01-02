import { dhakaNow, hasLocation, num, timeToMinutes, toBnDigits, type PrayerKey } from './mosqueInfo';
import type { Lang } from './useLang';

export type Times = Partial<Record<PrayerKey, string | null>>;
export type Spot = { lat: number; lng: number };
export type Jamaat = { key: PrayerKey; left: number; tomorrow: boolean };

/** The coming jamaat of one prayer. On Fridays Jummah takes the place of Dhuhr. */
export function jamaatFor(mosque: Times, prayer: PrayerKey, now: Date): Jamaat | null {
  const { minutes, isFriday } = dhakaNow(now);
  const pick = (friday: boolean): PrayerKey => (prayer === 'dhuhr_jamat' && friday ? 'jummah_jamat' : prayer);
  const todayKey = pick(isFriday);
  const today = timeToMinutes(mosque[todayKey]);
  if (today !== null && today >= minutes) return { key: todayKey, left: today - minutes, tomorrow: false };
  const nextKey = pick(dhakaNow(new Date(now.getTime() + 86400000)).isFriday);
  const next = timeToMinutes(mosque[nextKey]);
  return next === null ? null : { key: nextKey, left: next + 1440 - minutes, tomorrow: true };
}

export function distanceKm(from: Spot, mosque: { latitude?: number | null; longitude?: number | null }): number | undefined {
  if (!hasLocation(mosque)) return undefined;
  const rad = Math.PI / 180;
  const a =
    Math.sin(((mosque.latitude! - from.lat) * rad) / 2) ** 2 +
    Math.cos(from.lat * rad) * Math.cos(mosque.latitude! * rad) * Math.sin(((mosque.longitude! - from.lng) * rad) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Streets are longer than a straight line, so 1 km on the map counts as 1.3 km at 5 km an hour. */
export const walkMinutes = (km: number) => Math.max(1, Math.round((km * 1.3 * 60) / 5));
export const WALKABLE_KM = 3;

export function awayText(km: number, lang: Lang): string {
  if (km <= WALKABLE_KM) {
    const n = num(walkMinutes(km), lang);
    return lang === 'bn' ? `হেঁটে প্রায় ${n} মিনিট` : `about ${n} min walk`;
  }
  const n = num(km.toFixed(1), lang);
  return lang === 'bn' ? `${n} কিমি দূরে` : `${n} km away`;
}

export function leftText(minutes: number, lang: Lang): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (lang === 'bn') return minutes === 0 ? 'এখনই শুরু' : `${h ? `${num(h, lang)} ঘণ্টা ` : ''}${m || !h ? `${num(m, lang)} মিনিট ` : ''}বাকি`;
  return minutes === 0 ? 'Starting now' : `${h ? `${h} hr ` : ''}${m || !h ? `${m} min ` : ''}left`;
}

export function clockText(value: string | null | undefined, lang: Lang): string {
  const minutes = timeToMinutes(value);
  if (minutes === null) return '—';
  return clockOf(minutes, lang);
}

export function clockOf(minutes: number, lang: Lang): string {
  const text = `${Math.floor(minutes / 60) % 12 || 12}:${String(minutes % 60).padStart(2, '0')}`;
  return lang === 'bn' ? toBnDigits(text) : text;
}
