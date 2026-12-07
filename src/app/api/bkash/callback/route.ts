import { NextResponse, type NextRequest } from 'next/server';
import { verifyAndFinalize } from '@/lib/payments';
import { serviceClient } from '@/lib/supabase/admin';
import { SITE } from '@/lib/utils';

// bKash redirects the buyer here. The redirect only *triggers* verification; it never decides the outcome.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const orderId = q.get('order') ?? '';
  const paymentId = q.get('paymentID') ?? '';
  const status = q.get('status');
  const to = (r: string) => NextResponse.redirect(`${SITE}/orders/${orderId}?payment=${r}`);
  if (!/^[0-9a-f-]{36}$/.test(orderId) || !paymentId) return NextResponse.redirect(`${SITE}/orders`);
  if (status === 'cancel' || status === 'failure') {
    await serviceClient().from('bkash_transactions').update({ status: status === 'cancel' ? 'cancelled' : 'failed' })
      .eq('payment_id', paymentId).eq('order_id', orderId).eq('status', 'initiated');
    return to(status === 'cancel' ? 'cancelled' : 'failed');
  }
  const result = await verifyAndFinalize(orderId, paymentId, status === 'success');
  return to(result === 'paid' || result === 'already_paid' ? 'success' : 'failed');
}
