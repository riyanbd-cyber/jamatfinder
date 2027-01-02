'use client';

import { useState } from 'react';
import type { Lang } from '@/lib/useLang';

export const inputClass =
  'w-full min-w-0 rounded-xl border border-[#cdbba3] bg-white px-3.5 py-3 text-base text-[#33211a] placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#9c4a2f]';
export const mainButton =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#173f4a] px-5 py-3 font-semibold text-white transition hover:bg-[#10303a] disabled:cursor-default disabled:opacity-60';
export const plainButton =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#cdbba3] bg-white px-4 py-2.5 font-semibold text-[#173f4a] transition hover:bg-[#fbf5ea] disabled:opacity-60';

export function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[18px] border border-[#e8d9c2] bg-white p-5 sm:p-6">
      <h2 className="text-xl font-bold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-[#6b5145]">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-sm font-semibold text-[#4a342a]">{label}</span>
      {children}
    </label>
  );
}

export type Note = { ok: boolean; text: string } | null;

export function NoteBox({ note }: { note: Note }) {
  if (!note) return null;
  return (
    <p
      role={note.ok ? 'status' : 'alert'}
      className={`rounded-xl border p-3 text-sm font-medium ${note.ok ? 'border-[#a9d3b8] bg-[#d9efe1] text-[#14532d]' : 'border-red-200 bg-red-50 text-red-800'}`}
    >
      {note.text}
    </p>
  );
}

export function FileButton({ label, busy, onFile }: { label: string; busy?: boolean; onFile: (file: File) => void }) {
  return (
    <label className={`${plainButton} focus-within:ring-2 focus-within:ring-[#9c4a2f] ${busy ? 'opacity-60' : ''}`}>
      {label}
      <input
        type="file"
        accept="image/*"
        disabled={busy}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
      />
    </label>
  );
}

/** Removing something takes two taps, so one slip on a phone deletes nothing. */
export function RemoveButton({ lang, onRemove }: { lang: Lang; onRemove: () => void }) {
  const [sure, setSure] = useState(false);
  const bn = lang === 'bn';
  if (!sure)
    return (
      <button type="button" onClick={() => setSure(true)} className="cursor-pointer px-2 py-2 text-sm font-semibold text-red-700">
        {bn ? 'মুছুন' : 'Remove'}
      </button>
    );
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      <button type="button" onClick={onRemove} className="cursor-pointer rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white">
        {bn ? 'হ্যাঁ, মুছুন' : 'Yes, remove'}
      </button>
      <button type="button" onClick={() => setSure(false)} className="cursor-pointer px-2 py-2 text-sm font-semibold">
        {bn ? 'না' : 'No'}
      </button>
    </span>
  );
}
