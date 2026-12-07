import { requireUser } from '@/lib/auth';
import { PasswordForm, ProfileForm } from '@/components/profile-forms';
export const metadata = { title: 'Profile' };
export default async function Profile() {
  const { user, profile } = await requireUser();
  return (
    <div className="wrap max-w-2xl space-y-6 py-10">
      <h1 className="h1">Profile</h1>
      <ProfileForm name={profile.full_name} phone={profile.phone ?? ''} avatar={profile.avatar_url} email={user.email ?? ''} />
      {user.app_metadata?.provider === 'email' ? <PasswordForm /> : <p className="text-sm text-muted">You signed in with Google, so your password is managed by Google.</p>}
    </div>
  );
}
