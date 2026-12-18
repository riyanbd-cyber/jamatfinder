'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Lock, LogOut, Save, CheckCircle2, ArrowLeft, Clock, UserPlus } from 'lucide-react';
import Link from 'next/link';
import LanguageToggle from '@/components/LanguageToggle';

interface Mosque {
  id: string;
  name: string;
  address: string;
  fajr_jamat: string;
  dhuhr_jamat: string;
  asr_jamat: string;
  maghrib_jamat: string;
  isha_jamat: string;
  jummah_jamat: string;
  has_ac: boolean;
  has_women_space: boolean;
  has_elevator: boolean;
  has_washroom: boolean;
}

interface MosqueOption {
  id: string;
  name: string;
  address: string;
}

export default function AdminPortal() {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<any>(null);
  const [mosque, setMosque] = useState<Mosque | null>(null);
  const [mosqueList, setMosqueList] = useState<MosqueOption[]>([]);
  const [pendingClaim, setPendingClaim] = useState<{ mosque_name?: string; status: string } | null>(null);

  const [selectedMosqueId, setSelectedMosqueId] = useState('');
  const [committeeName, setCommitteeName] = useState('');
  const [phone, setPhone] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchAssignedMosque(session.user.id);
      } else {
        setLoading(false);
      }
    });
  }, []);

  async function fetchAssignedMosque(userId: string) {
    setLoading(true);
    const { data, error } = await supabase
      .from('mosques')
      .select('*')
      .eq('admin_user_id', userId)
      .single();

    if (!error && data) {
      setMosque(data);
      setPendingClaim(null);
    } else {
      setMosque(null);
      await fetchClaimData(userId);
    }
    setLoading(false);
  }

  async function fetchClaimData(userId: string) {
    const [{ data: claims }, { data: mosques }] = await Promise.all([
      supabase
        .from('mosque_claims')
        .select('status, mosque_id, mosques(name)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1),
      supabase.from('mosques').select('id, name, address').order('name', { ascending: true }),
    ]);

    if (mosques) setMosqueList(mosques);
    if (claims && claims.length > 0 && claims[0].status === 'pending') {
      const m = claims[0].mosques as any;
      setPendingClaim({
        status: claims[0].status,
        mosque_name: m?.name || 'your selected mosque',
      });
    } else {
      setPendingClaim(null);
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setMessage('');
    setLoading(true);

    if (authMode === 'login') {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
      } else if (data.user) {
        setUser(data.user);
        await fetchAssignedMosque(data.user.id);
      }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
      } else if (data.session?.user) {
        setUser(data.session.user);
        await fetchAssignedMosque(data.session.user.id);
      } else {
        setMessage('Account created! Check your email to confirm, then sign in.');
        setAuthMode('login');
        setLoading(false);
      }
    }
  }

  async function handleClaimSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !selectedMosqueId) return;
    setSubmittingClaim(true);
    setErrorMsg('');
    setMessage('');

    const { error } = await supabase.from('mosque_claims').insert({
      user_id: user.id,
      user_email: user.email,
      mosque_id: selectedMosqueId,
      committee_name: committeeName.trim(),
      phone: phone.trim(),
    });

    if (error) {
      setSubmittingClaim(false);
      setErrorMsg('Failed to submit request: ' + error.message);
      return;
    }

    const picked = mosqueList.find((m) => m.id === selectedMosqueId);

    try {
      await fetch('/api/notify-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mosqueName: picked?.name || selectedMosqueId,
          committeeName: committeeName.trim(),
          phone: phone.trim(),
          email: user.email,
        }),
      });
    } catch {
      // Claim is already saved in Supabase even if the alert fails
    }

    setSubmittingClaim(false);
    setPendingClaim({ status: 'pending', mosque_name: picked?.name || 'your mosque' });
    setMessage('Verification request submitted!');
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setMosque(null);
    setPendingClaim(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!mosque) return;
    setSaving(true);
    setMessage('');
    setErrorMsg('');

    const { error } = await supabase
      .from('mosques')
      .update({
        fajr_jamat: mosque.fajr_jamat,
        dhuhr_jamat: mosque.dhuhr_jamat,
        asr_jamat: mosque.asr_jamat,
        maghrib_jamat: mosque.maghrib_jamat,
        isha_jamat: mosque.isha_jamat,
        jummah_jamat: mosque.jummah_jamat,
        has_ac: Boolean(mosque.has_ac),
        has_women_space: Boolean(mosque.has_women_space),
        has_elevator: Boolean(mosque.has_elevator),
        has_washroom: Boolean(mosque.has_washroom),
        updated_at: new Date().toISOString(),
      })
      .eq('id', mosque.id);

    setSaving(false);
    if (error) {
      setErrorMsg('Failed to update: ' + error.message);
    } else {
      setMessage('Jamat timings updated live!');
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-emerald-900 text-white shadow">
        <div className="max-w-xl mx-auto px-4 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">JamatFinder Committee Portal</h1>
            <div className="mt-2"><LanguageToggle variant="light" /></div>
            <p className="text-emerald-200 text-xs mt-0.5">Verified Mosque Schedule Management</p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-1 text-xs bg-emerald-800 hover:bg-emerald-700 px-3 py-2 rounded-lg transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Public Site
          </Link>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12 text-slate-500">Checking credentials...</div>
        ) : !user ? (
          <form
            onSubmit={handleAuth}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
          >
            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setErrorMsg(''); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  authMode === 'login' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('signup'); setErrorMsg(''); }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  authMode === 'signup' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500'
                }`}
              >
                Committee Sign Up
              </button>
            </div>

            <div className="flex items-center gap-2 text-emerald-800 font-bold text-lg">
              {authMode === 'login' ? <Lock className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
              {authMode === 'login' ? 'Mosque Admin Login' : 'Create Committee Account'}
            </div>
            <p className="text-sm text-slate-500">
              {authMode === 'login'
                ? 'Sign in with your committee email and password to update jamat timings.'
                : 'Create an account, then select your mosque so our team can verify and link your access.'}
            </p>

            {message && (
              <div className="bg-emerald-50 text-emerald-800 text-xs p-3 rounded-lg border border-emerald-200">
                {message}
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-200">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="committee@baitulaman.org"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
            >
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        ) : !mosque ? (
          pendingClaim ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-3">
              <Clock className="w-8 h-8 text-amber-500 mx-auto" />
              <p className="font-bold text-slate-800">Verification Pending</p>
              <p className="text-sm text-slate-500">
                Your request to manage <strong>{pendingClaim.mosque_name}</strong> is under review by the JamatFinder team. Once verified, you will be able to update jamat timings here.
              </p>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 px-4 py-2 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleClaimSubmit}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-lg text-slate-900">Request Mosque Access</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Logged in as <strong>{user.email}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg border border-slate-200 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </div>

              {errorMsg && (
                <div className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-200">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Select Your Mosque
                </label>
                <select
                  required
                  value={selectedMosqueId}
                  onChange={(e) => setSelectedMosqueId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">-- Choose an enlisted mosque --</option>
                  {mosqueList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.address}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Your Name &amp; Role
                </label>
                <input
                  type="text"
                  required
                  value={committeeName}
                  onChange={(e) => setCommitteeName(e.target.value)}
                  placeholder="e.g., Karim Uddin, Secretary"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Phone / WhatsApp Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingClaim}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
              >
                {submittingClaim ? 'Submitting...' : 'Submit Verification Request'}
              </button>
            </form>
          )
        ) : (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  Assigned Mosque
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-1.5">{mosque.name}</h2>
                <p className="text-xs text-slate-500">{mosque.address}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg border border-slate-200 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </div>

            {message && (
              <div className="bg-emerald-50 text-emerald-800 text-xs font-medium p-3 rounded-xl border border-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {message}
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl border border-red-200">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'fajr_jamat', label: 'Fajr Jamat' },
                { key: 'dhuhr_jamat', label: 'Dhuhr Jamat' },
                { key: 'asr_jamat', label: 'Asr Jamat' },
                { key: 'maghrib_jamat', label: 'Maghrib Jamat' },
                { key: 'isha_jamat', label: 'Isha Jamat' },
                { key: 'jummah_jamat', label: 'Jummah Jamat' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="time"
                    required
                    value={(mosque as any)[field.key]?.slice(0, 5) || ''}
                    onChange={(e) =>
                      setMosque({ ...mosque, [field.key]: e.target.value + ':00' })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(mosque.has_ac)}
                  onChange={(e) => setMosque({ ...mosque, has_ac: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                Air Conditioned (AC)
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(mosque.has_women_space)}
                  onChange={(e) => setMosque({ ...mosque, has_women_space: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                Women&apos;s Prayer Space
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(mosque.has_elevator)}
                  onChange={(e) => setMosque({ ...mosque, has_elevator: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                Elevator
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(mosque.has_washroom)}
                  onChange={(e) => setMosque({ ...mosque, has_washroom: e.target.checked })}
                  className="rounded text-emerald-600"
                />
                Washroom
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 rounded-xl text-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save & Publish Jamat Timings'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
