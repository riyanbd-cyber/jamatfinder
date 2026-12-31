import { redirect } from 'next/navigation';

// Everything is on one committee page now. This keeps old links working.
export default function OldProfilePage() {
  redirect('/admin');
}
