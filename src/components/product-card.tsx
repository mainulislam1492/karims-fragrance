import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/lib/types';
import { fromPrice, inStock } from '@/lib/data';
import { formatTk } from '@/lib/utils';
import Stars from './stars';
import { ProductImage } from './product-image';

// export function ProductImage({ src, alt, sizes = '(min-width:1024px) 25vw, 50vw', priority }: { src?: string; alt: string; sizes?: string; priority?: boolean }) {
//   return src ? <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
//     : <div className="grid h-full w-full place-items-center bg-gradient-to-br from-line to-surface font-display text-4xl text-gold-ink">K</div>;
// }

export default function ProductCard({ p }: { p: Product }) {
  const sold = !inStock(p);
  return (
    <Link href={`/products/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-line bg-surface">
        <ProductImage src={p.images[0]} alt={p.name} />
        {sold && <span className="badge absolute left-3 top-3 bg-bg">Sold out</span>}
      </div>
      <div className="mt-3 space-y-1">
        <h3 className="font-display text-xl font-semibold leading-snug group-hover:text-gold-ink">{p.name}</h3>
        <p className="text-sm text-muted">{p.category?.name ?? 'Perfume'}{p.variants.length > 1 ? `, ${p.variants.length} sizes` : p.variants[0] ? `, ${p.variants[0].size_ml} ml` : ''}</p>
        <div className="flex items-center justify-between"><span className="text-sm font-medium">{p.variants.length > 1 ? 'From ' : ''}{formatTk(fromPrice(p))}</span><Stars value={p.avg_rating ?? 0} /></div>
      </div>
    </Link>
  );
}
