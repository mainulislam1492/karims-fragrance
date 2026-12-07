import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { formatTk } from '@/lib/utils';
import { fromPrice } from '@/lib/data';
// import { ProductImage } from '@/components/product-card';
import { ProductImage } from '@/components/product-image';
import MoveToCart from '@/components/move-to-cart';
export const metadata = { title: 'Favorites' };
export const dynamic = 'force-dynamic';

export default async function Favorites() {
  const { sb, user } = await requireUser();
  const { data } = await sb.from('favorites').select('product:products(id,name,slug,images,is_visible,variants:product_variants(*))').eq('user_id', user.id);
  const products = (data ?? []).map((r: any) => r.product).filter((p: any) => p?.is_visible);
  return (
    <div className="wrap space-y-8 py-10">
      <h1 className="h1">Favorites</h1>
      {products.length === 0 ? <div className="panel p-10 text-center"><p className="text-muted">You haven&rsquo;t saved any fragrances yet.</p><Link href="/products" className="btn-gold mt-4">Browse perfumes</Link></div> : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p: any) => (
            <div key={p.id} className="space-y-3">
              <Link href={`/products/${p.slug}`} className="block"><div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-line"><ProductImage src={p.images[0]} alt={p.name} /></div>
                <h2 className="mt-3 font-display text-xl font-semibold">{p.name}</h2><p className="text-sm text-muted">From {formatTk(fromPrice(p))}</p></Link>
              <MoveToCart productId={p.id} variants={[...p.variants].sort((a: any, b: any) => a.size_ml - b.size_ml)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
