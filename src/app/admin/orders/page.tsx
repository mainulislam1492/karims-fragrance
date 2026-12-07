import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { serviceClient } from '@/lib/supabase/admin';
import { dateFmt, formatTk } from '@/lib/utils';
import StatusBadge, { payLabel } from '@/components/status-badge';

const STATUSES = ['Pending', 'Paid', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ method?: string; status?: string }> }) {
  const sp = await searchParams;
  const { sb } = await requireAdmin();
  await serviceClient().rpc('expire_stale_orders');
  let q = sb.from('orders').select('id,order_no,name,phone,city,status,payment_method,payment_status,total,created_at').order('created_at', { ascending: false });
  if (sp.method === 'bkash' || sp.method === 'cod') q = q.eq('payment_method', sp.method);
  if (sp.status && STATUSES.includes(sp.status)) q = q.eq('status', sp.status);
  const { data } = await q;
  return (
    <>
      <h1 className="h1 !text-3xl">Orders</h1>
      <form className="flex flex-wrap items-end gap-3">
        <div><label className="label" htmlFor="method">Payment method</label><select id="method" name="method" className="input" defaultValue={sp.method ?? ''}><option value="">All</option><option value="bkash">bKash</option><option value="cod">Cash on delivery</option></select></div>
        <div><label className="label" htmlFor="status">Status</label><select id="status" name="status" className="input" defaultValue={sp.status ?? ''}><option value="">All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
        <button className="btn-outline">Filter</button>
      </form>
      {!data?.length ? <p className="panel p-8 text-center text-muted">No orders match.</p> : (
        <div className="panel overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="border-b border-line text-muted"><tr><th className="p-3 font-normal">Order</th><th className="font-normal">Customer</th><th className="font-normal">Payment</th><th className="font-normal">Status</th><th className="pr-3 text-right font-normal">Total</th></tr></thead>
          <tbody>{data.map((o) => (
            <tr key={o.id} className="border-b border-line last:border-0">
              <td className="p-3"><Link href={`/admin/orders/${o.id}`} className="font-medium hover:text-gold-ink">{o.order_no}</Link><p className="text-muted">{dateFmt(o.created_at)}</p></td>
              <td>{o.name}<p className="text-muted">{o.city}, {o.phone}</p></td><td>{payLabel(o)}</td><td><StatusBadge status={o.status} /></td>
              <td className="pr-3 text-right font-medium">{formatTk(o.total)}</td>
            </tr>))}</tbody></table></div>
      )}
    </>
  );
}
