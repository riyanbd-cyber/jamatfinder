import Link from 'next/link';
import CopyButton from '@/components/CopyButton';
import PrintPosterButton from '@/components/PrintPosterButton';
import WhatsAppShareButton from '@/components/WhatsAppShareButton';
import LanguageToggle from '@/components/LanguageToggle';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);


export const instant = false;

export default async function MosqueProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [mosqueRes, staffRes, worksRes] = await Promise.all([
    supabase.from('mosques').select('*').eq('id', id).single(),
    supabase.from('mosque_staff').select('*').eq('mosque_id', id).order('created_at'),
    supabase.from('mosque_works').select('*').eq('mosque_id', id).order('created_at', { ascending: false }),
  ]);

  const mosque = mosqueRes.data;
  const staff = staffRes.data || [];
  const works = worksRes.data || [];

  if (!mosque) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800">Mosque not found</h1>
        <div className="flex items-center justify-between gap-3 mb-2">
            <Link href="/" className="mt-4 text-emerald-700 underline">
          ← Back to JamatFinder
        </Link>
            <LanguageToggle />
          </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-16">
      {/* Header / Cover */}
      <div className="bg-emerald-800 text-white">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link href="/" className="text-emerald-200 text-sm hover:text-white">
            ← Back to all mosques
          </Link>
          <h1 className="text-3xl font-bold mt-3">{mosque.name}</h1>
          <p className="text-emerald-100 mt-1">{mosque.address}</p>
          {mosque.capacity && (
            <span className="inline-block mt-3 bg-emerald-700 text-xs font-medium px-3 py-1 rounded-full">
              Capacity: {mosque.capacity.toLocaleString()} worshippers
            </span>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-6 space-y-6">
        {/* Cover Image */}
        {mosque.cover_image_url && (
          <img
            src={mosque.cover_image_url}
            alt={mosque.name}
            className="w-full h-64 sm:h-80 object-cover rounded-2xl shadow-sm"
          />
        )}

        {/* About */}
        {mosque.description && (
          <section className="bg-white p-5 rounded-2xl shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">About</h2>
            <p className="text-gray-600 mt-2 leading-relaxed">{mosque.description}</p>
          </section>
        )}

        {/* Gallery & Designs */}
        {((mosque.gallery_urls && mosque.gallery_urls.length > 0) ||
          (mosque.design_urls && mosque.design_urls.length > 0)) && (
          <section className="bg-white p-5 rounded-2xl shadow-sm space-y-5">
            {mosque.gallery_urls?.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">Mosque Photos</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {mosque.gallery_urls.map((url: string, i: number) => (
                    <img
                      key={i}
                      src={url}
                      alt={`${mosque.name} photo ${i + 1}`}
                      className="w-full h-36 object-cover rounded-xl"
                    />
                  ))}
                </div>
              </div>
            )}
            {mosque.design_urls?.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">Architectural Designs</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {mosque.design_urls.map((url: string, i: number) => (
                    <img
                      key={i}
                      src={url}
                      alt={`${mosque.name} design ${i + 1}`}
                      className="w-full h-36 object-cover rounded-xl border border-gray-200"
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Staff Directory */}
        <section className="bg-white p-5 rounded-2xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4" data-en="Imam, Muazzin & Staff" data-bn="ইমাম, মুয়াজ্জিন ও স্টাফ">Imam, Muazzin & Staff</h2>
          {staff.length === 0 ? (
            <p className="text-sm text-gray-500" data-en="No staff profiles added yet." data-bn="এখনও কোনো স্টাফ প্রোফাইল যোগ করা হয়নি।">No staff profiles added yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {staff.map((person: any) => (
                <div
                  key={person.id}
                  className="flex items-start gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50"
                >
                  {person.photo_url ? (
                    <img
                      src={person.photo_url}
                      alt={person.name}
                      className="w-14 h-14 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg shrink-0">
                      {person.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-gray-900">{person.name}</h3>
                    <p className="text-xs font-medium text-emerald-700">{person.role}</p>
                    {person.bio && <p className="text-xs text-gray-600 mt-1">{person.bio}</p>}
                    {person.phone && (
                      <p className="text-xs text-gray-500 mt-1">📞 {person.phone}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Needed Works & Donations */}
        <section className="bg-white p-5 rounded-2xl shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Needed Works & Donations
          </h2>
          {works.length === 0 ? (
            <p className="text-sm text-gray-500" data-en="No active renovation or donation requests right now." data-bn="এই মুহূর্তে কোনো সংস্কার বা অনুদানের অনুরোধ নেই।">No active renovation or donation requests right now.</p>
          ) : (
            <div className="space-y-4">
              {works.map((work: any) => {
                const target = work.target_amount || 0;
                const raised = work.raised_amount || 0;
                const percent = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0;

                return (
                  <div
                    key={work.id}
                    className="p-4 rounded-xl border border-amber-200 bg-amber-50/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-gray-900">{work.title}</h3>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          work.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {work.status === 'completed' ? 'Completed' : 'Needs Support'}
                      </span>
                    </div>

                    {work.description && (
                      <p className="text-sm text-gray-700 mt-1">{work.description}</p>
                    )}

                    {target > 0 && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Raised: ৳{raised.toLocaleString()}</span>
                          <span>Goal: ৳{target.toLocaleString()} ({percent}%)</span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {(work.bkash_number || work.nagad_number || work.bank_details) && (
                      <div className="mt-3 pt-3 border-t border-amber-200 text-xs text-gray-700 space-y-1">
                        <p className="font-semibold text-gray-900" data-en="How to donate:" data-bn="অনুদান পাঠানোর মাধ্যম:">How to donate:</p>
                        {work.bkash_number && <p className="flex items-center flex-wrap gap-y-1"><span>bKash: <span className="font-mono font-medium">{work.bkash_number}</span></span><CopyButton value={work.bkash_number} /></p>}
                        {work.nagad_number && <p className="flex items-center flex-wrap gap-y-1"><span>Nagad: <span className="font-mono font-medium">{work.nagad_number}</span></span><CopyButton value={work.nagad_number} /></p>}
                        {work.bank_details && <p className="flex items-center flex-wrap gap-y-1"><span>Bank: {work.bank_details}</span><CopyButton value={work.bank_details} /></p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      
        {Array.isArray(mosque.gallery_urls) && mosque.gallery_urls.length > 0 && (
          <section className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4" data-en="Gallery & Architectural Designs" data-bn="গ্যালারি ও স্থাপত্য নকশা">Gallery & Architectural Designs</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {mosque.gallery_urls.map((url: string, idx: number) => (
                <a
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block overflow-hidden rounded-xl border border-gray-200 hover:opacity-95 transition"
                >
                  <img
                    src={url}
                    alt={`${mosque.name} gallery photo ${idx + 1}`}
                    className="h-48 w-full object-cover"
                  />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

