import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types';

export const getUserProfile = cache(async () => {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { user: null, profile: null as Profile | null };
  const { data } = await sb.from('profiles').select('*').eq('id', user.id).single();
  return { user, profile: data as Profile | null };
});

export async function requireUser() {
  const { user, profile } = await getUserProfile();
  if (!user) redirect('/login');
  return { sb: await createClient(), user, profile: profile! };
}

// Admin: role check + email/password login only (Google OAuth can never open the dashboard).
export async function requireAdmin() {
  const { user, profile } = await getUserProfile();
  if (!user) redirect('/login?next=/admin');
  if (profile?.role !== 'admin' || user.app_metadata?.provider !== 'email') redirect('/');
  return { sb: await createClient(), user, profile };
}
