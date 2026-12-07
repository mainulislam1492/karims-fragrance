import { signInWithGoogle } from '@/actions/auth';
export default function GoogleButton() {
  return (
    <form action={signInWithGoogle}>
      <button className="btn-outline w-full">Continue with Google</button>
      <p className="mt-2 text-center text-xs text-muted">For customers only. The store owner signs in with email and password.</p>
    </form>
  );
}
