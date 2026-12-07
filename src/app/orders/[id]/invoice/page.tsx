import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { dateFmt, formatTk } from '@/lib/utils';
import { payLabel } from '@/components/status-badge';
import PrintButton from '@/components/print-button';
export const metadata = { title: 'Invoice' };
export const dynamic = 'force-dynamic';

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const { sb, user, profile } = await requireUser();
  const { data: o } = await sb.from('orders').select('*, order_items(*)').eq('id', (await params).id).maybeSingle();
  // Admin may open any invoice; customers only their own.
  if (!o || (o.user_id !== user.id && profile.role !== 'admin') || o.status === 'Cancelled' || o.payment_status === 'pending') notFound();
  return (
    <div className="wrap max-w-3xl space-y-6 py-10">
      <div className="panel space-y-6 bg-white p-8 text-black print:border-0 print:p-0">
        <div className="flex justify-between"><div><h1 className="font-display text-3xl font-semibold">Karim&rsquo;s Fragrance</h1><p className="text-sm text-neutral-600">Invoice</p></div>
          <div className="text-right text-sm"><p className="font-semibold">{o.order_no}</p><p className="text-neutral-600">{dateFmt(o.created_at)}</p></div></div>
        <div className="grid gap-4 text-sm sm:grid-cols-2"><div><p className="text-neutral-600">Billed to</p><p>{o.name}<br />{o.address}, {o.city}<br />{o.phone}</p></div>
          <div><p className="text-neutral-600">Payment</p><p>{payLabel(o)}</p></div></div>
        <table className="w-full text-left text-sm"><thead><tr className="border-b border-neutral-300"><th className="py-2">Item</th><th>Size</th><th>Qty</th><th className="text-right">Unit</th><th className="text-right">Amount</th></tr></thead>
          <tbody>{o.order_items.map((i: any) => <tr key={i.id} className="border-b border-neutral-200"><td className="py-2">{i.product_name}</td><td>{i.size_ml} ml</td><td>{i.quantity}</td><td className="text-right">{formatTk(i.unit_price)}</td><td className="text-right">{formatTk(i.unit_price * i.quantity)}</td></tr>)}</tbody></table>
        <p className="flex justify-between text-lg font-semibold"><span>Total {o.payment_status === 'paid' || o.payment_status === 'cod_paid' ? 'paid' : 'due on delivery'}</span><span>{formatTk(o.total)}</span></p>
      </div>
      <PrintButton />
    </div>
  );
}
