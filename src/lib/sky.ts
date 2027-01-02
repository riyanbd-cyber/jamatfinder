import { PRAYERS, dhakaNow, type PrayerKey } from './mosqueInfo';

export type Sky = { bg: string; ink: string; light: string; x: number; y: number; stars: number; door: string };
export const DAILY = PRAYERS.slice(0, 5);

const LIT = '#f7c873';
const DARK = '#4a1e11';
export const SKIES: Record<string, Sky> = {
  fajr_jamat: { bg: '#33406e', ink: '#fff6e8', light: '#ffd9a0', x: 24, y: 112, stars: 1, door: LIT },
  dhuhr_jamat: { bg: '#9ed2e6', ink: '#12343f', light: '#fff6d6', x: 262, y: 34, stars: 0, door: DARK },
  asr_jamat: { bg: '#f2a65a', ink: '#3a1a10', light: '#fff1cf', x: 330, y: 62, stars: 0, door: DARK },
  maghrib_jamat: { bg: '#b5473c', ink: '#fff6e8', light: '#ffc978', x: 352, y: 128, stars: 0, door: LIT },
  isha_jamat: { bg: '#16233f', ink: '#fff6e8', light: '#f3ebd3', x: 318, y: 40, stars: 1, door: LIT },
};

/** Which prayer's sky fits the clock. Only sets the picture, never shown as a prayer time. */
export function skyKeyAt(now: Date): PrayerKey {
  const { minutes } = dhakaNow(now);
  if (minutes < 240) return 'isha_jamat';
  if (minutes < 420) return 'fajr_jamat';
  if (minutes < 900) return 'dhuhr_jamat';
  if (minutes < 1020) return 'asr_jamat';
  if (minutes < 1120) return 'maghrib_jamat';
  return 'isha_jamat';
}

/** The last strip is page-coloured, so no line of sky shows under the ground at odd zoom levels. */
export const skyAbovePaper = (sky: Sky) => `linear-gradient(to top, #fbf5ea 6px, ${sky.bg} 6px)`;
