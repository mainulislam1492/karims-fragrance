import { createClient } from '@/lib/supabase/server';
import type { Product } from '@/lib/types';

const SELECT = '*, category:categories(name,slug), variants:product_variants(*)';
function shape(rows: any[], stats: any[]): Product[] {
  const map = new Map(stats.map((s) => [s.product_id, s]));
  return rows.map((p) => ({
    ...p,
    variants: [...(p.variants ?? [])].sort((a, b) => a.size_ml - b.size_ml),
    avg_rating: Number(map.get(p.id)?.avg_rating ?? 0),
    review_count: map.get(p.id)?.review_count ?? 0,
  }));
}
export async function getProducts(): Promise<Product[]> {
  const sb = await createClient();
  const [{ data }, { data: stats }] = await Promise.all([
    sb.from('products').select(SELECT).eq('is_visible', true).order('created_at', { ascending: false }),
    sb.from('product_stats').select('*'),
  ]);
  return shape(data ?? [], stats ?? []);
}
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const sb = await createClient();
  const { data } = await sb.from('products').select(SELECT).eq('slug', slug).eq('is_visible', true).maybeSingle();
  if (!data) return null;
  const { data: stats } = await sb.from('product_stats').select('*').eq('product_id', data.id);
  return shape([data], stats ?? [])[0];
}
export async function getCategories() {
  const sb = await createClient();
  const { data } = await sb.from('categories').select('*').order('sort_order').order('name');
  return data ?? [];
}
export async function getSettings(): Promise<Record<string, string>> {
  const sb = await createClient();
  const { data } = await sb.from('site_settings').select('*');
  return Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
}
export const fromPrice = (p: Product) => (p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : 0);
export const inStock = (p: Product) => p.variants.some((v) => v.stock > 0);
