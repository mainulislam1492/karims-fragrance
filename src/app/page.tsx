import Link from 'next/link';
import { getCategories, getProducts } from '@/lib/data';
import ProductCard from '@/components/product-card';
import HeroScene from '@/components/hero-scene';

export const dynamic = 'force-dynamic';

// function Bottle() {
//   return (
//     <svg viewBox="0 0 220 300" className="mx-auto h-full max-h-[420px] w-auto" role="img" aria-label="Illustration of an attar bottle">
//       <defs>
//         <linearGradient id="g" x1="0" x2="1"><stop offset="0" stopColor="var(--gold)" stopOpacity=".55" /><stop offset=".5" stopColor="var(--gold)" /><stop offset="1" stopColor="var(--gold)" stopOpacity=".55" /></linearGradient>
//       </defs>
//       <rect x="92" y="14" width="36" height="34" rx="6" fill="url(#g)" />
//       <rect x="80" y="46" width="60" height="16" rx="4" fill="var(--ink)" opacity=".85" />
//       <path d="M70 62h80c14 0 30 22 30 56v120c0 26-14 40-34 40H74c-20 0-34-14-34-40V118c0-34 16-56 30-56z" fill="none" stroke="var(--gold)" strokeWidth="2.5" />
//       <path d="M52 180h116v58c0 20-10 30-28 30H80c-18 0-28-10-28-30z" fill="url(#g)" opacity=".8" />
//       <circle cx="110" cy="130" r="22" fill="none" stroke="var(--gold)" strokeWidth="1.5" />
//       <text x="110" y="137" textAnchor="middle" fontFamily="var(--font-display)" fontSize="24" fill="var(--gold-ink)">K</text>
//     </svg>
//   );
// }

export default async function Home() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <>
      {/* <section className="border-b border-line">
        <div className="wrap grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
          <div className="space-y-6">
            <h1 className="h1">Be Fragrant Right Now.</h1>
            <p className="max-w-md text-lg text-muted">Oud, attar, woody and floral fragrances in small bottles from 6 ml. Order with bKash or pay when it arrives.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products" className="btn-gold">Shop the collection</Link>
              <Link href="/about" className="btn-outline">Our story</Link>
            </div>
          </div> */}
          <section className="border-b border-line">
  <div className="wrap grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
    <div className="space-y-6">
      <h1 className="h1">
        Be Fragrant{' '}
        <span className="text-[var(--gold-ink)] dark:text-[var(--gold)]">Right Now.</span>
      </h1>
      <p className="max-w-md text-lg text-muted">
        Oud, attar, woody and floral fragrances in small bottles from 6 ml. Order with bKash or pay when it arrives.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/products" className="btn-gold">Shop the collection</Link>
        <Link href="/about" className="btn-outline">Our story</Link>
      </div>
    </div>
           <div className="h-80 md:h-[460px] overflow-visible"><HeroScene /></div>

        </div>
      </section>
      {categories.length > 0 && (
        <section className="wrap py-10">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => <Link key={c.id} href={`/products?category=${c.slug}`} className="btn-outline !rounded-full !py-1.5">{c.name}</Link>)}
          </div>
        </section>
      )}
      <section className="wrap pb-6">
        <div className="mb-6 flex items-end justify-between"><h2 className="h2">New arrivals</h2><Link href="/products" className="text-sm text-gold-ink hover:underline">View all</Link></div>
        {products.length === 0 ? <p className="text-muted">The collection is being prepared. Please check back soon.</p> :
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">{products.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      </section>
    </>
  );
}
