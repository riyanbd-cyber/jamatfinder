import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const clean = (value: unknown) =>
  String(value ?? '')
    .slice(0, 200)
    .replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function POST(request: Request) {
  // Only someone who is signed in may trigger an email to the owner.
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!token) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
  const { data } = await supabase.auth.getUser(token);
  if (!data.user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const apiKey = process.env.RESEND_API_KEY;
  const alertEmail = process.env.ALERT_EMAIL;
  if (!apiKey || !alertEmail) return NextResponse.json({ error: 'Email is not set up' }, { status: 500 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'JamatFinder <onboarding@resend.dev>',
      to: [alertEmail],
      subject: `New mosque claim: ${String(body.mosqueName ?? '').replace(/\s+/g, ' ').slice(0, 100)}`,
      html: `
        <h2>New JamatFinder committee request</h2>
        <p><strong>Mosque:</strong> ${clean(body.mosqueName)}</p>
        <p><strong>Name and role:</strong> ${clean(body.committeeName)}</p>
        <p><strong>Phone / WhatsApp:</strong> ${clean(body.phone)}</p>
        <p><strong>Account:</strong> ${clean(data.user.email ?? data.user.phone)}</p>
        <p>Sign in to the committee page to approve or reject it.</p>
      `,
    }),
  });
  if (!res.ok) return NextResponse.json({ error: 'Email could not be sent' }, { status: 502 });
  return NextResponse.json({ ok: true });
}
