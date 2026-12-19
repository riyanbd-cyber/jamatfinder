'use client';

import { localizeDisplayText } from "@/lib/banglaNames";
type AreaFilterBarProps = {
  areas: string[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
  hasLocation: boolean;
  onRequestLocation: () => void;
};


const AREA_EN_MAP: Record<string, string> = {
  "বাড্ডা / রামপুরা": "Badda / Rampura",
  "বনানী": "Banani",
  "বসুন্ধরা আবাসিক এলাকা": "Bashundhara R/A",
  "ধানমন্ডি": "Dhanmondi",
  "গুলশান": "Gulshan",
  "কাকরাইল": "Kakrail",
  "মানিকনগর / যাত্রাবাড়ী": "Maniknagar / Jatrabari",
  "মানিকনগর": "Maniknagar",
  "যাত্রাবাড়ী": "Jatrabari",
  "মিরপুর": "Mirpur",
  "উত্তরা": "Uttara",
  "মোহাম্মদপুর": "Mohammadpur",
  "মগবাজার": "Mogbazar",
  "মতিঝিল": "Motijheel",
};
function formatAreaLabel(label: string, lang: string) {
  return lang === 'en' ? (AREA_EN_MAP[label] || label) : label;
}

export default function AreaFilterBar({
  areas,
  selectedArea,
  onSelectArea,
  hasLocation,
  onRequestLocation,
}: AreaFilterBarProps) {
  const allAreas = ['All Areas', ...areas];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 pt-4 pb-2">
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Browse by Area
        </span>
        {!hasLocation && (
          <button
            type="button"
            onClick={onRequestLocation}
            className="text-xs font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-2 cursor-pointer"
          >
            Enable GPS to sort by distance
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {allAreas.map((area) => {
          const active = selectedArea === area;
          return (
            <button
              key={formatAreaLabel(String(area), typeof window !== 'undefined' ? (localStorage.getItem('jf_lang') || 'en') : 'en')}
              type="button"
              onClick={() => onSelectArea(area)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer border shadow-xs ${
                active
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-md scale-[1.02]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/70 hover:text-emerald-800'
              }`}
            >
              {localizeDisplayText(area, true)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
