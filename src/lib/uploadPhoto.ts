import { supabase } from './supabase';

/** Shrinks a phone photo so mosque pages open quickly, then stores it in the mosque's own folder. */
export async function uploadPhoto(mosqueId: string, kind: string, file: File): Promise<string> {
  const image = await createImageBitmap(file).catch(() => {
    throw new Error('image');
  });
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.82));
  if (!blob) throw new Error('image');
  const path = `${mosqueId}/${kind}-${crypto.randomUUID()}.jpg`;
  const bucket = supabase.storage.from('mosque-media');
  const { error } = await bucket.upload(path, blob, { contentType: 'image/jpeg' });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}

export async function removePhoto(url: string | null | undefined) {
  const path = url?.split('/mosque-media/')[1];
  if (path) await supabase.storage.from('mosque-media').remove([decodeURIComponent(path)]);
}
