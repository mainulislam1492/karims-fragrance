'use client';
import { useTransition } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { removeCartItem, setCartQuantity } from '@/actions/cart';
import { formatTk } from '@/lib/utils';

export default function CartRow({ id, qty, max, unit }: { id: string; qty: number; max: number; unit: number }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center rounded-md border border-line">
        <button disabled={pending || qty <= 1} className="btn-ghost !px-3" aria-label="Decrease quantity" onClick={() => start(() => setCartQuantity(id, qty - 1))}><Minus size={14} /></button>
        <span className="w-8 text-center text-sm">{qty}</span>
        <button disabled={pending || qty >= max} className="btn-ghost !px-3" aria-label="Increase quantity" onClick={() => start(() => setCartQuantity(id, qty + 1))}><Plus size={14} /></button>
      </div>
      <span className="w-24 text-right text-sm font-medium">{formatTk(unit * qty)}</span>
      <button disabled={pending} className="btn-ghost !px-2.5" aria-label="Remove item" onClick={() => start(() => removeCartItem(id))}><Trash2 size={16} /></button>
    </div>
  );
}
