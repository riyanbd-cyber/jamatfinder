import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { localizeMosqueName } from '@/lib/bnMosque';

const safe = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const SITE = 'https://www.jamatfinderbd.com';

const WORDS = {
  en: {
    subject: 'The work you donated for is finished, alhamdulillah', hello: 'Assalamu alaikum,', body: 'The work you donated for is finished, alhamdulillah. May Allah accept it from you.',
    see: 'See it on the mosque page', why: 'You are getting this one email because you asked to hear when the work was finished. Your email address is now being removed from our records.',
  },
  bn: {
    subject: 'আলহামদুলিল্লাহ, আপনার দানের কাজটি শেষ হয়েছে', hello: 'আসসালামু আলাইকুম,', body: 'আলহামদুলিল্লাহ, যে কাজের জন্য আপনি দান করেছিলেন তা শেষ হয়েছে। আল্লাহ আপনার দান কবুল করুন।',
    see: 'মসজিদের পাতায় দেখুন', why: 'কাজ শেষ হলে জানতে চেয়েছিলেন, তাই এই একটি ইমেইল পাঠানো হলো। আপনার ইমেইল ঠিকানা এখন আমাদের তালিকা থেকে মুছে ফেলা হচ্ছে।',
  },
};

/** Tells donors who left an email that the work is finished. The mosque only learns how many were told. */
export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!token) return fail('Not signed in', 401);
  const workId = ((await request.json().catch(() => null)) as { workId?: unknown } | null)?.workId;
  if (typeof workId !== 'string') return fail('Invalid request', 400);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const asUser = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false }, global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: work } = await asUser.from('mosque_works').select('id, mosque_id, title, status, done_photo_url, done_note, mosques(name)').eq('id', workId).maybeSingle();
  if (!work) return fail('Not found', 404);
  const { data: allowed } = await asUser.rpc('can_manage_mosque', { target: work.mosque_id });
  if (!allowed) return fail('Not allowed', 403);
  if (work.status !== 'completed') return fail('The work is not finished', 409);

  const { SUPABASE_SECRET_KEY: secret, RESEND_API_KEY: mailKey, MAIL_FROM: from } = process.env;
  if (!secret || !mailKey || !from) return fail('Email is not set up', 503);
  const server = createClient(url, secret, { auth: { persistSession: false } });

  const mosque = (work.mosques as unknown as { name: string } | null)?.name ?? '';
  const photo = work.done_photo_url?.startsWith(`${url}/storage/`) ? work.done_photo_url : null;
  let sent = 0;
  // Taking a small group at a time, and marking it first, means nobody gets the same email twice.
  for (let round = 0; round < 20; round++) {
    const { data: waiting, error } = await server
      .from('donation_contacts').select('donation_id, email, lang, donations!inner(work_id, status)')
      .eq('donations.work_id', workId).eq('donations.status', 'confirmed').is('sending_at', null).limit(50);
    if (error) return fail('Could not read the list', 502);
    if (!waiting.length) break;
    const { data: mine } = await server.from('donation_contacts').update({ sending_at: new Date().toISOString() })
      .in('donation_id', waiting.map((c) => c.donation_id)).is('sending_at', null).select('donation_id, email, lang');
    if (!mine?.length) break;
    const ids = mine.map((c) => c.donation_id);
    // Someone who gave twice for the same work gets one email.
    const people = [...new Map(mine.map((c) => [c.email as string, c.lang as 'en' | 'bn'])).entries()];
    const answer = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: { Authorization: `Bearer ${mailKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(people.map(([email, lang]) => {
        const t = WORDS[lang];
        return {
          from, to: [email], subject: t.subject,
          html: `<div style="font-family:sans-serif;max-width:520px;margin:auto;color:#33211a;font-size:16px;line-height:1.6">
<p>${t.hello}</p><p>${t.body}</p><p><strong>${safe(work.title)}</strong><br>${safe(localizeMosqueName(mosque, undefined, lang))}</p>
${photo ? `<img src="${safe(photo)}" alt="" style="width:100%;border-radius:14px">` : ''}${work.done_note ? `<p>${safe(work.done_note)}</p>` : ''}
<p><a href="${SITE}/mosque/${work.mosque_id}#needs" style="color:#173f4a;font-weight:bold">${t.see}</a></p>
<p style="font-size:13px;color:#6b5145">${t.why}</p></div>`,
        };
      })),
    }).catch(() => null);
    if (!answer?.ok) {
      await server.from('donation_contacts').update({ sending_at: null }).in('donation_id', ids);
      return fail('Email could not be sent', 502);
    }
    await server.from('donation_contacts').delete().in('donation_id', ids);
    sent += people.length;
  }
  return NextResponse.json({ sent });
}
