'use client';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/types';
export function Submit({ children, className = 'btn-gold w-full' }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={className}>{pending ? 'Please wait…' : children}</button>;
}
export function Notice({ state }: { state: FormState }) {
  if (!state) return null;
  return state.error ? <p role="alert" className="msg-error">{state.error}</p> : state.success ? <p role="status" className="msg-ok">{state.success}</p> : null;
}
