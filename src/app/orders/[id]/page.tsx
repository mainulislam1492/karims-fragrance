// import Link from 'next/link';
// import { notFound } from 'next/navigation';
// import { requireUser } from '@/lib/auth';
// import { payAgain } from '@/actions/checkout';
// import { reconcileOrder } from '@/lib/payments';
// import { serviceClient } from '@/lib/supabase/admin';
// import { dateFmt, formatTk } from '@/lib/utils';
// import StatusBadge, { payLabel } from '@/components/status-badge';
// export const metadata = { title: 'Order details' };
// export const dynamic = 'force-dynamic';

// const FLOW = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];

// export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string; payment?: string }> }) {
//   const { id } = await params; const sp = await searchParams;
//   const { sb, user } = await requireUser();
//   await serviceClient().rpc('expire_stale_orders');
//   let { data: o } = await sb.from('orders').select('*, order_items(*)').eq('id', id).eq('user_id', user.id).maybeSingle(); // ownership: user_id === session user
//   if (!o) notFound();
//   if (o.payment_method === 'bkash' && o.payment_status === 'pending' && o.status === 'Pending' && await reconcileOrder(o.id)) {
//     o = (await sb.from('orders').select('*, order_items(*)').eq('id', id).eq('user_id', user.id).single()).data!;
//   }
//   const canPay = o.payment_method === 'bkash' && o.payment_status === 'pending' && o.status === 'Pending';
//   const invoice = o.status !== 'Cancelled' && (o.payment_status !== 'pending');
//   const flow = o.payment_method === 'bkash' ? ['Paid', ...FLOW.slice(1)] : FLOW;
//   const at = flow.indexOf(o.status);
//   const banner = sp.placed ? ['ok', 'Order placed. The seller will confirm delivery by phone and collect payment on arrival.']
//     : sp.payment === 'success' ? ['ok', 'Payment received. Thank you.']
//     : sp.payment === 'cancelled' ? ['error', 'Payment was cancelled. Your order is saved. You can pay again below.']
//     : sp.payment === 'failed' ? ['error', 'Payment could not be confirmed. If money left your account, refresh in a minute. Otherwise pay again below.'] : null;
//   return (
//     <div className="wrap max-w-3xl space-y-6 py-10">
//       <Link href="/orders" className="text-sm text-muted hover:text-ink">&larr; All orders</Link>
//       <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h2">{o.order_no}</h1><StatusBadge status={o.status} /></div>
//       {banner && <p role="status" className={banner[0] === 'ok' ? 'msg-ok' : 'msg-error'}>{banner[1]}</p>}
//       {o.status !== 'Cancelled' && at >= 0 && (
//         <ol className="grid grid-cols-4 gap-2 text-center text-xs" aria-label="Order progress">
//           {flow.map((s, i) => <li key={s} className={i <= at ? 'border-t-2 border-gold pt-2 text-ink' : 'border-t-2 border-line pt-2 text-muted'}>{s}</li>)}
//         </ol>
//       )}
//       <section className="panel divide-y divide-line">
//         {o.order_items.map((i: any) => <div key={i.id} className="flex justify-between gap-3 p-4 text-sm"><span>{i.product_name}, {i.size_ml} ml &times; {i.quantity}</span><span>{formatTk(i.unit_price * i.quantity)}</span></div>)}
//         <div className="flex justify-between p-4 font-semibold"><span>Total</span><span>{formatTk(o.total)}</span></div>
//       </section>
//       <section className="panel grid gap-4 p-5 text-sm sm:grid-cols-2">
//         <div><p className="text-muted">Deliver to</p><p>{o.name}<br />{o.address}, {o.city}<br />{o.phone}</p></div>
//         <div><p className="text-muted">Payment</p><p>{payLabel(o)}</p><p className="mt-2 text-muted">Placed</p><p>{dateFmt(o.created_at)}</p></div>
//       </section>
//       <div className="flex flex-wrap gap-3">
//         {canPay && <form action={payAgain.bind(null, o.id)}><button className="btn-gold">Pay again with bKash</button></form>}
//         {invoice && <Link href={`/orders/${o.id}/invoice`} className="btn-outline">View invoice</Link>}
//       </div>
//       {canPay && o.expires_at && <p className="text-sm text-muted">Unpaid orders are cancelled automatically after {dateFmt(o.expires_at)}.</p>}
//     </div>
//   );
// }


//updated code : 
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { dateFmt, formatTk } from '@/lib/utils';
import StatusBadge, { payLabel } from '@/components/status-badge';
export const metadata = { title: 'Order details' };
export const dynamic = 'force-dynamic';

const FLOW = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const { id } = await params; const sp = await searchParams;
  const { sb, user } = await requireUser();
  const { data: o } = await sb.from('orders').select('*, order_items(*)').eq('id', id).eq('user_id', user.id).maybeSingle(); // ownership check
  if (!o) notFound();
  const awaiting = o.payment_method === 'bkash' && o.payment_status === 'pending' && o.status === 'Pending';
  const invoice = o.status !== 'Cancelled' && o.payment_status !== 'pending';
  const flow = o.payment_method === 'bkash' ? ['Paid', ...FLOW.slice(1)] : FLOW;
  const at = flow.indexOf(o.status);
  return (
    <div className="wrap max-w-3xl space-y-6 py-10">
      <Link href="/orders" className="text-sm text-muted hover:text-ink">&larr; All orders</Link>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h2">{o.order_no}</h1><StatusBadge status={o.status} /></div>
      {sp.placed === 'cod' && <p role="status" className="msg-ok">Order placed. The seller will confirm delivery by phone and collect payment on arrival.</p>}
      {sp.placed === 'bkash' && <p role="status" className="msg-ok">Order received. The seller will check your bKash payment and confirm it soon.</p>}
      {awaiting && (
        <section className="panel space-y-1 p-5 text-sm"><h2 className="font-display text-xl font-semibold">Payment under review</h2>
          <p className="text-muted">We are matching your transaction to the seller&rsquo;s bKash account. Your invoice appears once it is confirmed.</p>
          <p>Transaction ID: <strong>{o.bkash_trx_id}</strong>, sent from {o.bkash_number}</p></section>
      )}
      {o.status === 'Cancelled' && o.payment_method === 'bkash' && o.bkash_trx_id && <p className="msg-error">This order was cancelled. If money was sent, contact the seller with transaction ID {o.bkash_trx_id}.</p>}
      {o.status !== 'Cancelled' && at >= 0 && (
        <ol className="grid grid-cols-4 gap-2 text-center text-xs" aria-label="Order progress">
          {flow.map((s, i) => <li key={s} className={i <= at ? 'border-t-2 border-gold pt-2 text-ink' : 'border-t-2 border-line pt-2 text-muted'}>{s}</li>)}
        </ol>
      )}
      <section className="panel divide-y divide-line">
        {o.order_items.map((i: any) => <div key={i.id} className="flex justify-between gap-3 p-4 text-sm"><span>{i.product_name}, {i.size_ml} ml &times; {i.quantity}</span><span>{formatTk(i.unit_price * i.quantity)}</span></div>)}
        <div className="flex justify-between p-4 font-semibold"><span>Total</span><span>{formatTk(o.total)}</span></div>
      </section>
      <section className="panel grid gap-4 p-5 text-sm sm:grid-cols-2">
        <div><p className="text-muted">Deliver to</p><p>{o.name}<br />{o.address}, {o.city}<br />{o.phone}</p></div>
        <div><p className="text-muted">Payment</p><p>{payLabel(o)}</p><p className="mt-2 text-muted">Placed</p><p>{dateFmt(o.created_at)}</p></div>
      </section>
      {invoice && <Link href={`/orders/${o.id}/invoice`} className="btn-outline">View invoice</Link>}
    </div>
  );
}