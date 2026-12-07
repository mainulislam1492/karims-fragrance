import Link from 'next/link';
import Image from 'next/image';
import { requireUser } from '@/lib/auth';
import { formatTk } from '@/lib/utils';
import CartRow from '@/components/cart-row';
export const metadata = { title: 'Your cart' };
export const dynamic = 'force-dynamic';

export default async function Cart() {
  const { sb, user } = await requireUser();
  const { data } = await sb.from('cart_items').select('id,quantity,variant:product_variants(id,size_ml,price,stock,product:products(name,slug,images,is_visible))').eq('user_id', user.id).order('id');
  const items = (data ?? []).map((i: any) => i).filter((i: any) => i.variant?.product?.is_visible);
  const total = items.reduce((n: number, i: any) => n + i.variant.price * i.quantity, 0);
  const blocked = items.some((i: any) => i.variant.stock < i.quantity);
  return (
    <div className="wrap space-y-8 py-10">
      <h1 className="h1">Your cart</h1>
      {items.length === 0 ? (
        <div className="panel p-10 text-center"><p className="text-muted">Your cart is empty.</p><Link href="/products" className="btn-gold mt-4">Browse perfumes</Link></div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <ul className="space-y-4">
            {items.map((i: any) => (
              <li key={i.id} className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <Link href={`/products/${i.variant.product.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md border border-line bg-bg">
                  {i.variant.product.images[0] && <Image src={i.variant.product.images[0]} alt="" fill sizes="96px" className="object-cover" />}
                </Link>
                <div className="flex-1"><Link href={`/products/${i.variant.product.slug}`} className="font-display text-xl font-semibold hover:text-gold-ink">{i.variant.product.name}</Link>
                  <p className="text-sm text-muted">{i.variant.size_ml} ml, {formatTk(i.variant.price)} each</p>
                  {i.variant.stock < i.quantity && <p className="text-sm text-danger">Only {i.variant.stock} left. Lower the quantity to continue.</p>}</div>
                <CartRow id={i.id} qty={i.quantity} max={Math.min(10, i.variant.stock)} unit={i.variant.price} />
              </li>
            ))}
          </ul>
          <aside className="panel h-fit space-y-4 p-5">
            <div className="flex justify-between"><span className="text-muted">Subtotal</span><span className="text-xl font-semibold">{formatTk(total)}</span></div>
            <p className="text-sm text-muted">Delivery details and payment come next.</p>
            {blocked ? <button className="btn-gold w-full" disabled>Checkout</button> : <Link href="/checkout" className="btn-gold w-full">Checkout</Link>}
          </aside>
        </div>
      )}
    </div>
  );
}
