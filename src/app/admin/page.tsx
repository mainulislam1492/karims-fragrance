import { requireAdmin } from '@/lib/auth';
import { serviceClient } from '@/lib/supabase/admin';
import { formatTk } from '@/lib/utils';

export default async function Overview() {
  const { sb } = await requireAdmin();
  await serviceClient().rpc('expire_stale_orders');
  const [{ count: customers }, { data: orders }, { count: products }] = await Promise.all([
    sb.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
    sb.from('orders').select('total,status,payment_status'),
    sb.from('products').select('id', { count: 'exact', head: true }),
  ]);
  const live = (orders ?? []).filter((o) => o.status !== 'Cancelled');
  const revenue = live.filter((o) => o.payment_status === 'paid' || o.payment_status === 'cod_paid').reduce((n, o) => n + o.total, 0);
  const stats: [string, string][] = [
    ['Registered customers', String(customers ?? 0)], ['Total orders', String(orders?.length ?? 0)],
    ['Pending (awaiting bKash or COD cash)', String(live.filter((o) => o.payment_status === 'pending' || o.payment_status === 'cod_unpaid').length)],
    ['Paid orders', String(live.filter((o) => o.payment_status === 'paid' || o.payment_status === 'cod_paid').length)],
    ['Revenue collected', formatTk(revenue)], ['Products (of 50)', String(products ?? 0)],
  ];
  return (
    <>
      <h1 className="h1 !text-3xl">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(([l, v]) => <div key={l} className="panel p-5"><p className="text-sm text-muted">{l}</p><p className="mt-1 font-display text-3xl font-semibold">{v}</p></div>)}
      </div>
    </>
  );
}
