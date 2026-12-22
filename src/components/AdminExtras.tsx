'use client';

import React from 'react';
import { useState, useEffect } from 'react';
import { Upload, Plus, Trash2, Check, Wrench, Users, Wallet, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface AdminExtrasProps {
  mosque: any;
  onMosqueUpdated: (updated: any) => void;
}


function useAdminExtrasLang(): 'en' | 'bn' {
  const [v, setV] = React.useState<'en' | 'bn'>(() => {
    if (typeof window === 'undefined') return 'en';
    return localStorage.getItem('jf_lang') === 'bn' ? 'bn' : 'en';
  });
  React.useEffect(() => {
    const sync = () => {
      setV(localStorage.getItem('jf_lang') === 'bn' ? 'bn' : 'en');
    };
    window.addEventListener('storage', sync);
    window.addEventListener('jamatfinder-lang-change', sync as EventListener);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('jamatfinder-lang-change', sync as EventListener);
    };
  }, []);
  return v;
}

export default function AdminExtras({ mosque, onMosqueUpdated }: AdminExtrasProps) {
  const isBnLang = useAdminExtrasLang() === 'bn';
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
  const [workType, setWorkType] = useState<'repair' | 'build'>('repair');
  const [workDesc, setWorkDesc] = useState('');
  const [workBudget, setWorkBudget] = useState('');
  const [workStatus, setWorkStatus] = useState<'in_progress' | 'completed'>('in_progress');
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
        {isBnLang ? 'মসজিদের ছবি / ব্যাকগ্রাউন্ড ওয়াটারমার্ক' : 'Masjid Photo / Background Watermark'}
        </h3>
        <div className="flex flex-wrap items-center gap-4">
          {mosque?.watermark_url && (
            <img src={mosque.watermark_url} alt="Mosque watermark" className="w-24 h-24 rounded-lg object-cover border border-zinc-700" />
          )}
          <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500">
            <Upload className="w-4 h-4" />
        {uploadingWatermark ? (isBnLang ? 'আপলোড হচ্ছে...' : 'Uploading...') : (isBnLang ? 'মসজিদের ছবি আপলোড করুন' : 'Upload Masjid Photo')}
            <input type="file" accept="image/*" onChange={handleWatermarkUpload} className="hidden" />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-emerald-400" />
        {isBnLang ? 'কর্মকর্তা ও খাদেম তালিকা (ইমাম, মুয়াজ্জিন, খাদেম ও অন্যান্য)' : 'Staff & Khadem Directory (Imam, Muazzin, Khadem & Others)'}
        </h3>
        <form onSubmit={handleAddStaff} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          <input value={staffName} onChange={(e) => setStaffName(e.target.value)} placeholder="Full Name" className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" required />
          <input value={staffInitials} onChange={(e) => setStaffInitials(e.target.value)} placeholder={isBnLang ? 'সংক্ষিপ্ত উপাধি (যেমন: এম.এ.)' : 'Short Title (e.g., M.A.)'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <select value={staffRole} onChange={(e) => setStaffRole(e.target.value)} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="Imam">Imam</option>
            <option value="Muazzin">Muazzin</option>
          <option value="Khadem">{isBnLang ? 'খাদেম' : 'Khadem'}</option>
            <option value="Staff">Staff</option>
          </select>
          <input value={staffDegrees} onChange={(e) => setStaffDegrees(e.target.value)} placeholder={isBnLang ? 'ডিগ্রি / যোগ্যতা (যেমন: হাফেজ, Maulana, Kamil)' : 'Degree / Qualification (e.g., Hafez, Maulana, Kamil)'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <div className="flex items-center gap-3 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-300">
            <label className="cursor-pointer shrink-0 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700">
              {isBnLang ? 'ফাইল নির্বাচন করুন' : 'Choose file'}
              <input type="file" accept="image/*" onChange={(e) => setStaffPhotoFile(e.target.files?.[0] || null)} className="sr-only" />
            </label>
            <span className="truncate text-zinc-400">{staffPhotoFile ? staffPhotoFile.name : (isBnLang ? 'কোনো ফাইল নির্বাচন করা হয়নি' : 'No file chosen')}</span>
          </div>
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
        {isBnLang ? 'চলমান কাজ ও মেরামত (মেরামত, নির্মাণ ও স্থাপনা)' : 'Ongoing Works & Repairs (Repair, Build & Construction)'}
        </h3>
        <form onSubmit={handleAddWork} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          <input value={workTitle} onChange={(e) => setWorkTitle(e.target.value)} placeholder={isBnLang ? 'কাজের শিরোনাম (যেমন: অযুখানা মেরামত)' : 'Work Title (e.g., Wudu Area Repair)'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" required />
          <select value={workType} onChange={(e) => setWorkType(e.target.value as 'repair' | 'build')} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="repair">{isBnLang ? 'মেরামত' : 'Repair'}</option>
            <option value="build">{isBnLang ? 'নির্মাণ / সংস্কার' : 'Construction / Renovation'}</option>
            <option value="construction">{isBnLang ? 'নির্মাণ কাজ' : 'Construction Work'}</option>
          </select>
          <input type="number" value={workBudget} onChange={(e) => setWorkBudget(e.target.value)} placeholder={isBnLang ? 'আনুমানিক বাজেট (টাকা)' : 'Estimated Budget (BDT)'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <select value={workStatus} onChange={(e) => setWorkStatus(e.target.value as 'in_progress' | 'completed')} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="completed">{isBnLang ? 'সম্পন্ন' : 'Completed'}</option>
            <option value="চলমান">{isBnLang ? 'চলমান' : 'In Progress'}</option>
            <option value="in_progress">{isBnLang ? 'চলমান' : 'In Progress'}</option>
          </select>
          <textarea value={workDesc} onChange={(e) => setWorkDesc(e.target.value)} placeholder={isBnLang ? 'কাজের বিবরণ লিখুন...' : 'Write work details...'} rows={2} className="md:col-span-2 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <button type="submit" disabled={addingWork} className="md:col-span-2 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500">
            <Plus className="w-4 h-4" />
            {addingWork ? 'যুক্ত হচ্ছে...' : (isBnLang ? 'কাজের তালিকা যুক্ত করুন' : 'Add Work Item')}
          </button>
        </form>
        <div className="space-y-3">
          {works.map((w) => (
            <div key={w.id} className="flex items-start justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-950 p-3">
              <div>
                <p className="text-sm font-medium text-white">{w.title}</p>
                <p className="text-xs text-emerald-400">
            {w.work_type} • {w.status === 'completed' ? (isBnLang ? 'সম্পন্ন' : 'Completed') : (isBnLang ? 'চলমান' : 'In Progress')} • {isBnLang ? 'বাজেট' : 'Budget'}: ৳{Number(w.budget_bdt).toLocaleString()}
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
        {isBnLang ? 'দান সংগ্রহের মাধ্যম (বিকাশ, নগদ, রকেট, উপায় ও ব্যাংক)' : 'Donation Channels (bKash, Nagad, Rocket, Upay & Bank)'}
        </h3>
        <form onSubmit={handleSaveDonations} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input value={bkashNumber} onChange={(e) => setBkashNumber(e.target.value)} placeholder={isBnLang ? 'বিকাশ নম্বর' : 'bKash Number'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <select value={bkashType} onChange={(e) => setBkashType(e.target.value)} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="Personal">{isBnLang ? 'বিকাশ পার্সোনাল' : 'bKash Personal'}</option>
            <option value="Merchant">{isBnLang ? 'বিকাশ মার্চেন্ট' : 'bKash Merchant'}</option>
            <option value="Agent">{isBnLang ? 'বিকাশ এজেন্ট' : 'bKash Agent'}</option>
          </select>
          <input value={nagadNumber} onChange={(e) => setNagadNumber(e.target.value)} placeholder={isBnLang ? 'নগদ নম্বর' : 'Nagad Number'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <select value={nagadType} onChange={(e) => setNagadType(e.target.value)} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white">
            <option value="Personal">{isBnLang ? 'নগদ পার্সোনাল' : 'Nagad Personal'}</option>
            <option value="Merchant">{isBnLang ? 'নগদ মার্চেন্ট' : 'Nagad Merchant'}</option>
            <option value="Agent">{isBnLang ? 'নগদ এজেন্ট' : 'Nagad Agent'}</option>
          </select>
          <input value={rocketNumber} onChange={(e) => setRocketNumber(e.target.value)} placeholder={isBnLang ? 'রকেট নম্বর' : 'Rocket Number'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={upayNumber} onChange={(e) => setUpayNumber(e.target.value)} placeholder={isBnLang ? 'উপায় নম্বর' : 'Upay Number'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder={isBnLang ? 'ব্যাংকের নাম' : 'Bank Name'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankAccountName} onChange={(e) => setBankAccountName(e.target.value)} placeholder={isBnLang ? 'ব্যাংক অ্যাকাউন্টের নাম' : 'Bank Account Name'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankAccountNumber} onChange={(e) => setBankAccountNumber(e.target.value)} placeholder={isBnLang ? 'ব্যাংক অ্যাকাউন্ট নম্বর' : 'Bank Account Number'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankBranch} onChange={(e) => setBankBranch(e.target.value)} placeholder={isBnLang ? 'ব্যাংকের শাখা' : 'Bank Branch'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={bankRoutingNumber} onChange={(e) => setBankRoutingNumber(e.target.value)} placeholder={isBnLang ? 'রাউটিং নম্বর' : 'Routing Number'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <input value={donationNote} onChange={(e) => setDonationNote(e.target.value)} placeholder={isBnLang ? 'নোট (যেমন: অযুখানা ও ফ্যান এরিয়া)' : 'Note (e.g., Wudu area and fan zone)'} className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-white" />
          <button type="submit" disabled={savingDonations} className="md:col-span-2 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500">
            {donationSaved ? <Check className="w-4 h-4" /> : null}
            {savingDonations ? 'সংরক্ষণ হচ্ছে...' : donationSaved ? 'Saved!' : (isBnLang ? 'অনুদানের তথ্য সংরক্ষণ করুন' : 'Save Donation Details')}
          </button>
        </form>
      </section>
    </div>
  );
}
