'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import type { FormState } from '@/lib/types';

export async function saveReview(_: FormState, fd: FormData): Promise<FormState> {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: 'Sign in to leave a review.' };
  const p = z.object({
    product_id: z.string().uuid(), slug: z.string(), rating: z.coerce.number().int().min(1, 'Choose a star rating').max(5),
    comment: z.string().trim().max(1000).optional(),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const { error } = await sb.from('reviews').upsert(
    { product_id: p.data.product_id, user_id: user.id, rating: p.data.rating, comment: p.data.comment || null },
    { onConflict: 'product_id,user_id' });
  if (error) return { error: error.message };
  revalidatePath(`/products/${p.data.slug}`);
  return { success: 'Thanks, your review is posted.' };
}
