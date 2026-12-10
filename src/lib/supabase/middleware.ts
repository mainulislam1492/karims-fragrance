//import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from "@supabase/ssr";

const PROTECTED = ['/cart', '/favorites', '/checkout', '/orders', '/profile'];

// Proxy layer: refreshes the session/refresh token and guards route boundaries before pages render.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list: { name: string; value: string; options: CookieOptions }[]) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const redirect = (to: string, withNext = false) => {
    const url = request.nextUrl.clone();
    url.pathname = to; url.search = '';
    if (withNext) url.searchParams.set('next', path);
    const r = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };
  if (!user && (PROTECTED.some((p) => path.startsWith(p)) || path.startsWith('/admin'))) return redirect('/login', true);
  if (user && ['/login', '/register'].includes(path)) return redirect('/');
  if (user && path.startsWith('/admin')) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') return redirect('/');
  }
  return response;
}
