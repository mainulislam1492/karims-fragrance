import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { serviceClient } from '@/lib/supabase/admin';
import { dateFmt, formatTk } from '@/lib/utils';
import StatusBadge, { payLabel } from '@/components/status-badge';
export const metadata = { title: 'My orders' };
export const dynamic = 'force-dynamic';

export default async function Orders() {
  const { sb, user } = await requireUser();
  await serviceClient().rpc('expire_stale_orders');
  const { data: orders } = await sb.from('orders').select('id,order_no,status,payment_method,payment_status,total,created_at,order_items(product_name,size_ml,quantity)').eq('user_id', user.id).order('created_at', { ascending: false });
  return (
    <div className="wrap space-y-8 py-10">
      <h1 className="h1">My orders</h1>
      {!orders?.length ? <div className="panel p-10 text-center"><p className="text-muted">You haven&rsquo;t placed an order yet.</p><Link href="/products" className="btn-gold mt-4">Browse perfumes</Link></div> : (
        <ul className="space-y-4">{orders.map((o: any) => (
          <li key={o.id}><Link href={`/orders/${o.id}`} className="panel block space-y-2 p-5 hover:border-gold">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{o.order_no}</span><StatusBadge status={o.status} /></div>
            <p className="text-sm text-muted">{o.order_items.map((i: any) => `${i.product_name} ${i.size_ml}ml × ${i.quantity}`).join(', ')}</p>
            <div className="flex flex-wrap justify-between gap-2 text-sm"><span className="text-muted">{dateFmt(o.created_at)}, {payLabel(o)}</span><span className="font-semibold">{formatTk(o.total)}</span></div>
          </Link></li>))}</ul>
      )}
    </div>
  );
}
