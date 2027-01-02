import Link from 'next/link';
import { HandHeart, Navigation } from 'lucide-react';
import { localizeMosqueName } from '@/lib/bnMosque';
import { PRAYERS, directionsUrl, hasTimes, raisedTotal, taka } from '@/lib/mosqueInfo';
import { awayText, clockText, leftText, walkMinutes, WALKABLE_KM, type Jamaat } from '@/lib/jamaatNow';
import type { Mosque, Need } from '@/lib/useMosques';
import type { Lang } from '@/lib/useLang';

export type Listed = Mosque & { km?: number; jamaat: Jamaat | null };

/** Near enough to walk there before the jamaat starts. Without a distance, only the clock can decide. */
export function canCatch(m: Listed, near: boolean): boolean {
  if (!m.jamaat || m.jamaat.tomorrow) return false;
  if (!near) return true;
  return m.km !== undefined && m.km <= WALKABLE_KM && walkMinutes(m.km) <= m.jamaat.left;
}

const COPY = {
  en: { none: 'Not updated yet', tomorrow: 'Tomorrow', directions: 'Directions', needs: 'Needs help', of: (a: string, b: string) => `${a} of ${b} raised` },
  bn: { none: 'এখনো হালনাগাদ হয়নি', tomorrow: 'আগামীকাল', directions: 'পথ দেখুন', needs: 'সাহায্য প্রয়োজন', of: (a: string, b: string) => `${b}-এর মধ্যে ${a} সংগৃহীত` },
};

export default function MosqueRow({ mosque: m, lang, need }: { mosque: Listed; lang: Lang; need?: Need }) {
  const t = COPY[lang];
  const j = m.jamaat;
  const spare = j ? j.left - (m.km === undefined ? 0 : walkMinutes(m.km)) : 0;
  const tone = !j || j.tomorrow || spare < 0 ? 'bg-[#efe5d5] text-[#5a4338]' : spare < 10 ? 'bg-[#fbe3b8] text-[#643a00]' : 'bg-[#d9efe1] text-[#14532d]';
  return (
    <article className="relative rounded-[18px] border border-[#e8d9c2] bg-white p-4 transition hover:border-[#9c4a2f]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-[19px] font-bold leading-snug">
          <Link href={`/mosque/${m.id}`} className="after:absolute after:inset-0 after:rounded-[18px]">
            {localizeMosqueName(m.name, undefined, lang)}
          </Link>
        </h3>
        {j && <span className={`mt-0.5 shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${tone}`}>{j.tomorrow ? t.tomorrow : leftText(j.left, lang)}</span>}
      </div>
      <div className="mt-1 flex items-end justify-between gap-3">
        <div className="min-w-0 text-[15px] text-[#6b5145]">
          <p>{localizeMosqueName(m.address || m.area, undefined, lang)}</p>
          {m.km !== undefined && <p className="font-semibold text-[#173f4a]">{awayText(m.km, lang)}</p>}
          {!j && !hasTimes(m) && <p>{t.none}</p>}
        </div>
        {j ? (
          <p className="shrink-0 text-right">
            <span className="block text-sm text-[#6b5145]">{PRAYERS.find((p) => p.key === j.key)![lang]}</span>
            <span className="font-heading block text-[28px] font-bold leading-tight text-[#9c4a2f]">{clockText(m[j.key], lang)}</span>
          </p>
        ) : null}
        {!j && (
          <a href={directionsUrl(m)} target="_blank" rel="noopener noreferrer" className="relative z-10 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[#b9cdd0] px-3 text-sm font-semibold text-[#173f4a]">
            <Navigation className="h-4 w-4" /> {t.directions}
          </a>
        )}
      </div>
      {need && m.canGive && (
        <Link href={`/mosque/${m.id}#needs`} className="relative z-10 mt-3 flex items-start gap-2.5 rounded-xl bg-[#ddecee] px-3.5 py-2.5 text-sm text-[#173f4a]">
          <HandHeart className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            <strong>{t.needs}: {need.title}</strong>
            <span className="block">{t.of(taka(raisedTotal(need), lang), taka(need.target_amount!, lang))}</span>
          </span>
        </Link>
      )}
    </article>
  );
}
