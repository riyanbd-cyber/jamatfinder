import { supabase } from './supabase';
import { WALLETS, num } from './mosqueInfo';
import type { Lang } from './useLang';

export type Donation = {
  id: string;
  mosque_id: string;
  work_id: string | null;
  amount: number;
  method: string;
  trx_id: string;
  donor_name: string | null;
  status: 'pending' | 'confirmed' | 'rejected';
  created_at: string;
};
const COLUMNS = 'id, mosque_id, work_id, amount, method, trx_id, donor_name, status, created_at';

export function methodName(method: string, lang: Lang): string {
  return WALLETS.find((w) => w.key === method)?.[lang] ?? (lang === 'bn' ? 'ব্যাংক' : 'Bank');
}

/** The current month in Dhaka, as YYYY-MM. */
export function thisMonth(): string {
  return new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 7);
}

/** Newest first, back to December 2026, when donation records began. */
export function monthsSoFar(): string[] {
  const list: string[] = [];
  const [y, m] = thisMonth().split('-').map(Number);
  for (let i = y * 12 + m - 1; i >= 2026 * 12 + 11; i--) list.push(`${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`);
  return list;
}

export function monthName(month: string, lang: Lang): string {
  return new Date(`${month}-15T00:00:00Z`).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** Every confirmed donation made in one month (Dhaka time). The database only returns mosques this account manages. */
export async function confirmedInMonth(month: string, mosqueId?: string): Promise<{ rows: Donation[]; error: unknown }> {
  const [y, m] = month.split('-').map(Number);
  const after = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
  const rows: Donation[] = [];
  // The database sends at most 1000 rows at a time, so keep asking until a page is not full.
  for (let from = 0; ; from += 1000) {
    let query = supabase.from('donations').select(COLUMNS).eq('status', 'confirmed')
      .gte('created_at', `${month}-01T00:00:00+06:00`).lt('created_at', `${after}-01T00:00:00+06:00`)
      .order('created_at').order('id').range(from, from + 999);
    if (mosqueId) query = query.eq('mosque_id', mosqueId);
    const { data, error } = await query;
    if (error) return { rows, error };
    rows.push(...(data as Donation[]));
    if (data.length < 1000) return { rows, error: null };
  }
}

export async function recentDonations(mosqueId: string, status: Donation['status'], limit: number) {
  const { data, error } = await supabase.from('donations').select(COLUMNS).eq('mosque_id', mosqueId).eq('status', status)
    .order('created_at', { ascending: status === 'pending' }).limit(limit);
  return { rows: (data ?? []) as Donation[], error };
}

export function peopleGave(count: number, lang: Lang): string {
  if (lang === 'bn') return `${num(count, lang)}টি দান`;
  return `${count} ${count === 1 ? 'donation' : 'donations'}`;
}
