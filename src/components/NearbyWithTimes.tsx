'use client';

import MosqueRow from './MosqueRow';
import { distanceKm, jamaatFor } from '@/lib/jamaatNow';
import { hasLocation, hasTimes } from '@/lib/mosqueInfo';
import { DAILY } from '@/lib/sky';
import { useMosques } from '@/lib/useMosques';
import type { Lang } from '@/lib/useLang';

/** For a mosque without times: the closest places where the next jamaat is known. */
export default function NearbyWithTimes({ id, area, latitude, longitude, now, lang }: { id: string; area: string; latitude: number | null; longitude: number | null; now: Date; lang: Lang }) {
  const { mosques } = useMosques();
  const here = hasLocation({ latitude, longitude }) ? { lat: latitude!, lng: longitude! } : null;
  const list = (mosques ?? [])
    .filter((m) => m.id !== id && hasTimes(m))
    .map((m) => ({ m, km: here ? distanceKm(here, m) : undefined }))
    .filter(({ m, km }) => (km === undefined ? m.area === area : km <= 3))
    .sort((a, b) => (a.km ?? 99) - (b.km ?? 99))
    .slice(0, 3);
  if (!list.length) return null;
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{lang === 'bn' ? 'আশপাশে যেসব মসজিদের সময় জানা আছে' : 'Nearby mosques with confirmed times'}</h2>
      <div className="space-y-3">
        {list.map(({ m, km }) => (
          <MosqueRow
            key={m.id}
            lang={lang}
            mosque={{ ...m, km, jamaat: DAILY.map((p) => jamaatFor(m, p.key, now)).filter((j) => j !== null).sort((a, b) => a.left - b.left)[0] ?? null }}
          />
        ))}
      </div>
    </section>
  );
}
