'use client';

import { useState } from 'react';
import type { Lang } from '@/lib/useLang';

export const inputClass =
  'w-full min-w-0 rounded-xl border border-[#d8cbb8] bg-white px-3.5 py-3 text-base text-[#1f2937] placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-emerald-700';
export const mainButton =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1b4332] px-5 py-3 font-semibold text-white transition hover:bg-[#143326] disabled:cursor-default disabled:opacity-60';
export const plainButton =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#d8cbb8] bg-white px-4 py-2.5 font-semibold text-[#1b4332] transition hover:bg-[#faf8f5] disabled:opacity-60';

export function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#e8e2d9] bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold text-[#1b4332]">{title}</h2>
      {hint && <p className="mt-1 text-sm text-[#6b7280]">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-sm font-semibold text-[#374151]">{label}</span>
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
      className={`rounded-xl border p-3 text-sm font-medium ${note.ok ? 'border-[#c7dfd3] bg-[#e9f2ee] text-[#1b4332]' : 'border-red-200 bg-red-50 text-red-800'}`}
    >
      {note.text}
    </p>
  );
}

export function FileButton({ label, busy, onFile }: { label: string; busy?: boolean; onFile: (file: File) => void }) {
  return (
    <label className={`${plainButton} focus-within:ring-2 focus-within:ring-emerald-700 ${busy ? 'opacity-60' : ''}`}>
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
