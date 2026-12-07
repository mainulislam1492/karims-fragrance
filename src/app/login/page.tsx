import Link from 'next/link';
import AuthForm from '@/components/auth-form';
import AuthShell from '@/components/auth-shell';
import GoogleButton from '@/components/google-button';
export const metadata = { title: 'Sign in' };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Sign in">
      <AuthForm mode="login" next={sp.next} linkError={sp.error === 'link'} />
      <div className="flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
      <GoogleButton />
      <p className="text-center text-sm text-muted">New here? <Link href="/register" className="text-gold-ink hover:underline">Create an account</Link></p>
    </AuthShell>
  );
}
