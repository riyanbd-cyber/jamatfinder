'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { supabase } from './supabase';
import { onlyConfirmedTimes, raisedTotal } from './mosqueInfo';
import type { Spot, Times } from './jamaatNow';

export type Mosque = {
  id: string; name: string; area: string; address: string; latitude: number | null; longitude: number | null;
  has_women_space: boolean | null; women_prayer_space: boolean | null; has_parking: boolean | null;
  admin_user_id: string | null; times_confirmed_at: string | null; canGive: boolean;
} & Times;
export type Need = { mosque_id: string; title: string; target_amount: number | null; raised_amount: number | null; box_amount: number | null };
type Data = { mosques: Mosque[]; needs: Record<string, Need> };

const COLUMNS =
  'id, name, area, address, latitude, longitude, has_women_space, women_prayer_space, has_parking, admin_user_id, times_confirmed_at, ' +
  'fajr_jamat, dhuhr_jamat, asr_jamat, maghrib_jamat, isha_jamat, jummah_jamat, ' +
  'bkash_number, nagad_number, rocket_number, upay_number, bank_account_number';

let saved: { at: number; data: Data } | null = null;

async function fetchAll(): Promise<Data | null> {
  // Moving between the home page and the list should not download everything again.
  if (saved && Date.now() - saved.at < 60000) return saved.data;
  const [list, works] = await Promise.all([
    supabase.from('mosques').select(COLUMNS).order('name'),
    supabase.from('mosque_works').select('mosque_id, title, target_amount, raised_amount, box_amount').neq('status', 'completed').gt('target_amount', 0).order('created_at'),
  ]);
  if (list.error || !list.data) return null;
  const mosques = (list.data as unknown as (Mosque & Record<string, string | null>)[]).map((m) => ({
    ...onlyConfirmedTimes(m),
    canGive: Boolean(m.bkash_number || m.nagad_number || m.rocket_number || m.upay_number || m.bank_account_number),
  }));
  // The newest project that still needs money is the one shown in lists.
  const open = ((works.data ?? []) as Need[]).filter((w) => raisedTotal(w) < w.target_amount!);
  const data = { mosques, needs: Object.fromEntries(open.map((w) => [w.mosque_id, w])) };
  saved = { at: Date.now(), data };
  return data;
}

export function useMosques() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    fetchAll().catch(() => null).then((d) => {
      if (!active) return;
      if (d) setData(d);
      setFailed(!d);
    });
    return () => {
      active = false;
    };
  }, [attempt]);
  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);
  return { mosques: data?.mosques ?? null, needs: data?.needs ?? {}, failed, retry };
}

/** The time now, refreshed twice a minute. Null until the page is open in a browser. */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

// The visitor's position stays in this tab's memory. It is never stored or sent anywhere.
type Place = { spot: Spot | null; state: 'idle' | 'locating' | 'noGps' | 'gpsDenied' };
const START: Place = { spot: null, state: 'idle' };
let place = START;
const listeners = new Set<() => void>();
const setPlace = (next: Place) => {
  place = next;
  listeners.forEach((f) => f());
};

export function locate() {
  if (place.state === 'locating') return;
  if (!navigator.geolocation) return setPlace({ spot: null, state: 'noGps' });
  setPlace({ ...place, state: 'locating' });
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => setPlace({ spot: { lat: coords.latitude, lng: coords.longitude }, state: 'idle' }),
    () => setPlace({ ...place, state: 'gpsDenied' }),
    { enableHighAccuracy: true, timeout: 15000 }
  );
}

export function usePlace(): Place {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => place,
    () => START
  );
}
