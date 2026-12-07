import { redirect } from 'next/navigation';
import AuthForm from '@/components/auth-form';
import AuthShell from '@/components/auth-shell';
import { getUserProfile } from '@/lib/auth';
export const metadata = { title: 'Choose a new password' };
export default async function Reset() {
  const { user } = await getUserProfile();
  if (!user) redirect('/forgot-password');
  return <AuthShell title="Choose a new password"><AuthForm mode="reset" /></AuthShell>;
}
