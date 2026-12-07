import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { formatTk } from '@/lib/utils';
import ProductActions from '@/components/admin-product-actions';

export default async function AdminProducts() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from('products').select('id,name,slug,is_visible,category:categories(name),variants:product_variants(size_ml,price,stock)').order('created_at', { ascending: false });
  return (
    <>
      <div className="flex items-center justify-between"><h1 className="h1 !text-3xl">Products <span className="text-lg text-muted">{data?.length ?? 0} of 50</span></h1>
        {(data?.length ?? 0) < 50 ? <Link href="/admin/products/new" className="btn-gold">Add product</Link> : <span className="text-sm text-muted">Catalog limit reached</span>}</div>
      {!data?.length ? <p className="panel p-8 text-center text-muted">No products yet. Add your first perfume.</p> : (
        <div className="panel overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="border-b border-line text-muted"><tr><th className="p-3 font-normal">Product</th><th className="font-normal">Sizes, price and stock</th><th className="font-normal">Status</th><th /></tr></thead>
          <tbody>{data.map((p: any) => (
            <tr key={p.id} className="border-b border-line last:border-0 align-top">
              <td className="p-3"><Link href={`/admin/products/${p.id}`} className="font-medium hover:text-gold-ink">{p.name}</Link><p className="text-muted">{p.category?.name ?? 'No category'}</p></td>
              <td className="py-3 pr-3">{[...p.variants].sort((a: any, b: any) => a.size_ml - b.size_ml).map((v: any) => <p key={v.size_ml}>{v.size_ml} ml, {formatTk(v.price)}, <span className={v.stock < 1 ? 'text-danger' : 'text-muted'}>{v.stock} in stock</span></p>)}</td>
              <td className="py-3 pr-3">{p.is_visible ? 'Visible' : 'Hidden'}</td>
              <td className="py-3 pr-3"><ProductActions id={p.id} visible={p.is_visible} /></td>
            </tr>))}</tbody></table></div>
      )}
    </>
  );
}
