'use client';

type JamatData = {
  fajr_time?: string | null;
  dhuhr_time?: string | null;
  asr_time?: string | null;
  maghrib_time?: string | null;
  isha_time?: string | null;
  jummah_time?: string | null;
};

export default function WhatsAppShareButton({
  mosqueId,
  mosqueName,
  address,
  jamat,
  announcementTitle,
  announcementActive,
}: {
  mosqueId: string;
  mosqueName: string;
  address?: string | null;
  jamat?: JamatData | null;
  announcementTitle?: string | null;
  announcementActive?: boolean | null;
}) {
  const url = `https://jamatfinder-bd.vercel.app/mosque/${mosqueId}`;

  function handleShare() {
    const lines: string[] = [`🕌 *${mosqueName}*`];
    if (address) lines.push(`📍 ${address}`);

    if (jamat) {
      const timings = [
        jamat.fajr_time ? `Fajr: ${jamat.fajr_time}` : null,
        jamat.dhuhr_time ? `Dhuhr: ${jamat.dhuhr_time}` : null,
        jamat.asr_time ? `Asr: ${jamat.asr_time}` : null,
        jamat.maghrib_time ? `Maghrib: ${jamat.maghrib_time}` : null,
        jamat.isha_time ? `Isha: ${jamat.isha_time}` : null,
        jamat.jummah_time ? `Jummah: ${jamat.jummah_time}` : null,
      ].filter(Boolean);

      if (timings.length > 0) {
        lines.push(`⏰ *Jamat Times:* ${timings.join(' | ')}`);
      }
    }

    if (announcementActive && announcementTitle) {
      lines.push(`📢 *Notice:* ${announcementTitle}`);
    }

    lines.push(`🔗 ${url}`);

    const shareUrl = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] px-4 py-2 text-sm font-semibold text-white transition cursor-pointer"
    >
      Share on WhatsApp
    </button>
  );
}
