import { Check, HandHeart } from 'lucide-react';
import { formatDay, goalOf, raisedTotal, taka, type Work } from '@/lib/mosqueInfo';
import type { Lang } from '@/lib/useLang';

export type WorkUpdate = { id: string; work_id: string; body: string; spent_amount: number | null; created_at: string };

const COPY = {
  en: {
    of: (a: string, b: string) => `${a} of ${b} raised`, sum: (a: string) => `${a} was raised for this`, left: 'still needed', full: 'The full amount has been raised, alhamdulillah. The work can begin.', give: 'Donate for this',
    site: 'Through Jamat Finder', box: 'From the mosque', used: 'How the money was used', spent: 'spent', done: 'Work finished, alhamdulillah', before: 'Before', after: 'After',
  },
  bn: {
    of: (a: string, b: string) => `${b}-এর মধ্যে ${a} সংগৃহীত`, sum: (a: string) => `এই কাজে ${a} সংগ্রহ হয়েছে`, left: 'আরও প্রয়োজন', full: 'আলহামদুলিল্লাহ, পুরো টাকা সংগ্রহ হয়েছে। এখন কাজ শুরু হতে পারে।', give: 'এই কাজে দান করুন',
    site: 'জামাত ফাইন্ডারের মাধ্যমে', box: 'মসজিদের নিজস্ব সংগ্রহ', used: 'টাকা যেভাবে খরচ হয়েছে', spent: 'খরচ', done: 'আলহামদুলিল্লাহ, কাজ শেষ হয়েছে', before: 'আগে', after: 'এখন',
  },
};

function Photo({ src, alt, label }: { src: string; alt: string; label?: string }) {
  return (
    <figure className="relative">
      <img src={src} alt={label ? `${alt} (${label})` : alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
      {label && <figcaption className="absolute left-2 top-2 rounded-lg bg-[#33211a]/85 px-2.5 py-1 text-sm font-semibold text-white">{label}</figcaption>}
    </figure>
  );
}

/** What the mosque needs, with a photo and its own donate button, then the work already finished. */
export default function MosqueNeeds({ works, updates, lang, onGive }: { works: Work[]; updates: WorkUpdate[]; lang: Lang; onGive?: (workId: string) => void }) {
  const t = COPY[lang];
  const sorted = [...works].sort((a, b) => Number(a.status === 'completed') - Number(b.status === 'completed'));
  return (
    <div className="space-y-4">
      {sorted.map((w) => {
        const goal = goalOf(w);
        const raised = raisedTotal(w);
        const site = Number(w.raised_amount ?? 0);
        const box = Number(w.box_amount ?? 0);
        const finished = w.status === 'completed';
        const news = updates.filter((u) => u.work_id === w.id);
        return (
          <article key={w.id} className="overflow-hidden rounded-[18px] border border-[#e8d9c2] bg-white">
            {finished && w.need_photo_url && w.done_photo_url ? (
              <div className="grid grid-cols-2 gap-0.5">
                <Photo src={w.need_photo_url} alt={w.title} label={t.before} />
                <Photo src={w.done_photo_url} alt={w.title} label={t.after} />
              </div>
            ) : (
              (finished ? w.done_photo_url : w.need_photo_url) && <Photo src={(finished ? w.done_photo_url : w.need_photo_url) as string} alt={w.title} />
            )}
            <div className="p-4 sm:p-5">
              {finished && <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#14532d]"><Check className="h-5 w-5 shrink-0" /> {t.done}</p>}
              <h3 className="text-xl font-bold">{w.title}</h3>
              {finished && w.done_note && <p className="mt-1 whitespace-pre-line text-[#4a342a]">{w.done_note}</p>}
              {!finished && w.description && <p className="mt-1 whitespace-pre-line text-[#4a342a]">{w.description}</p>}
              {goal > 0 && (
                <>
                  {!finished && (
                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#efe5d5]">
                      <div className="h-full rounded-full bg-[#9c4a2f]" style={{ width: `${Math.min(100, (raised / goal) * 100)}%` }} />
                    </div>
                  )}
                  {(!finished || raised > 0) && <p className="mt-2 font-semibold">{finished ? t.sum(taka(raised, lang)) : t.of(taka(raised, lang), taka(goal, lang))}</p>}
                  {site > 0 && box > 0 && <p className="text-sm text-[#6b5145]">{t.site}: {taka(site, lang)} · {t.box}: {taka(box, lang)}</p>}
                  {!finished && (raised < goal ? <p className="font-semibold text-[#9c4a2f]">{taka(goal - raised, lang)} {t.left}</p> : <p className="font-semibold text-[#14532d]">{t.full}</p>)}
                </>
              )}
              {w.bank_details && <p className="mt-2 whitespace-pre-line text-sm">{w.bank_details}</p>}
              {news.length > 0 && (
                <div className="mt-3 border-t border-[#e8d9c2] pt-3 text-sm">
                  <p className="font-semibold">{t.used}</p>
                  <ul className="mt-1 space-y-2">
                    {news.map((u) => (
                      <li key={u.id}>
                        <p className="whitespace-pre-line">{u.body}</p>
                        <p className="text-[#6b5145]">{formatDay(u.created_at, lang)}{u.spent_amount !== null && ` · ${taka(u.spent_amount, lang)} ${t.spent}`}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {!finished && onGive && (goal === 0 || raised < goal) && (
                <button type="button" onClick={() => onGive(w.id)} className="mt-4 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[#9c4a2f] px-4 font-semibold text-[#fff9ee] hover:bg-[#6f2f1b]">
                  <HandHeart className="h-5 w-5" /> {t.give}
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
