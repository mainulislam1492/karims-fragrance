'use client';
import { useActionState, useState } from 'react';
import Image from 'next/image';
import { Plus, Trash2 } from 'lucide-react';
import { saveProduct } from '@/actions/admin';
import { Notice, Submit } from './form-bits';

type V = { id?: string; size_ml: number | ''; price: number | ''; stock: number | '' };
type Initial = { id?: string; name: string; description: string; concentration: string; notes: string; category_id: string; is_visible: boolean; images: string[]; variants: V[] };

export default function ProductForm({ initial, categories }: { initial: Initial; categories: { id: string; name: string }[] }) {
  const [state, action] = useActionState(saveProduct, undefined);
  const [variants, setVariants] = useState<V[]>(initial.variants.length ? initial.variants : [{ size_ml: 15, price: '', stock: '' }]);
  const [kept, setKept] = useState<string[]>(initial.images);
  const set = (i: number, k: keyof V, val: string) => setVariants((vs) => vs.map((v, n) => (n === i ? { ...v, [k]: val === '' ? '' : Number(val) } : v)));
  return (
    <form action={action} className="space-y-6">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="variants" value={JSON.stringify(variants)} /><input type="hidden" name="keep_images" value={JSON.stringify(kept)} />
      <section className="panel space-y-4 p-5">
        <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" className="input" defaultValue={initial.name} required /></div>
        <div><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={4} className="input" defaultValue={initial.description} /></div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="concentration">Concentration</label><input id="concentration" name="concentration" className="input" placeholder="Eau de parfum" defaultValue={initial.concentration} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="notes">Scent notes (comma separated)</label><input id="notes" name="notes" className="input" placeholder="Oud, amber, rose" defaultValue={initial.notes} /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="category_id">Category</label><select id="category_id" name="category_id" className="input" defaultValue={initial.category_id}><option value="">No category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <label className="flex items-end gap-2 pb-2.5 text-sm"><input type="checkbox" name="is_visible" defaultChecked={initial.is_visible} className="accent-[var(--gold)]" />Visible in the shop</label>
        </div>
      </section>
      <section className="panel space-y-3 p-5">
        <h2 className="font-display text-xl font-semibold">Bottle sizes</h2>
        {variants.map((v, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-3">
            <div><label className="label">Size (ml)</label><input type="number" min={1} className="input" value={v.size_ml} onChange={(e) => set(i, 'size_ml', e.target.value)} required /></div>
            <div><label className="label">Price (TK)</label><input type="number" min={0} className="input" value={v.price} onChange={(e) => set(i, 'price', e.target.value)} required /></div>
            <div><label className="label">Stock</label><input type="number" min={0} className="input" value={v.stock} onChange={(e) => set(i, 'stock', e.target.value)} required /></div>
            <button type="button" className="btn-ghost !px-2.5" aria-label="Remove size" disabled={variants.length === 1} onClick={() => setVariants((vs) => vs.filter((_, n) => n !== i))}><Trash2 size={16} /></button>
          </div>
        ))}
        <button type="button" className="btn-outline" onClick={() => setVariants((vs) => [...vs, { size_ml: '', price: '', stock: '' }])}><Plus size={16} />Add size</button>
      </section>
      <section className="panel space-y-3 p-5">
        <h2 className="font-display text-xl font-semibold">Images</h2>
        {kept.length > 0 && <div className="flex flex-wrap gap-3">{kept.map((src) => (
          <div key={src} className="space-y-1 text-center"><div className="relative h-20 w-20 overflow-hidden rounded-md border border-line"><Image src={src} alt="" fill sizes="80px" className="object-cover" /></div>
            <button type="button" className="text-xs text-danger" onClick={() => setKept((k) => k.filter((x) => x !== src))}>Remove</button></div>))}</div>}
        <div><label className="label" htmlFor="images">Add images (JPG, PNG or WebP, up to 3 MB each, 6 in total)</label><input id="images" name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" className="text-sm" /></div>
      </section>
      <Notice state={state} /><Submit className="btn-gold">Save product</Submit>
    </form>
  );
}
