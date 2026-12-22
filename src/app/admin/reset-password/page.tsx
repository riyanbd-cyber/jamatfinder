"use client";
import PasswordInput from "@/components/PasswordInput";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const COPY = {
  en: {
    title: "Set a New Password",
    subtitle: "Enter a strong new password for your admin account.",
    newPassword: "New Password",
    confirmPassword: "Confirm Password",
    submit: "Update Password",
    submitting: "Updating...",
    mismatch: "Passwords do not match.",
    tooShort: "Password must be at least 6 characters.",
    success: "Password updated successfully! Redirecting to login...",
    back: "Back to Login",
  },
  bn: {
    title: "নতুন পাসওয়ার্ড সেট করুন",
    subtitle: "আপনার অ্যাডমিন অ্যাকাউন্টের জন্য একটি নতুন পাসওয়ার্ড দিন।",
    newPassword: "নতুন পাসওয়ার্ড",
    confirmPassword: "পাসওয়ার্ড নিশ্চিত করুন",
    submit: "পাসওয়ার্ড আপডেট করুন",
    submitting: "আপডেট হচ্ছে...",
    mismatch: "পাসওয়ার্ড দুটি মিলছে না।",
    tooShort: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।",
    success: "পাসওয়ার্ড সফলভাবে আপডেট হয়েছে! লগইন পেজে নিয়ে যাওয়া হচ্ছে...",
    back: "লগইন পেজে ফিরে যান",
  },
};

export default function ResetPasswordPage() {
  const router = useRouter();
  const [lang, setLang] = useState<"en" | "bn">("bn");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const syncLang = () => {
      try {
        setLang(window.localStorage.getItem("jf_lang") === "en" ? "en" : "bn");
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

  const t = COPY[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 6) {
      setError(t.tooShort);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.mismatch);
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage(t.success);
    setTimeout(() => {
      router.push("/admin");
    }, 1800);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f5efe6] px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-md border border-[#e6ddd2]">
        <h1 className="text-xl font-bold text-[#1b4332]">{t.title}</h1>
        <p className="mt-1 text-sm text-gray-600">{t.subtitle}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.newPassword}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.confirmPassword}
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {message && <p className="text-sm text-emerald-700">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#1b4332] text-white py-2.5 text-sm font-semibold hover:bg-emerald-900 transition disabled:opacity-60"
          >
            {loading ? t.submitting : t.submit}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link href="/admin" className="text-sm text-emerald-700 hover:underline">
            {t.back}
          </Link>
        </div>
      </div>
    </main>
  );
}
