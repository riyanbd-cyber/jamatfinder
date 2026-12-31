import type { Lang } from './useLang';

const TEXT: Record<string, [string, string]> = {
  invalid_credentials: ['The email or password is not correct.', 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।'],
  email_not_confirmed: ['Open the link we sent to your email first, then log in.', 'আগে আপনার ইমেইলে পাঠানো লিংকটি খুলুন, তারপর লগইন করুন।'],
  user_already_exists: ['This email already has an account. Please log in.', 'এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে। লগইন করুন।'],
  weak_password: ['Please choose a stronger password.', 'আরও শক্তিশালী পাসওয়ার্ড দিন।'],
  same_password: ['Choose a password you have not used before.', 'আগে ব্যবহার করেননি এমন পাসওয়ার্ড দিন।'],
  email_address_invalid: ['This email address is not valid.', 'এই ইমেইল ঠিকানা সঠিক নয়।'],
  over_email_send_rate_limit: ['Too many emails were sent. Please try again in an hour.', 'অনেকগুলো ইমেইল পাঠানো হয়েছে। এক ঘণ্টা পর আবার চেষ্টা করুন।'],
  over_request_rate_limit: ['Too many tries. Please wait a few minutes.', 'অনেকবার চেষ্টা করা হয়েছে। কয়েক মিনিট পর আবার চেষ্টা করুন।'],
  image: ['This photo could not be opened. Please choose a JPG or PNG photo.', 'ছবিটি খোলা যায়নি। একটি JPG বা PNG ছবি বেছে নিন।'],
};

/** A message people can act on, in their own language. */
export function errorText(error: unknown, lang: Lang): string {
  const e = error as { code?: string; message?: string } | null;
  const found = TEXT[e?.code ?? ''] ?? TEXT[e?.message ?? ''];
  if (found) return found[lang === 'bn' ? 1 : 0];
  return lang === 'bn'
    ? 'কাজটি সম্পন্ন হয়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।'
    : 'That did not work. Check your internet and try again.';
}
