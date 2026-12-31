'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import PasswordInput from '@/components/PasswordInput';
import { errorText } from '@/lib/errors';
import type { Lang } from '@/lib/useLang';
import { Field, NoteBox, inputClass, mainButton, type Note } from './ui';

const COPY = {
  en: {
    login: 'Log in', signup: 'Create account', loginTitle: 'Log in to your mosque page', signupTitle: 'Create a free account',
    loginHint: 'Update jamaat times, notices, photos and donation details.',
    signupHint: 'After this you choose your mosque. We check each request before giving access.',
    email: 'Email', password: 'Password', rule: 'Password (at least 8 characters)', wait: 'Please wait...',
    forgot: 'Forgot your password?', needEmail: 'Type your email above first.',
    sent: 'We sent you a link to set a new password. Check your email.',
    confirm: 'Account created. Open the link we sent to your email, then log in here.',
  },
  bn: {
    login: 'লগইন', signup: 'অ্যাকাউন্ট খুলুন', loginTitle: 'আপনার মসজিদের পাতায় লগইন করুন', signupTitle: 'বিনামূল্যে অ্যাকাউন্ট খুলুন',
    loginHint: 'জামাতের সময়, নোটিশ, ছবি ও দানের তথ্য হালনাগাদ করুন।',
    signupHint: 'এরপর আপনার মসজিদ বেছে নেবেন। প্রতিটি আবেদন যাচাই করে অনুমতি দেওয়া হয়।',
    email: 'ইমেইল', password: 'পাসওয়ার্ড', rule: 'পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)', wait: 'অপেক্ষা করুন...',
    forgot: 'পাসওয়ার্ড ভুলে গেছেন?', needEmail: 'আগে উপরে আপনার ইমেইল লিখুন।',
    sent: 'নতুন পাসওয়ার্ড দেওয়ার লিংক পাঠানো হয়েছে। আপনার ইমেইল দেখুন।',
    confirm: 'অ্যাকাউন্ট তৈরি হয়েছে। ইমেইলে পাঠানো লিংকটি খুলে এখানে লগইন করুন।',
  },
};

export default function AuthPanel({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    const details = { email: email.trim(), password };
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword(details);
      if (error) setNote({ ok: false, text: errorText(error, lang) });
    } else {
      const { data, error } = await supabase.auth.signUp({
        ...details,
        options: { emailRedirectTo: `${window.location.origin}/admin${window.location.search}` },
      });
      if (error) setNote({ ok: false, text: errorText(error, lang) });
      else if (!data.session) {
        setMode('login');
        setNote({ ok: true, text: t.confirm });
      }
    }
    setBusy(false);
  }

  async function forgot() {
    if (!email.trim()) return setNote({ ok: false, text: t.needEmail });
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    setNote(error ? { ok: false, text: errorText(error, lang) } : { ok: true, text: t.sent });
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-4 rounded-2xl border border-[#e8e2d9] bg-white p-6">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#f5efe6] p-1">
        {(['login', 'signup'] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m);
              setNote(null);
            }}
            className={`cursor-pointer rounded-lg py-2.5 text-sm font-semibold ${mode === m ? 'bg-white text-[#1b4332] shadow-sm' : 'text-[#6b7280]'}`}
          >
            {t[m]}
          </button>
        ))}
      </div>
      <div>
        <h1 className="text-xl font-bold text-[#1b4332]">{mode === 'login' ? t.loginTitle : t.signupTitle}</h1>
        <p className="mt-1 text-sm text-[#6b7280]">{mode === 'login' ? t.loginHint : t.signupHint}</p>
      </div>
      <NoteBox note={note} />
      <Field label={t.email}>
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </Field>
      <Field label={mode === 'login' ? t.password : t.rule}>
        <PasswordInput
          required
          minLength={mode === 'login' ? undefined : 8}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </Field>
      <button type="submit" disabled={busy} className={`${mainButton} w-full`}>{busy ? t.wait : t[mode]}</button>
      {mode === 'login' && (
        <button type="button" onClick={forgot} disabled={busy} className="cursor-pointer text-sm font-semibold text-emerald-800 underline underline-offset-2">
          {t.forgot}
        </button>
      )}
    </form>
  );
}
