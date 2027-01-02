'use client';

import { localizeDisplayText } from '@/lib/banglaNames';
import { useLang } from '@/lib/useLang';

type AreaFilterBarProps = {
  areas: string[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
};

export default function AreaFilterBar({ areas, selectedArea, onSelectArea }: AreaFilterBarProps) {
  const isBn = useLang() === 'bn';
  return (
    <section className="pt-1">
      <h2 className="mb-2.5 text-sm font-semibold text-[#5a4338]">{isBn ? 'এলাকা অনুযায়ী খুঁজুন' : 'Browse by area'}</h2>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {['All Areas', ...areas].map((area) => {
          const active = selectedArea === area;
          return (
            <button
              key={area}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectArea(area)}
              className={`shrink-0 cursor-pointer rounded-full border min-h-11 px-4 text-[15px] font-semibold transition ${
                active
                  ? 'border-[#173f4a] bg-[#173f4a] text-white'
                  : 'border-[#e8d9c2] bg-white text-[#33211a] hover:border-[#9c4a2f]'
              }`}
            >
              {area === 'All Areas' ? (isBn ? 'সব এলাকা' : 'All areas') : localizeDisplayText(area, isBn)}
            </button>
          );
        })}
      </div>
    </section>
  );
}
