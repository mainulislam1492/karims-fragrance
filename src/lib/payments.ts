import 'server-only';
import { serviceClient } from '@/lib/supabase/admin';
import { executePayment, queryPayment } from '@/lib/bkash';

// Server-side verification: never trusts the redirect. Checks status, amount, currency and invoice number,
// then marks paid through an idempotent database function.
export async function verifyAndFinalize(orderId: string, paymentId: string, tryExecute: boolean) {
  const svc = serviceClient();
  const { data: tx } = await svc.from('bkash_transactions').select('*').eq('payment_id', paymentId).eq('order_id', orderId).maybeSingle();
  if (!tx) return 'unknown_payment';
  const { data: order } = await svc.from('orders').select('id,order_no,total,payment_status').eq('id', orderId).single();
  if (!order) return 'not_found';
  if (order.payment_status === 'paid') return 'already_paid';

  let result = tryExecute && tx.status === 'initiated' ? await executePayment(paymentId).catch(() => null) : null;
  if (!result || result.statusCode !== '0000') result = await queryPayment(paymentId).catch(() => null); // covers duplicate callbacks
  const ok = result && result.transactionStatus === 'Completed' && (!result.statusCode || result.statusCode === '0000');
  if (!ok) {
    const failed = result?.transactionStatus === 'Initiated' || result?.transactionStatus === 'Authorized' ? null : 'failed';
    if (failed) await svc.from('bkash_transactions').update({ status: 'failed', raw: result }).eq('payment_id', paymentId);
    return 'not_completed';
  }
  if (Number(result.amount) !== Number(order.total) || result.currency !== 'BDT' || result.merchantInvoiceNumber !== order.order_no) {
    await svc.from('bkash_transactions').update({ status: 'failed', raw: result }).eq('payment_id', paymentId);
    return 'mismatch';
  }
  const { data } = await svc.rpc('mark_order_paid', { p_order: orderId, p_payment_id: paymentId, p_trx_id: result.trxID, p_amount: Number(result.amount), p_raw: result });
  return data as string;
}

// Before offering Pay Again, settle any earlier attempt that actually succeeded.
export async function reconcileOrder(orderId: string) {
  const svc = serviceClient();
  const { data: txs } = await svc.from('bkash_transactions').select('payment_id').eq('order_id', orderId).eq('status', 'initiated');
  for (const t of txs ?? []) {
    const r = await verifyAndFinalize(orderId, t.payment_id, false);
    if (r === 'paid' || r === 'already_paid') return true;
  }
  return false;
}
