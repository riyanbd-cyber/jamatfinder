'use client';

import { useState, useEffect } from 'react';
import { Upload, Plus, Trash2, Check, Wrench, Users, Wallet, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface AdminExtrasProps {
  mosque: any;
  onMosqueUpdated: (updated: any) => void;
}

export default function AdminExtras({ mosque, onMosqueUpdated }: AdminExtrasProps) {
  const [uploadingWatermark, setUploadingWatermark] = useState(false);

  const [staff, setStaff] = useState<any[]>([]);
  const [staffName, setStaffName] = useState('');
  const [staffInitials, setStaffInitials] = useState('');
  const [staffRole, setStaffRole] = useState('Muazzin');
  const [staffDegrees, setStaffDegrees] = useState('');
  const [staffPhotoFile, setStaffPhotoFile] = useState<File | null>(null);
  const [addingStaff, setAddingStaff] = useState(false);

  const [works, setWorks] = useState<any[]>([]);
  const [workTitle, setWorkTitle] = useState('');
  const [workType, setWorkType] = useState('Repair');
  const [workDesc, setWorkDesc] = useState('');
  const [workBudget, setWorkBudget] = useState('');
  const [workStatus, setWorkStatus] = useState('In Progress');
  const [addingWork, setAddingWork] = useState(false);

  const [bkashNumber, setBkashNumber] = useState('');
  const [bkashType, setBkashType] = useState('Personal');
  const [nagadNumber, setNagadNumber] = useState('');
  const [nagadType, setNagadType] = useState('Personal');
  const [rocketNumber, setRocketNumber] = useState('');
  const [upayNumber, setUpayNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccountName, setBankAccountName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankBranch, setBankBranch] = useState('');
  const [bankRoutingNumber, setBankRoutingNumber] = useState('');
  const [donationNote, setDonationNote] = useState('');
  const [savingDonations, setSavingDonations] = useState(false);
  const [donationSaved, setDonationSaved] = useState(false);

  useEffect(() => {
    if (!mosque?.id) return;
    setBkashNumber(mosque.bkash_number || '');
    setBkashType(mosque.bkash_type || 'Personal');
    setNagadNumber(mosque.nagad_number || '');
    setNagadType(mosque.nagad_type || 'Personal');
    setRocketNumber(mosque.rocket_number || '');
    setUpayNumber(mosque.upay_number || '');
    setBankName(mosque.bank_name || '');
    setBankAccountName(mosque.bank_account_name || '');
    setBankAccountNumber(mosque.bank_account_number || '');
    setBankBranch(mosque.bank_branch || '');
    setBankRoutingNumber(mosque.bank_routing_number || '');
    setDonationNote(mosque.donation_note || '');
    fetchStaff();
    fetchWorks();
  }, [mosque?.id]);

  async function fetchStaff() {
    const { data } = await supabase
      .from('mosque_staff')
      .select('*')
      .eq('mosque_id', mosque.id)
      .order('sort_order', { ascending: true });
    if (data) setStaff(data);
  }

  async function fetchWorks() {
    const { data } = await supabase
      .from('mosque_works')
      .select('*')
      .eq('mosque_id', mosque.id);
    if (data) setWorks(data);
  }

  async function uploadToStorage(file: File, folder: string) {
    const ext = file.name.split('.').pop();
    const path = `${mosque.id}/${folder}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('mosque-media').upload(path, file, { upsert: true });
    if (error) throw error;
    const { data } = supabase.storage.from('mosque-media').getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleWatermarkUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingWatermark(true);
    try {
      const url = await uploadToStorage(file, 'watermark');
      const { data, error } = await supabase
        .from('mosques')
        .update({ watermark_url: url })
        .eq('id', mosque.id)
        .select('*')
        .single();
      if (error) throw error;
      if (data) onMosqueUpdated(data);
    } catch (err: any) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploadingWatermark(false);
    }
  }

  async function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    if (!staffName.trim()) return;
    setAddingStaff(true);
    try {
      const photo_url = staffPhotoFile ? await uploadToStorage(staffPhotoFile, 'staff') : null;
      const { error } = await supabase.from('mosque_staff').insert({
        mosque_id: mosque.id,
        name: staffName.trim(),
        initials: staffInitials.trim() || null,
        role: staffRole,
        degrees: staffDegrees.trim() || null,
        photo_url,
      });
      if (error) throw error;
      setStaffName('');
      setStaffInitials('');
      setStaffDegrees('');
      setStaffPhotoFile(null);
      await fetchStaff();
    } catch (err: any) {
      alert('Failed to add staff: ' + err.message);
    } finally {
      setAddingStaff(false);
    }
  }

  async function handleDeleteStaff(id: string) {
    await supabase.from('mosque_staff').delete().eq('id', id);
    fetchStaff();
  }

  async function handleAddWork(e: React.FormEvent) {
    e.preventDefault();
    if (!workTitle.trim()) return;
    setAddingWork(true);
    try {
      const { error } = await supabase.from('mosque_works').insert({
        mosque_id: mosque.id,
        title: workTitle.trim(),
        work_type: workType,
        description: workDesc.trim() || null,
        budget_bdt: workBudget ? Number(workBudget) : null,
        status: workStatus,
      });
      if (error) throw error;
      setWorkTitle('');
      setWorkDesc('');
      setWorkBudget('');
      await fetchWorks();
    } catch (err: any) {
      alert('Failed to add work: ' + err.message);
    } finally {
      setAddingWork(false);
    }
  }

  async function handleDeleteWork(id: string) {
    await supabase.from('mosque_works').delete().eq('id', id);
    fetchWorks();
  }

  async function handleSaveDonations(e: React.FormEvent) {
    e.preventDefault();
    setSavingDonations(true);
    setDonationSaved(false);
    const { data, error } = await supabase
      .from('mosques')
      .update({
        bkash_number: bkashNumber.trim() || null,
        bkash_type: bkashType,
        nagad_number: nagadNumber.trim() || null,
        nagad_type: nagadType,
        rocket_number: rocketNumber.trim() || null,
        upay_number: upayNumber.trim() || null,
        bank_name: bankName.trim() || null,
        bank_account_name: bankAccountName.trim() || null,
        bank_account_number: bankAccountNumber.trim() || null,
        bank_branch: bankBranch.trim() || null,
        bank_routing_number: bankRoutingNumber.trim() || null,
        donation_note: donationNote.trim() || null,
      })
      .eq('id', mosque.id)
      .select('*')
      .single();
    setSavingDonations(false);
    if (error) {
      alert('Failed to save donation details: ' + error.message);
    } else if (data) {
      onMosqueUpdated(data);
      setDonationSaved(true);
      setTimeout(() => setDonationSaved(false), 3000);
    }
  }

  return (
    <div className="space-y-8 mt-8">
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-3">
          <ImageIcon className="w-5 h-5 text-emerald-400" />
          Mosque Photo / Background Watermark
        </h3>
        <div className="flex flex-wrap items-center gap-4">
          {mosque?.watermark_url && (
            <img src={mosque.watermark_url} alt="Mosque watermark" className="w-24 h-24 rounded-lg object-cover border border-zinc-700" />
          )}
          <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500">
            <Upload className="w-4 h-4" />
            {uploadingWatermark ? 'Uploading...' : 'Upload Mosque Photo'}
            <input type="file" accept="image/*" onChange={handleWatermarkUpload} className="hidden" />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-emerald-400" />
          Staff Directory (Imam, Muazzin, Khadim &amp; Others)
        </h3>
        <form onSubmit={handleAddStaff} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          <input value={staffName} onChange={(e) => setStaffName(e.target.value)} placeholder="Full Name" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" required />
          <input value={staffInitials} onChange={(e) => setStaffInitials(e.target.value)} placeholder="Initials / Short Title (e.g. M.A.)" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <select value={staffRole} onChange={(e) => setStaffRole(e.target.value)} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="Imam">Imam</option>
            <option value="Muazzin">Muazzin</option>
            <option value="Khadim">Khadim</option>
            <option value="Staff">Staff</option>
          </select>
          <input value={staffDegrees} onChange={(e) => setStaffDegrees(e.target.value)} placeholder="Degrees / Qualifications (e.g. Hafiz, Maulana, Kamil)" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input type="file" accept="image/*" onChange={(e) => setStaffPhotoFile(e.target.files?.[0] || null)} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-300" />
          <button type="submit" disabled={addingStaff} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500">
            <Plus className="w-4 h-4" />
            {addingStaff ? 'Adding...' : 'Add Staff Member'}
          </button>
        </form>
        <div className="space-y-3">
          {staff.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-950 p-3">
              <div className="flex items-center gap-3">
                {s.photo_url ? (
                  <img src={s.photo_url} alt={s.name} className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-emerald-400">
                    {s.initials || s.name?.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-white">
                    {s.name} {s.initials ? <span className="text-zinc-400">({s.initials})</span> : null}
                  </p>
                  <p className="text-xs text-emerald-400">{s.role}</p>
                  {s.degrees && <p className="text-xs text-zinc-400">{s.degrees}</p>}
                </div>
              </div>
              <button onClick={() => handleDeleteStaff(s.id)} className="text-red-400 hover:text-red-300 p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
          <Wrench className="w-5 h-5 text-emerald-400" />
          Ongoing Works, Repair &amp; Construction
        </h3>
        <form onSubmit={handleAddWork} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          <input value={workTitle} onChange={(e) => setWorkTitle(e.target.value)} placeholder="Work Title (e.g. Ablution Area Repair)" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" required />
          <select value={workType} onChange={(e) => setWorkType(e.target.value)} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="Repair">Repair</option>
            <option value="Build">Build / Construction</option>
            <option value="Maintenance">Maintenance</option>
          </select>
          <input type="number" value={workBudget} onChange={(e) => setWorkBudget(e.target.value)} placeholder="Estimated Budget (BDT)" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <select value={workStatus} onChange={(e) => setWorkStatus(e.target.value)} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="Planned">Planned</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <textarea value={workDesc} onChange={(e) => setWorkDesc(e.target.value)} placeholder="Describe the nature of the work..." rows={2} className="md:col-span-2 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <button type="submit" disabled={addingWork} className="md:col-span-2 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500">
            <Plus className="w-4 h-4" />
            {addingWork ? 'Adding...' : 'Add Work Item'}
          </button>
        </form>
        <div className="space-y-3">
          {works.map((w) => (
            <div key={w.id} className="flex items-start justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-950 p-3">
              <div>
                <p className="text-sm font-medium text-white">{w.title}</p>
                <p className="text-xs text-emerald-400">
                  {w.work_type} • {w.status} {w.budget_bdt ? `• Budget: ৳${Number(w.budget_bdt).toLocaleString()}` : ''}
                </p>
                {w.description && <p className="text-xs text-zinc-400 mt-1">{w.description}</p>}
              </div>
              <button onClick={() => handleDeleteWork(w.id)} className="text-red-400 hover:text-red-300 p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
          <Wallet className="w-5 h-5 text-emerald-400" />
          Direct Donation Channels (bKash, Nagad, Rocket, Upay &amp; Bank)
        </h3>
        <form onSubmit={handleSaveDonations} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input value={bkashNumber} onChange={(e) => setBkashNumber(e.target.value)} placeholder="বিকাশ নম্বর" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <select value={bkashType} onChange={(e) => setBkashType(e.target.value)} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="Personal">বিকাশ পার্সোনাল</option>
            <option value="Merchant">বিকাশ মার্চেন্ট</option>
            <option value="Agent">বিকাশ এজেন্ট</option>
          </select>
          <input value={nagadNumber} onChange={(e) => setNagadNumber(e.target.value)} placeholder="নগদ নম্বর" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <select value={nagadType} onChange={(e) => setNagadType(e.target.value)} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="Personal">নগদ পার্সোনাল</option>
            <option value="Merchant">নগদ মার্চেন্ট</option>
            <option value="Agent">নগদ এজেন্ট</option>
          </select>
          <input value={rocketNumber} onChange={(e) => setRocketNumber(e.target.value)} placeholder="রকেট নম্বর" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={upayNumber} onChange={(e) => setUpayNumber(e.target.value)} placeholder="উপায় নম্বর" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="ব্যাংকের নাম" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankAccountName} onChange={(e) => setBankAccountName(e.target.value)} placeholder="ব্যাংক অ্যাকাউন্টের নাম" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankAccountNumber} onChange={(e) => setBankAccountNumber(e.target.value)} placeholder="ব্যাংক অ্যাকাউন্ট নম্বর" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankBranch} onChange={(e) => setBankBranch(e.target.value)} placeholder="ব্যাংকের শাখা" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankRoutingNumber} onChange={(e) => setBankRoutingNumber(e.target.value)} placeholder="রাউটিং নম্বর" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={donationNote} onChange={(e) => setDonationNote(e.target.value)} placeholder="রেফারেন্স নোট (e.g. Mention Wudu area)" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <button type="submit" disabled={savingDonations} className="md:col-span-2 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500">
            {donationSaved ? <Check className="w-4 h-4" /> : null}
            {savingDonations ? 'সংরক্ষণ হচ্ছে...' : donationSaved ? 'Saved!' : 'অনুদানের তথ্য সংরক্ষণ করুন'}
          </button>
        </form>
      </section>
    </div>
  );
}
