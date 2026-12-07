'use client';
import { useState, useTransition } from 'react';
import { moveFavoriteToCart, toggleFavorite } from '@/actions/cart';
import type { Variant } from '@/lib/types';
import { formatTk } from '@/lib/utils';

export default function MoveToCart({ productId, variants }: { productId: string; variants: Variant[] }) {
  const avail = variants.filter((v) => v.stock > 0);
  const [sel, setSel] = useState(avail[0]?.id ?? '');
  const [err, setErr] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <div className="space-y-2">
      {avail.length > 1 && <select className="input" aria-label="Bottle size" value={sel} onChange={(e) => setSel(e.target.value)}>{avail.map((v) => <option key={v.id} value={v.id}>{v.size_ml} ml, {formatTk(v.price)}</option>)}</select>}
      <div className="flex gap-2">
        <button className="btn-gold flex-1" disabled={pending || !sel} onClick={() => start(async () => { const r = await moveFavoriteToCart(productId, sel); if ('error' in r && r.error) setErr(String(r.error)); })}>{sel ? 'Move to cart' : 'Sold out'}</button>
        <button className="btn-outline" disabled={pending} onClick={() => start(async () => { await toggleFavorite(productId); })}>Remove</button>
      </div>
      {err && <p className="text-sm text-danger">{err}</p>}
    </div>
  );
}
