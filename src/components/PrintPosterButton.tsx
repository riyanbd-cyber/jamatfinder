'use client';

export default function PrintPosterButton({ mosqueId, mosqueName }: { mosqueId: string; mosqueName: string }) {
  const url = `https://jamatfinder-bd.vercel.app/mosque/${mosqueId}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;

  function handlePrint() {
    const win = window.open('', '_blank', 'width=600,height=800');
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>${mosqueName} - QR Poster</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; text-align: center; padding: 48px 24px; color: #0f172a; }
            .card { max-width: 420px; margin: 0 auto; border: 3px solid #047857; border-radius: 24px; padding: 36px 24px; }
            .badge { display: inline-block; background: #ecfdf5; color: #065f46; font-weight: 700; font-size: 13px; padding: 6px 14px; border-radius: 999px; margin-bottom: 16px; }
            h1 { font-size: 26px; margin: 0 0 8px; }
            p { color: #475569; font-size: 15px; margin: 0 0 24px; }
            img { width: 240px; height: 240px; border: 1px solid #e2e8f0; border-radius: 16px; padding: 12px; }
            .footer { margin-top: 24px; font-size: 12px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="badge">✓ Verified on JamatFinder</div>
            <h1>${mosqueName}</h1>
            <p>Scan for live Jamat timings, Jummah announcements &amp; donation campaigns.</p>
            <img src="${qrUrl}" alt="QR Code" onload="window.print()" />
            <div class="footer">${url}</div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
  }

  return (
    <button
      type="button"
      onClick={handlePrint}
      className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition cursor-pointer"
    >
      Print Notice-Board QR Poster
    </button>
  );
}
