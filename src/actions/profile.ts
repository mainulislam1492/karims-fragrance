'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/lib/auth';
import { serviceClient } from '@/lib/supabase/admin';
import { checkImage, EXT } from '@/lib/upload';
import type { FormState } from '@/lib/types';

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const { sb, user, profile } = await requireUser();
  const p = z.object({
    full_name: z.string().trim().min(2, 'Enter your name').max(80),
    phone: z.string().trim().regex(/^(?:\+?88)?01[3-9]\d{8}$/, 'Enter a valid Bangladeshi mobile number').or(z.literal('')),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  let avatar_url = profile.avatar_url;
  const file = fd.get('avatar');
  if (file instanceof File && file.size > 0) {
    const err = await checkImage(file, 2);
    if (err) return { error: err };
    const path = `${user.id}/${crypto.randomUUID()}.${EXT[file.type]}`;
    const svc = serviceClient();
    const { error } = await svc.storage.from('avatars').upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type });
    if (error) return { error: 'Could not upload the photo.' };
    avatar_url = svc.storage.from('avatars').getPublicUrl(path).data.publicUrl;
  }
  const { error } = await sb.from('profiles').update({ full_name: p.data.full_name, phone: p.data.phone || null, avatar_url }).eq('id', user.id);
  if (error) return { error: error.message };
  revalidatePath('/', 'layout');
  return { success: 'Profile saved.' };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const { sb } = await requireUser();
  const pw = z.string().min(8, 'Use at least 8 characters').max(72).safeParse(fd.get('password'));
  if (!pw.success) return { error: pw.error.issues[0].message };
  if (fd.get('password') !== fd.get('confirm')) return { error: 'Passwords do not match' };
  const { error } = await sb.auth.updateUser({ password: pw.data });
  return error ? { error: error.message } : { success: 'Password updated.' };
}
