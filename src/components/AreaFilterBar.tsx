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
    <section className="py-5">
      <h2 className="mb-2.5 text-sm font-semibold text-[#4b5563]">{isBn ? 'এলাকা অনুযায়ী খুঁজুন' : 'Browse by area'}</h2>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {['All Areas', ...areas].map((area) => {
          const active = selectedArea === area;
          return (
            <button
              key={area}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectArea(area)}
              className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'border-[#1b4332] bg-[#1b4332] text-white'
                  : 'border-[#e8e2d9] bg-white text-[#1f2937] hover:border-[#b08968]'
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
