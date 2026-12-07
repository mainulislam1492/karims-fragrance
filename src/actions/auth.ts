'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { sendWelcomeEmail } from '@/lib/email';
import { SITE, safeNext } from '@/lib/utils';
import type { FormState } from '@/lib/types';

const email = z.string().trim().toLowerCase().email('Enter a valid email address');
const password = z.string().min(8, 'Use at least 8 characters').max(72);
const TOO_MANY = 'Too many attempts. Please wait a few minutes and try again.';

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  const parsed = z.object({ email, password: z.string().min(1) }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!rateLimit(`login:${ip}`, 10, 10 * 60_000) || !rateLimit(`login:${parsed.data.email}`, 6, 10 * 60_000)) return { error: TOO_MANY };
  const sb = await createClient();
  const { error } = await sb.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message.includes('Email not confirmed') ? 'Verify your email first. Check your inbox for the link.' : 'Incorrect email or password.' };
  redirect(safeNext(String(fd.get('next') ?? '/')));
}

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  const parsed = z.object({
    full_name: z.string().trim().min(2, 'Enter your name').max(80),
    phone: z.string().trim().regex(/^(?:\+?88)?01[3-9]\d{8}$/, 'Enter a valid Bangladeshi mobile number').optional().or(z.literal('')),
    email, password,
  }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!rateLimit(`register:${ip}`, 5, 30 * 60_000)) return { error: TOO_MANY };
  const sb = await createClient();
  const { data, error } = await sb.auth.signUp({
    email: parsed.data.email, password: parsed.data.password,
    options: { emailRedirectTo: `${SITE}/auth/callback?next=/`, data: { full_name: parsed.data.full_name, phone: parsed.data.phone || null } },
  });
  if (error) return { error: error.message };
  if (data.user) await sendWelcomeEmail(parsed.data.email, parsed.data.full_name);
  return { success: 'Account created. Open the verification link we emailed you, then sign in.' };
}

export async function forgotPassword(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  const e = email.safeParse(fd.get('email'));
  if (!e.success) return { error: e.error.issues[0].message };
  if (!rateLimit(`reset:${ip}`, 4, 30 * 60_000) || !rateLimit(`reset:${e.data}`, 3, 30 * 60_000)) return { error: TOO_MANY };
  const sb = await createClient();
  await sb.auth.resetPasswordForEmail(e.data, { redirectTo: `${SITE}/auth/callback?next=/reset-password` });
  return { success: 'If that email has an account, a reset link is on its way.' };
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const p = password.safeParse(fd.get('password'));
  if (!p.success) return { error: p.error.issues[0].message };
  if (fd.get('password') !== fd.get('confirm')) return { error: 'Passwords do not match' };
  const sb = await createClient();
  const { error } = await sb.auth.updateUser({ password: p.data });
  if (error) return { error: error.message };
  redirect('/');
}

export async function signInWithGoogle() {
  const sb = await createClient();
  const { data } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${SITE}/auth/callback?next=/` } });
  if (data.url) redirect(data.url);
}

export async function logout() {
  const sb = await createClient();
  await sb.auth.signOut();
  redirect('/');
}
