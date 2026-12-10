import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import CheckoutForm from '@/components/checkout-form';
export const metadata = { title: 'Checkout' };
export const dynamic = 'force-dynamic';
import { getSettings } from '@/lib/data';


export default async function Checkout({ searchParams }: { searchParams: Promise<{ buy?: string; qty?: string }> }) {
  const sp = await searchParams;
  const { sb, user, profile } = await requireUser();
  const sel = 'quantity,variant:product_variants(id,size_ml,price,stock,product:products(name,is_visible))';
  let raw: any[] = [];
  const buyQty = Math.min(Math.max(Number(sp.qty) || 1, 1), 10);
  if (sp.buy) {
    const { data } = await sb.from('product_variants').select('id,size_ml,price,stock,product:products(name,is_visible)').eq('id', sp.buy).maybeSingle();
    if (data) raw = [{ quantity: buyQty, variant: data }];
  } else {
    const { data } = await sb.from('cart_items').select(sel).eq('user_id', user.id);
    raw = data ?? [];
  }
  raw = raw.filter((i) => i.variant?.product?.is_visible && i.variant.stock >= i.quantity);
  if (!raw.length) redirect(sp.buy ? '/products' : '/cart');
  const lines = raw.map((i) => ({ name: i.variant.product.name, size: i.variant.size_ml, qty: i.quantity, unit: i.variant.price }));
  const total = lines.reduce((n, l) => n + l.unit * l.qty, 0);
  const bkashNumber = (await getSettings()).bkash_number ?? '';
  return (
    <div className="wrap space-y-8 py-10">
      <h1 className="h1">Checkout</h1>
      <CheckoutForm lines={lines} total={total} buy={sp.buy} qty={buyQty} bkashNumber={bkashNumber} defaults={{ name: profile.full_name, phone: profile.phone ?? '' }} />
      {/* <CheckoutForm lines={lines} total={total} buy={sp.buy} qty={buyQty} defaults={{ name: profile.full_name, phone: profile.phone ?? '' }} /> */}
    </div>
  );
}
