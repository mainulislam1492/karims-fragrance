// import Link from 'next/link';
// import { notFound } from 'next/navigation';
// import { requireAdmin } from '@/lib/auth';
// import { updateOrderStatus } from '@/actions/admin';
// import { dateFmt, formatTk } from '@/lib/utils';
// import StatusBadge, { payLabel } from '@/components/status-badge';
// import { ORDER_STATUSES } from '@/lib/types';

// export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
//   const { sb } = await requireAdmin();
//   const id = (await params).id;
//   const { data: o } = await sb.from('orders').select('*, order_items(*), bkash_transactions(*), cod_records(*)').eq('id', id).maybeSingle();
//   if (!o) notFound();
//   const cod = Array.isArray(o.cod_records) ? o.cod_records[0] : o.cod_records;
//   return (
//     <>
//       <Link href="/admin/orders" className="text-sm text-muted hover:text-ink">&larr; All orders</Link>
//       <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h1 !text-3xl">{o.order_no}</h1><StatusBadge status={o.status} /></div>
//       <section className="panel divide-y divide-line">
//         {o.order_items.map((i: any) => <div key={i.id} className="flex justify-between gap-3 p-4 text-sm"><span>{i.product_name}, {i.size_ml} ml &times; {i.quantity}</span><span>{formatTk(i.unit_price * i.quantity)}</span></div>)}
//         <div className="flex justify-between p-4 font-semibold"><span>Total</span><span>{formatTk(o.total)}</span></div>
//       </section>
//       <section className="panel grid gap-4 p-5 text-sm sm:grid-cols-2">
//         <div><p className="text-muted">Delivery</p><p>{o.name}<br />{o.address}, {o.city}<br />{o.phone}</p>{o.note && <p className="mt-2 text-muted">Note: {o.note}</p>}</div>
//         <div><p className="text-muted">Payment</p><p>{payLabel(o)}</p><p className="mt-2 text-muted">Placed</p><p>{dateFmt(o.created_at)}</p></div>
//       </section>
//       {o.payment_method === 'bkash' && (
//         <section className="panel space-y-2 p-5 text-sm"><h2 className="font-display text-xl font-semibold">bKash transactions</h2>
//           {o.bkash_transactions.length === 0 ? <p className="text-muted">No payment attempts yet.</p> : o.bkash_transactions.map((t: any) => (
//             <div key={t.id} className="flex flex-wrap justify-between gap-2 border-t border-line pt-2"><span>Payment {t.payment_id}{t.trx_id ? `, trxID ${t.trx_id}` : ''}</span><span>{formatTk(Number(t.amount))} {t.currency}, {t.status}</span></div>))}</section>
//       )}
//       {cod && (<section className="panel space-y-1 p-5 text-sm"><h2 className="font-display text-xl font-semibold">Cash on delivery record</h2>
//         <p>{cod.product_summary}</p><p className="text-muted">{cod.quantity_total} item(s), collect {formatTk(cod.price)} on delivery</p></section>)}
//       {o.status !== 'Cancelled' ? (
//         <form action={updateOrderStatus} className="panel flex flex-wrap items-end gap-3 p-5">
//           <input type="hidden" name="id" value={o.id} />
//           <div><label className="label" htmlFor="status">Update delivery progress</label>
//             <select id="status" name="status" className="input" defaultValue={ORDER_STATUSES.includes(o.status) ? o.status : 'Processing'}>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
//           <button className="btn-gold">Save status</button>
//           <p className="basis-full text-xs text-muted">Cancelling returns reserved stock. Marking a COD order Delivered records the cash as collected.</p>
//         </form>
//       ) : <p className="text-sm text-muted">This order is cancelled.</p>}
//     </>
//   );
// }


//updated code :

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { confirmBkashPayment, updateOrderStatus } from '@/actions/admin';
import { dateFmt, formatTk } from '@/lib/utils';
import StatusBadge, { payLabel } from '@/components/status-badge';
import { ORDER_STATUSES } from '@/lib/types';

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { sb } = await requireAdmin();
  const id = (await params).id;
  const { data: o } = await sb.from('orders').select('*, order_items(*), cod_records(*)').eq('id', id).maybeSingle();
  if (!o) notFound();
  const cod = Array.isArray(o.cod_records) ? o.cod_records[0] : o.cod_records;
  const awaiting = o.payment_method === 'bkash' && o.payment_status === 'pending' && o.status === 'Pending';
  return (
    <>
      <Link href="/admin/orders" className="text-sm text-muted hover:text-ink">&larr; All orders</Link>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h1 !text-3xl">{o.order_no}</h1><StatusBadge status={o.status} /></div>
      <section className="panel divide-y divide-line">
        {o.order_items.map((i: any) => <div key={i.id} className="flex justify-between gap-3 p-4 text-sm"><span>{i.product_name}, {i.size_ml} ml &times; {i.quantity}</span><span>{formatTk(i.unit_price * i.quantity)}</span></div>)}
        <div className="flex justify-between p-4 font-semibold"><span>Total</span><span>{formatTk(o.total)}</span></div>
      </section>
      <section className="panel grid gap-4 p-5 text-sm sm:grid-cols-2">
        <div><p className="text-muted">Delivery</p><p>{o.name}<br />{o.address}, {o.city}<br />{o.phone}</p>{o.note && <p className="mt-2 text-muted">Note: {o.note}</p>}</div>
        <div><p className="text-muted">Payment</p><p>{payLabel(o)}</p><p className="mt-2 text-muted">Placed</p><p>{dateFmt(o.created_at)}</p></div>
      </section>
      {o.payment_method === 'bkash' && (
        <section className="panel space-y-3 p-5 text-sm">
          <h2 className="font-display text-xl font-semibold">{awaiting ? 'Verify bKash payment' : 'bKash payment'}</h2>
          <dl className="grid gap-2 sm:grid-cols-3">
            <div><dt className="text-muted">Sent from</dt><dd className="font-medium">{o.bkash_number}</dd></div>
            <div><dt className="text-muted">Transaction ID</dt><dd className="font-medium">{o.bkash_trx_id}</dd></div>
            <div><dt className="text-muted">Amount to match</dt><dd className="font-medium">{formatTk(o.total)}</dd></div>
          </dl>
          {awaiting && (<>
            <p className="text-muted">Find this transaction ID in your bKash app or SMS. Confirm the sender number and amount match before you confirm.</p>
            <div className="flex flex-wrap gap-3">
              <form action={confirmBkashPayment}><input type="hidden" name="id" value={o.id} /><button className="btn-gold">Payment received, confirm order</button></form>
              <form action={updateOrderStatus}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value="Cancelled" /><button className="btn-danger">Reject and cancel</button></form>
            </div></>)}
        </section>
      )}
      {cod && (<section className="panel space-y-1 p-5 text-sm"><h2 className="font-display text-xl font-semibold">Cash on delivery record</h2>
        <p>{cod.product_summary}</p><p className="text-muted">{cod.quantity_total} item(s), collect {formatTk(cod.price)} on delivery</p></section>)}
      {o.status === 'Cancelled' ? <p className="text-sm text-muted">This order is cancelled.</p> : !awaiting && (
        <form action={updateOrderStatus} className="panel flex flex-wrap items-end gap-3 p-5">
          <input type="hidden" name="id" value={o.id} />
          <div><label className="label" htmlFor="status">Update delivery progress</label>
            <select id="status" name="status" className="input" defaultValue={ORDER_STATUSES.includes(o.status) ? o.status : 'Processing'}>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
          <button className="btn-gold">Save status</button>
          <p className="basis-full text-xs text-muted">Cancelling returns reserved stock. Marking a COD order Delivered records the cash as collected.</p>
        </form>
      )}
    </>
  );
}