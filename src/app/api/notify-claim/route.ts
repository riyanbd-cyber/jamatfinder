import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { mosqueName, committeeName, phone, email } = await request.json();

    const apiKey = process.env.RESEND_API_KEY;
    const alertEmail = process.env.ALERT_EMAIL;

    if (!apiKey || !alertEmail) {
      return NextResponse.json({ error: 'Missing email env vars' }, { status: 500 });
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'JamatFinder <onboarding@resend.dev>',
        to: [alertEmail],
        subject: `New Mosque Claim: ${mosqueName}`,
        html: `
          <h2>New JamatFinder Committee Claim Request</h2>
          <p><strong>Mosque:</strong> ${mosqueName}</p>
          <p><strong>Name &amp; Role:</strong> ${committeeName}</p>
          <p><strong>Phone / WhatsApp:</strong> ${phone}</p>
          <p><strong>Account Email:</strong> ${email}</p>
          <hr />
          <p>Go to <strong>Supabase → Table Editor → mosque_claims</strong> to review and approve.</p>
        `,
      }),
    });

    if (!res.ok) {
      const details = await res.text();
      return NextResponse.json({ error: 'Email API failed', details }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
