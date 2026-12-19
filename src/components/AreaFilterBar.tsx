'use client';

import { useEffect, useState } from "react";
import { localizeDisplayText } from "@/lib/banglaNames";
type AreaFilterBarProps = {
  areas: string[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
  hasLocation: boolean;
  onRequestLocation: () => void;
};

export default function AreaFilterBar({
  areas,
  selectedArea,
  onSelectArea,
  hasLocation,
  onRequestLocation,
}: AreaFilterBarProps) {
  const [isBn, setIsBn] = useState(false);

  useEffect(() => {
    const syncLang = () => {
      try {
        setIsBn(window.localStorage.getItem("jf_lang") === "bn");
      } catch {}
    };
    syncLang();
    window.addEventListener("storage", syncLang);
    window.addEventListener("jamatfinder-lang-change", syncLang);
    return () => {
      window.removeEventListener("storage", syncLang);
      window.removeEventListener("jamatfinder-lang-change", syncLang);
    };
  }, []);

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
              key={area}
              type="button"
              onClick={() => onSelectArea(area)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer border shadow-xs ${
                active
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-md scale-[1.02]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/70 hover:text-emerald-800'
              }`}
            >
              {localizeDisplayText(area, isBn)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
