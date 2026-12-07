import AuthForm from '@/components/auth-form';
import AuthShell from '@/components/auth-shell';
export const metadata = { title: 'Reset password' };
export default function Forgot() { return <AuthShell title="Reset your password"><AuthForm mode="forgot" /></AuthShell>; }
