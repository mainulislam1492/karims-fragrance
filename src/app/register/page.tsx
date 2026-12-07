import Link from 'next/link';
import AuthForm from '@/components/auth-form';
import AuthShell from '@/components/auth-shell';
import GoogleButton from '@/components/google-button';
export const metadata = { title: 'Create account' };
export default function Register() {
  return (
    <AuthShell title="Create your account">
      <AuthForm mode="register" />
      <div className="flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
      <GoogleButton />
      <p className="text-center text-sm text-muted">Already have an account? <Link href="/login" className="text-gold-ink hover:underline">Sign in</Link></p>
    </AuthShell>
  );
}
