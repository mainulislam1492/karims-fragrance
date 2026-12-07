import Link from 'next/link';
import { Suspense } from 'react';
import { fromPrice, getCategories, getProducts } from '@/lib/data';
import ProductCard from '@/components/product-card';
import CatalogFilters from '@/components/catalog-filters';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Shop' };
const PER_PAGE = 12;

export default async function Products({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const [all, categories] = await Promise.all([getProducts(), getCategories()]);
  const q = (sp.q ?? '').toLowerCase();
  let list = all.filter((p) =>
    (!sp.category || p.category?.slug === sp.category) &&
    (!q || [p.name, p.description, p.concentration, p.category?.name, ...p.notes].join(' ').toLowerCase().includes(q)));
  const sort = sp.sort ?? 'newest';
  if (sort === 'price-asc') list.sort((a, b) => fromPrice(a) - fromPrice(b));
  if (sort === 'price-desc') list.sort((a, b) => fromPrice(b) - fromPrice(a));
  if (sort === 'rating') list.sort((a, b) => (b.avg_rating ?? 0) - (a.avg_rating ?? 0) || (b.review_count ?? 0) - (a.review_count ?? 0));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(Math.max(Number(sp.page) || 1, 1), pages);
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (n: number) => { const u = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]); u.set('page', String(n)); return `/products?${u}`; };
  return (
    <div className="wrap space-y-8 py-10">
      <h1 className="h1">The collection</h1>
      <Suspense><CatalogFilters categories={categories} /></Suspense>
      {shown.length === 0 ? (
        <div className="panel p-10 text-center"><p className="text-muted">No perfumes match your search.</p><Link href="/products" className="btn-outline mt-4">Clear filters</Link></div>
      ) : <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">{shown.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      {pages > 1 && (
        <nav className="flex items-center justify-center gap-3" aria-label="Pagination">
          {page > 1 && <Link className="btn-outline" href={href(page - 1)}>Previous</Link>}
          <span className="text-sm text-muted">Page {page} of {pages}</span>
          {page < pages && <Link className="btn-outline" href={href(page + 1)}>Next</Link>}
        </nav>
      )}
    </div>
  );
}
