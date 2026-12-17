'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function AdminProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [mosque, setMosque] = useState<any>(null);

  // Profile fields
  const [capacity, setCapacity] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');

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
      setMessage(`${folder} photo uploaded! URL: ${urlData.publicUrl}`);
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
      goal_amount: workGoal ? Number(workGoal) : 0,
      raised_amount: workRaised ? Number(workRaised) : 0,
      donation_details: workDetails || null,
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

  if (loading) return <div className="p-8 text-center">Loading mosque profile...</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Manage Mosque Profile</h1>
            <p className="text-sm text-slate-500">{mosque?.name || 'Not assigned'}</p>
          </div>
          <Link href="/admin" className="text-sm font-medium text-emerald-700 hover:underline">
            ← Back to Jamat Timings
          </Link>
        </div>

        {message && <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-sm">{message}</div>}
        {errorMsg && <div className="p-3 rounded-lg bg-red-50 text-red-800 text-sm">{errorMsg}</div>}

        {mosque && (
          <>
            {/* 1. Profile & Media */}
            <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">1. Mosque Details & Photos</h2>
              <div>
                <label className="block text-sm font-medium text-slate-700">Capacity (Musallis)</label>
                <input
                  type="number"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  placeholder="e.g. 1200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Description / History</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  placeholder="Write about the mosque..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Upload Cover Photo</label>
                {coverUrl && (
                  <img
                    src={coverUrl}
                    alt="Current Cover"
                    className="mt-2 mb-2 h-40 w-full object-cover rounded-xl border border-slate-200"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'cover')}
                  className="mt-1 block w-full text-sm text-slate-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Upload Gallery / Design Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'gallery')}
                  className="mt-1 block w-full text-sm text-slate-600"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-xl text-sm"
              >
                {saving ? 'Saving...' : 'Save Profile Details'}
              </button>
            </form>

            {/* 2. Staff Directory */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">2. Staff Directory (Imam / Khatib / Muazzin)</h2>

              {staffList.length > 0 && (
                <div className="space-y-2 border-b border-slate-100 pb-4">
                  {staffList.map((member) => (
                    <div key={member.id} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {member.name} <span className="text-xs font-normal text-emerald-700">({member.role})</span>
                        </p>
                        {member.phone && <p className="text-xs text-slate-500">{member.phone}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteStaff(member.id)}
                        disabled={saving}
                        className="text-xs font-medium text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddStaff} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    className="rounded-lg border border-slate-300 p-2 text-sm"
                    placeholder="Full Name"
                  />
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value)}
                    className="rounded-lg border border-slate-300 p-2 text-sm"
                  >
                    <option>Imam</option>
                    <option>Khatib</option>
                    <option>Muazzin</option>
                    <option>Committee</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={staffPhone}
                  onChange={(e) => setStaffPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                  placeholder="Phone (optional)"
                />
                <textarea
                  rows={2}
                  value={staffBio}
                  onChange={(e) => setStaffBio(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                  placeholder="Short bio (optional)"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-sm"
                >
                  Add Staff Member
                </button>
              </form>
            </div>

            {/* 3. Needed Works & Donations */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">3. Needed Works / Donation Campaigns</h2>

              {worksList.length > 0 && (
                <div className="space-y-2 border-b border-slate-100 pb-4">
                  {worksList.map((work) => (
                    <div key={work.id} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{work.title}</p>
                        <p className="text-xs text-slate-500">
                          Raised: ৳{work.raised_amount || 0} / Goal: ৳{work.goal_amount || 0}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteWork(work.id)}
                        disabled={saving}
                        className="text-xs font-medium text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddWork} className="space-y-3">
                <input
                  type="text"
                  required
                  value={workTitle}
                  onChange={(e) => setWorkTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                  placeholder="e.g. AC Repair or 2nd Floor Extension"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="number"
                    value={workGoal}
                    onChange={(e) => setWorkGoal(e.target.value)}
                    className="rounded-lg border border-slate-300 p-2 text-sm"
                    placeholder="Goal Amount (BDT)"
                  />
                  <input
                    type="number"
                    value={workRaised}
                    onChange={(e) => setWorkRaised(e.target.value)}
                    className="rounded-lg border border-slate-300 p-2 text-sm"
                    placeholder="Raised Amount (BDT)"
                  />
                </div>
                <textarea
                  rows={2}
                  value={workDetails}
                  onChange={(e) => setWorkDetails(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                  placeholder="bKash / Nagad / Bank Account details"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm"
                >
                  Add Donation Work
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
