import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProductBySlug } from '@/lib/data';
import { createClient } from '@/lib/supabase/server';
import { getUserProfile } from '@/lib/auth';
import { dateFmt } from '@/lib/utils';
import Gallery from '@/components/gallery';
import PurchasePanel from '@/components/purchase-panel';
import ReviewForm from '@/components/review-form';
import Stars from '@/components/stars';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: p.name, description: p.description?.slice(0, 150) } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const sb = await createClient();
  const { user, profile } = await getUserProfile();
  const [{ data: reviews }, fav] = await Promise.all([
    sb.from('reviews').select('id,rating,comment,created_at,user_id,profiles(full_name)').eq('product_id', p.id).order('created_at', { ascending: false }),
    user ? sb.from('favorites').select('product_id').eq('user_id', user.id).eq('product_id', p.id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const mine = reviews?.find((r) => r.user_id === user?.id);
  const attrs = [['Brand', p.brand], ['Concentration', p.concentration], ['Category', p.category?.name], ['Scent notes', p.notes.join(', ')]].filter(([, v]) => v);
  return (
    <div className="wrap py-10">
      <nav className="mb-6 text-sm text-muted" aria-label="Breadcrumb"><Link href="/products" className="hover:text-ink">Shop</Link> / {p.name}</nav>
      <div className="grid gap-10 md:grid-cols-2">
        <Gallery images={p.images} alt={p.name} />
        <div className="space-y-6">
          <div className="space-y-2"><h1 className="h1 !text-4xl">{p.name}</h1><Stars value={p.avg_rating ?? 0} count={p.review_count ?? 0} size={16} /></div>
          {p.description && <p className="max-w-prose whitespace-pre-line leading-relaxed text-muted">{p.description}</p>}
          {profile?.role === 'admin' ? <p className="msg-ok">You are signed in as the store owner. Use the dashboard to edit this product.</p>
            : <PurchasePanel productId={p.id} variants={p.variants} favorited={!!fav.data} />}
          <dl className="divide-y divide-line border-y border-line text-sm">
            {attrs.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-right">{v}</dd></div>)}
          </dl>
        </div>
      </div>
      <section className="mt-16 grid gap-10 md:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <h2 className="h2">Customer reviews</h2>
          {!reviews?.length ? <p className="text-muted">No reviews yet. Be the first to share how it wears.</p> :
            <ul className="space-y-5">{reviews.map((r: any) => (
              <li key={r.id} className="border-b border-line pb-5">
                <div className="flex items-center justify-between"><Stars value={r.rating} /><span className="text-xs text-muted">{dateFmt(r.created_at)}</span></div>
                <p className="mt-1 text-sm font-medium">{r.profiles?.full_name || 'Customer'}</p>
                {r.comment && <p className="mt-1 text-sm text-muted">{r.comment}</p>}
              </li>))}</ul>}
        </div>
        {profile?.role !== 'admin' && (
          <div className="panel h-fit space-y-3 p-5">
            <h3 className="font-display text-xl font-semibold">{mine ? 'Edit your review' : 'Write a review'}</h3>
            {user ? <ReviewForm productId={p.id} slug={p.slug} initial={mine} /> : <p className="text-sm text-muted"><Link href={`/login?next=/products/${p.slug}`} className="text-gold-ink underline">Sign in</Link> to rate this perfume.</p>}
          </div>
        )}
      </section>
    </div>
  );
}
