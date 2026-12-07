'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';

export default function CatalogFilters({ categories }: { categories: { slug: string; name: string }[] }) {
  const router = useRouter(); const path = usePathname(); const sp = useSearchParams();
  const [q, setQ] = useState(sp.get('q') ?? '');
  const [, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  function push(key: string, value: string) {
    const next = new URLSearchParams(sp.toString());
    value ? next.set(key, value) : next.delete(key);
    next.delete('page');
    start(() => router.replace(`${path}?${next.toString()}`, { scroll: false }));
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_200px_200px]">
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input className="input !pl-9" type="search" placeholder="Search perfumes" aria-label="Search perfumes" value={q}
          onChange={(e) => { setQ(e.target.value); clearTimeout(timer.current); timer.current = setTimeout(() => push('q', e.target.value.trim()), 300); }} />
      </div>
      <select className="input" aria-label="Category" value={sp.get('category') ?? ''} onChange={(e) => push('category', e.target.value)}>
        <option value="">All categories</option>
        {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </select>
      <select className="input" aria-label="Sort by" value={sp.get('sort') ?? 'newest'} onChange={(e) => push('sort', e.target.value)}>
        <option value="newest">Newest</option><option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option><option value="rating">Top rated</option>
      </select>
    </div>
  );
}
