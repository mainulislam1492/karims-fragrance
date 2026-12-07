'use client';
import { useActionState } from 'react';
import { changePassword, updateProfile } from '@/actions/profile';
import { Notice, Submit } from './form-bits';
import Image from 'next/image';

export function ProfileForm({ name, phone, avatar, email }: { name: string; phone: string; avatar: string | null; email: string }) {
  const [state, action] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="panel space-y-4 p-5">
      <h2 className="font-display text-xl font-semibold">Your details</h2>
      <div className="flex items-center gap-4">
        <div className="relative h-16 w-16 overflow-hidden rounded-full border border-line bg-bg">{avatar ? <Image src={avatar} alt="Your avatar" fill sizes="64px" className="object-cover" /> : <span className="grid h-full place-items-center font-display text-2xl text-gold-ink">{(name || email)[0]?.toUpperCase()}</span>}</div>
        <div><label htmlFor="avatar" className="label">Profile photo</label><input id="avatar" name="avatar" type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" /></div>
      </div>
      <div><label className="label" htmlFor="email">Email</label><input id="email" className="input opacity-70" value={email} disabled readOnly /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="full_name">Full name</label><input id="full_name" name="full_name" className="input" defaultValue={name} required /></div>
        <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" className="input" defaultValue={phone} inputMode="tel" placeholder="01XXXXXXXXX" /></div>
      </div>
      <Notice state={state} /><Submit className="btn-gold">Save changes</Submit>
    </form>
  );
}
export function PasswordForm() {
  const [state, action] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="panel space-y-4 p-5">
      <h2 className="font-display text-xl font-semibold">Change password</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="password">New password</label><input id="password" name="password" type="password" className="input" minLength={8} autoComplete="new-password" required /></div>
        <div><label className="label" htmlFor="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" className="input" minLength={8} autoComplete="new-password" required /></div>
      </div>
      <Notice state={state} /><Submit className="btn-gold">Update password</Submit>
    </form>
  );
}
