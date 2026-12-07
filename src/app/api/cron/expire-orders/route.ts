import { NextResponse, type NextRequest } from 'next/server';
import { serviceClient } from '@/lib/supabase/admin';

// Call every 10 minutes (Vercel Cron, Supabase pg_cron, or any scheduler) with `Authorization: Bearer $CRON_SECRET`.
export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data } = await serviceClient().rpc('expire_stale_orders');
  return NextResponse.json({ cancelled: data ?? 0 });
}
