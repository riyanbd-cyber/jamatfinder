'use client';

import { AdminEnglishGuard } from "@/components/AdminEnglishGuard";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import LanguageToggle from '@/components/LanguageToggle';
import { supabase } from '@/lib/supabase';

export default function AdminProfilePage() {
  const [uiLang, setUiLang] = useState<'en' | 'bn'>('en');
  useEffect(() => {
    const syncLang = (e?: Event) => {
      try {
        const detailLang = (e as CustomEvent<{ lang?: string }>)?.detail?.lang;
        const saved =
          detailLang ||
          window.localStorage.getItem('jf_lang') ||
          window.localStorage.getItem('jamatfinder_ui_lang') ||
          window.localStorage.getItem('jamatfinder_lang') ||
          window.localStorage.getItem('lang');
        if (saved === 'bn' || saved === 'en') setUiLang(saved);
      } catch {}
    };
    syncLang();
    window.addEventListener('storage', syncLang);
    window.addEventListener('jamatfinder-lang-change', syncLang as EventListener);
    return () => {
      window.removeEventListener('storage', syncLang);
      window.removeEventListener('jamatfinder-lang-change', syncLang as EventListener);
    };
  }, []);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [mosque, setMosque] = useState<any>(null);

  // Profile fields
  const [capacity, setCapacity] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementBody, setAnnouncementBody] = useState('');
  const [announcementActive, setAnnouncementActive] = useState(false);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);

  // Lists
  const [staffList, setStaffList] = useState<any[]>([]);
  const [worksList, setWorksList] = useState<any[]>([]);

  // Staff fields
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('Imam');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffBio, setStaffBio] = useState('');

  // Needed Work / Donation fields
  const [workTitle, setWorkTitle] = useState('');
  const [workGoal, setWorkGoal] = useState('');
  const [workRaised, setWorkRaised] = useState('');
  const [workDetails, setWorkDetails] = useState('');

  useEffect(() => {
    loadMosque();
  }, []);

  async function loadMosque() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setErrorMsg('Please log in at /admin first.');
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('mosques')
      .select('*')
      .eq('admin_user_id', user.id)
      .single();

    if (error || !data) {
      setErrorMsg('No mosque assigned to this account.');
    } else {
      setMosque(data);
      setCapacity(data.capacity?.toString() || '');
      setDescription(data.description || '');
      setCoverUrl(data.cover_image_url || '');
      setAnnouncementTitle(data.announcement_title || '');
      setAnnouncementBody(data.announcement_body || '');
      setAnnouncementActive(Boolean(data.announcement_active));
      setGalleryUrls(Array.isArray(data.gallery_urls) ? data.gallery_urls : []);
      await loadLists(data.id);
    }
    setLoading(false);
  }

  async function loadLists(mosqueId: string) {
    const [staffRes, worksRes] = await Promise.all([
      supabase.from('mosque_staff').select('*').eq('mosque_id', mosqueId).order('created_at'),
      supabase.from('mosque_works').select('*').eq('mosque_id', mosqueId).order('created_at', { ascending: false }),
    ]);
    setStaffList(staffRes.data || []);
    setWorksList(worksRes.data || []);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, folder: string) {
    if (!e.target.files?.[0] || !mosque) return;
    setSaving(true);
    setMessage('');
    setErrorMsg('');

    const file = e.target.files[0];
    const filePath = `${mosque.id}/${folder}-${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from('mosque-media')
      .upload(filePath, file);

    if (uploadError) {
      setErrorMsg(`Upload failed: ${uploadError.message}`);
      setSaving(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from('mosque-media')
      .getPublicUrl(filePath);

    if (folder === 'cover') {
      setCoverUrl(urlData.publicUrl);
      await supabase
        .from('mosques')
        .update({ cover_image_url: urlData.publicUrl })
        .eq('id', mosque.id);
      setMessage('Cover photo uploaded & saved!');
    } else {
      const updated = [...galleryUrls, urlData.publicUrl];
      setGalleryUrls(updated);
      await supabase.from('mosques').update({ gallery_urls: updated }).eq('id', mosque.id);
      setMessage('Gallery photo uploaded & saved!');
    }
    setSaving(false);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!mosque) return;
    setSaving(true);
    setMessage('');
    setErrorMsg('');

    const { error } = await supabase
      .from('mosques')
      .update({
        capacity: capacity ? Number(capacity) : null,
        description,
        cover_image_url: coverUrl || null,
        announcement_title: announcementTitle || null,
        announcement_body: announcementBody || null,
        announcement_active: announcementActive,
      })
      .eq('id', mosque.id);

    if (error) setErrorMsg(error.message);
    else setMessage('Mosque profile updated!');
    setSaving(false);
  }

  async function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    if (!mosque || !staffName) return;
    setSaving(true);
    setMessage('');
    setErrorMsg('');

    const { error } = await supabase.from('mosque_staff').insert({
      mosque_id: mosque.id,
      name: staffName,
      role: staffRole,
      phone: staffPhone || null,
      bio: staffBio || null,
    });

    if (error) setErrorMsg(error.message);
    else {
      setMessage('Staff member added!');
      setStaffName('');
      setStaffPhone('');
      setStaffBio('');
      await loadLists(mosque.id);
    }
    setSaving(false);
  }

  async function handleDeleteStaff(id: string) {
    if (!mosque) return;
    setSaving(true);
    const { error } = await supabase.from('mosque_staff').delete().eq('id', id);
    if (error) setErrorMsg(error.message);
    else {
      setMessage('Staff member removed.');
      await loadLists(mosque.id);
    }
    setSaving(false);
  }

  async function handleAddWork(e: React.FormEvent) {
    e.preventDefault();
    if (!mosque || !workTitle) return;
    setSaving(true);
    setMessage('');
    setErrorMsg('');

    const { error } = await supabase.from('mosque_works').insert({
      mosque_id: mosque.id,
      title: workTitle,
      target_amount: workGoal ? Number(workGoal) : null,
      raised_amount: workRaised ? Number(workRaised) : 0,
      bank_details: workDetails || null,
    });

    if (error) setErrorMsg(error.message);
    else {
      setMessage('Needed work / donation item added!');
      setWorkTitle('');
      setWorkGoal('');
      setWorkRaised('');
      setWorkDetails('');
      await loadLists(mosque.id);
    }
    setSaving(false);
  }

  async function handleDeleteWork(id: string) {
    if (!mosque) return;
    setSaving(true);
    const { error } = await supabase.from('mosque_works').delete().eq('id', id);
    if (error) setErrorMsg(error.message);
    else {
      setMessage('Donation work removed.');
      await loadLists(mosque.id);
    }
    setSaving(false);
  }

  async function handleRemoveGallery(urlToRemove: string) {
    if (!mosque) return;
    setSaving(true);
    const updated = galleryUrls.filter((u) => u !== urlToRemove);
    setGalleryUrls(updated);
    const { error } = await supabase.from('mosques').update({ gallery_urls: updated }).eq('id', mosque.id);
    if (error) setErrorMsg(error.message);
    else setMessage('Gallery photo removed.');
    setSaving(false);
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600';
  const labelClass = 'block text-sm font-medium text-slate-800';

  if (loading) {
    return (
      <div className="min-h-screen sunnah-surface bg-slate-50 flex items-center justify-center p-8 text-slate-700 font-medium">
        Loading mosque profile...
      </div>
    );
  }

  return (
    <>
      <AdminEnglishGuard lang={uiLang === "bn" ? "bn" : "en"} />
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Manage Mosque Profile</h1>
            <p className="text-sm font-medium text-emerald-700">{mosque?.name || 'Not assigned'}</p>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle variant="light" translatePage />
            <Link href="/admin" className="text-sm font-semibold text-emerald-700 hover:underline">
              ← Back to Jamat Timings
            </Link>
          </div>
        </div>

        {message && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium">
            {message}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {mosque && (
          <>
            {/* 1. Profile & Media */}
            <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-2xl sunnah-card border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900">1. Mosque Details & Photos</h2>

              <div>
                <label className={labelClass}>Capacity (Musallis)</label>
                <input
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className={inputClass}
                  placeholder="e.g. 1200"
                />
              </div>

              <div>
                <label className={labelClass}>Description / History</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputClass}
                  placeholder="Write about the mosque's history, facilities, or community programs..."
                />
              </div>

              <div>
                <label className={labelClass}>Upload Cover Photo</label>
                {coverUrl && (
                  <img
                    src={coverUrl}
                    alt="Current Cover"
                    className="mt-2 mb-2 h-44 w-full object-cover rounded-xl border border-slate-200"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'cover')}
                  className="mt-1 block w-full text-sm text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
                />
              </div>

              <div>
                <label className={labelClass}>Upload Gallery / Design Photo</label>
                {galleryUrls.length > 0 && (
                  <div className="mt-2 mb-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {galleryUrls.map((url, idx) => (
                      <div key={idx} className="relative group">
                        <img src={url} alt={`Gallery ${idx + 1}`} className="h-28 w-full object-cover rounded-xl border border-slate-200" />
                        <button type="button" onClick={() => handleRemoveGallery(url)} className="absolute top-1.5 right-1.5 rounded-lg bg-red-600/90 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-red-700">
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'gallery')}
                  className="mt-1 block w-full text-sm text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-800 hover:file:bg-slate-200"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition"
              >
                {saving ? 'Saving...' : 'Save Profile Details'}
              </button>
            </form>

            {/* 2. Staff Directory */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900">2. Staff Directory (Imam / Khatib / Muazzin)</h2>

              {staffList.length > 0 && (
                <div className="space-y-2 border-b border-slate-100 pb-4">
                  {staffList.map((member) => (
                    <div key={member.id} className="flex items-center justify-between bg-slate-50 border border-slate-200 p-3 rounded-xl">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {member.name}{' '}
                          <span className="ml-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">
                            {member.role}
                          </span>
                        </p>
                        {member.phone && <p className="text-xs text-slate-600 mt-0.5">{member.phone}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteStaff(member.id)}
                        disabled={saving}
                        className="text-xs font-semibold text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddStaff} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Full Name</label>
                    <input
                      type="text"
                      required
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      className={inputClass}
                      placeholder="e.g. Maulana Abdul Karim"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Role</label>
                    <select
                      value={staffRole}
                      onChange={(e) => setStaffRole(e.target.value)}
                      className={inputClass}
                    >
                      <option value="Imam">Imam</option>
                      <option value="Khatib">Khatib</option>
                      <option value="Muazzin">Muazzin</option>
                      <option value="Committee">Committee</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Phone Number (Optional)</label>
                  <input
                    type="text"
                    value={staffPhone}
                    onChange={(e) => setStaffPhone(e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 017XXXXXXXX"
                  />
                </div>

                <div>
                  <label className={labelClass}>Short Bio (Optional)</label>
                  <textarea
                    rows={2}
                    value={staffBio}
                    onChange={(e) => setStaffBio(e.target.value)}
                    className={inputClass}
                    placeholder="Qualifications, years of service, etc."
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition"
                >
                  Add Staff Member
                </button>
              </form>
            </div>

            {/* 3. Needed Works & Donations */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900">3. Needed Works / Donation Campaigns</h2>

              {worksList.length > 0 && (
                <div className="space-y-2 border-b border-slate-100 pb-4">
                  {worksList.map((work) => (
                    <div key={work.id} className="flex items-center justify-between bg-slate-50 border border-slate-200 p-3 rounded-xl">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{work.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Raised: ৳{Number(work.raised_amount || 0).toLocaleString()} / Goal: ৳{Number(work.target_amount || 0).toLocaleString()}

                        <div data-admin-donation-bar="true" className="mt-2 space-y-1">
                          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                            <div
                              className="h-full rounded-full bg-emerald-600 transition-all"
                              style={{
                                width: `${Math.min(100, Math.round((Number(work.raised_amount || 0) / Math.max(Number(work.target_amount || 1), 1)) * 100))}%`,
                              }}
                            />
                          </div>
                          <p className="text-[11px] font-medium text-emerald-700">
                            {Math.min(100, Math.round((Number(work.raised_amount || 0) / Math.max(Number(work.target_amount || 1), 1)) * 100))}% funded
                          </p>
                        </div>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteWork(work.id)}
                        disabled={saving}
                        className="text-xs font-semibold text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddWork} className="space-y-4">
                <div>
                  <label className={labelClass}>Campaign / Work Title</label>
                  <input
                    type="text"
                    required
                    value={workTitle}
                    onChange={(e) => setWorkTitle(e.target.value)}
                    className={inputClass}
                    placeholder="e.g. AC Repair or 2nd Floor Extension"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Goal Amount (BDT)</label>
                    <input
                      type="number"
                      value={workGoal}
                      onChange={(e) => setWorkGoal(e.target.value)}
                      className={inputClass}
                      placeholder="e.g. 500000"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Raised Amount (BDT)</label>
                    <input
                      type="number"
                      value={workRaised}
                      onChange={(e) => setWorkRaised(e.target.value)}
                      className={inputClass}
                      placeholder="e.g. 150000"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{uiLang === 'bn' ? 'বিকাশ / নগদ / ব্যাংক অ্যাকাউন্টের বিবরণ' : 'bKash / Nagad / Bank Account Details'}</label>
                  <textarea
                    rows={2}
                    value={workDetails}
                    onChange={(e) => setWorkDetails(e.target.value)}
                    className={inputClass}
                    placeholder="যেমন: বিকাশ পার্সোনাল: ০১৭XXXXXXXX | ব্যাংক: সিটি ব্যাংক, অ্যাকাউন্ট..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition"
                >
                  Add Donation Work
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
    </>
  );
}
