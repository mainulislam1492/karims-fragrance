import Link from 'next/link';
import { Heart, Menu, ShoppingBag, User } from 'lucide-react';
import { getUserProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { logout } from '@/actions/auth';
import ThemeToggle from './theme-toggle';
import Image from 'next/image';

export default async function Header() {
  const { user, profile } = await getUserProfile();
  let cartCount = 0;
  if (user) {
    const sb = await createClient();
    const { data } = await sb.from('cart_items').select('quantity').eq('user_id', user.id);
    cartCount = (data ?? []).reduce((n, r) => n + r.quantity, 0);
  }
  const links = [{ href: '/products', label: 'Shop' }, { href: '/about', label: 'About' }];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur print:hidden">
      <div className="wrap flex h-16 items-center gap-4">
        {/* <Link href="/" className="font-display text-2xl font-semibold tracking-wide">Karim&rsquo;s Fragrance</Link> */}
<Link href="/" className="flex min-w-0 shrink items-center gap-2" aria-label="Karim's Fragrance, home">
  <Image src="/logo-dark.png" alt="" width={120} height={120} priority className="h-9 w-auto dark:hidden" />
  <Image src="/logo.png" alt="" width={120} height={120} priority className="hidden h-9 w-auto dark:block" />
<span className="font-display text-lg font-semibold leading-[0.95] sm:text-2xl sm:leading-none sm:tracking-wide">
    <span className="block sm:inline">Karim&rsquo;s</span>{' '}
    <span className="block sm:inline">Fragrance</span>
  </span></Link>
        <nav className="ml-6 hidden gap-1 md:flex" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href} className="btn-ghost">{l.label}</Link>)}
          {profile?.role === 'admin' && <Link href="/admin" className="btn-ghost">Dashboard</Link>}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          {profile?.role !== 'admin' && (<>
            <Link href="/favorites" className="btn-ghost !px-2.5" aria-label="Favorites"><Heart size={18} /></Link>
            <Link href="/cart" className="btn-ghost relative !px-2.5" aria-label={`Cart, ${cartCount} items`}>
              <ShoppingBag size={18} />
              {cartCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-on-gold">{cartCount}</span>}
            </Link>
          </>)}
          {user ? (
            <details className="relative">
              <summary className="btn-ghost cursor-pointer list-none !px-2.5" aria-label="Account"><User size={18} /></summary>
              <div className="panel absolute right-0 mt-2 w-48 p-1 shadow-lg">
                <p className="truncate px-3 py-2 text-xs text-muted">{profile?.full_name || user.email}</p>
                {profile?.role === 'admin' ? <Link href="/admin" className="btn-ghost w-full !justify-start">Dashboard</Link> : (<>
                  <Link href="/orders" className="btn-ghost w-full !justify-start">My orders</Link>
                  <Link href="/profile" className="btn-ghost w-full !justify-start">Profile</Link>
                </>)}
                <form action={logout}><button className="btn-ghost w-full !justify-start">Sign out</button></form>
              </div>
            </details>
          ) : <Link href="/login" className="btn-outline !py-1.5">Sign in</Link>}
          <details className="relative md:hidden">
            <summary className="btn-ghost cursor-pointer list-none !px-2.5" aria-label="Menu"><Menu size={18} /></summary>
            <div className="panel absolute right-0 mt-2 w-40 p-1 shadow-lg">
              {links.map((l) => <Link key={l.href} href={l.href} className="btn-ghost w-full !justify-start">{l.label}</Link>)}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
