'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Minus, Plus } from 'lucide-react';
import { addToCart, toggleFavorite } from '@/actions/cart';
import type { Variant } from '@/lib/types';
import { cn, formatTk } from '@/lib/utils';

export default function PurchasePanel({ productId, variants, favorited }: { productId: string; variants: Variant[]; favorited: boolean }) {
  const router = useRouter();
  const firstAvail = variants.find((v) => v.stock > 0) ?? variants[0];
  const [sel, setSel] = useState(firstAvail?.id);
  const [qty, setQty] = useState(1);
  const [fav, setFav] = useState(favorited);
  const [msg, setMsg] = useState<string>();
  const [pending, start] = useTransition();
  const v = variants.find((x) => x.id === sel);
  if (!v) return <p className="text-muted">This perfume has no sizes available.</p>;
  const out = v.stock < 1;
  const max = Math.min(10, v.stock);
  const login = () => router.push(`/login?next=${encodeURIComponent(location.pathname)}`);

  const add = (buyNow: boolean) => start(async () => {
    if (buyNow) return router.push(`/checkout?buy=${v.id}&qty=${qty}`); // middleware sends guests to sign in, then back here
    const r = await addToCart(v.id, qty);
    if ('error' in r) return r.error === 'login' ? login() : setMsg(r.error);
    setMsg('Added to your cart.');
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="label">Bottle size</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Bottle size">
          {variants.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={x.id === sel} disabled={x.stock < 1}
              onClick={() => { setSel(x.id); setQty(1); setMsg(undefined); }}
              className={cn('rounded-md border px-4 py-2 text-left text-sm transition-colors disabled:opacity-40', x.id === sel ? 'border-gold bg-gold/10' : 'border-line hover:border-gold')}>
              <span className="block font-medium">{x.size_ml} ml</span><span className="text-muted">{formatTk(x.price)}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="text-2xl font-semibold">{formatTk(v.price * qty)}</p>
      <p className={cn('text-sm', out ? 'text-danger' : v.stock <= 5 ? 'text-gold-ink' : 'text-muted')}>{out ? 'Out of stock in this size' : v.stock <= 5 ? `Only ${v.stock} left` : 'In stock'}</p>
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-md border border-line">
          <button type="button" className="btn-ghost !px-3" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={14} /></button>
          <span className="w-8 text-center text-sm" aria-live="polite">{qty}</span>
          <button type="button" className="btn-ghost !px-3" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(max, q + 1))}><Plus size={14} /></button>
        </div>
        <button type="button" disabled={pending} aria-pressed={fav} aria-label={fav ? 'Remove from favorites' : 'Save to favorites'} className="btn-outline !px-3"
          onClick={() => start(async () => { const r = await toggleFavorite(productId); if ('error' in r) return login(); setFav(!!r.favorited); })}>
          <Heart size={18} className={fav ? 'fill-gold text-gold' : ''} />
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" className="btn-outline" disabled={out || pending} onClick={() => add(false)}>Add to cart</button>
        <button type="button" className="btn-gold" disabled={out || pending} onClick={() => add(true)}>Buy now</button>
      </div>
      {msg && <p role="status" className="text-sm text-gold-ink">{msg} {msg.startsWith('Added') && <a href="/cart" className="underline">View cart</a>}</p>}
    </div>
  );
}
