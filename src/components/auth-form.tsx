'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import { forgotPassword, login, register, resetPassword } from '@/actions/auth';
import { Notice, Submit } from './form-bits';

type Mode = 'login' | 'register' | 'forgot' | 'reset';
const actions = { login, register, forgot: forgotPassword, reset: resetPassword };
const cta = { login: 'Sign in', register: 'Create account', forgot: 'Send reset link', reset: 'Save new password' };

export default function AuthForm({ mode, next, linkError }: { mode: Mode; next?: string; linkError?: boolean }) {
  const [state, action] = useActionState(actions[mode], undefined);
  return (
    <form action={action} className="space-y-4">
      {linkError && <p className="msg-error">That link has expired or was already used. Request a new one.</p>}
      {next && <input type="hidden" name="next" value={next} />}
      {mode === 'register' && (<>
        <div><label className="label" htmlFor="full_name">Full name</label><input id="full_name" name="full_name" className="input" autoComplete="name" required /></div>
        <div><label className="label" htmlFor="phone">Mobile number</label><input id="phone" name="phone" className="input" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" /></div>
      </>)}
      {mode !== 'reset' && <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" autoComplete="email" required /></div>}
      {mode !== 'forgot' && (
        <div><label className="label" htmlFor="password">{mode === 'reset' ? 'New password' : 'Password'}</label>
          <input id="password" name="password" type="password" className="input" minLength={mode === 'login' ? 1 : 8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /></div>
      )}
      {mode === 'reset' && <div><label className="label" htmlFor="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" className="input" minLength={8} autoComplete="new-password" required /></div>}
      <Notice state={state} />
      <Submit>{cta[mode]}</Submit>
      {mode === 'login' && <p className="text-right text-sm"><Link href="/forgot-password" className="text-gold-ink hover:underline">Forgot your password?</Link></p>}
    </form>
  );
}
