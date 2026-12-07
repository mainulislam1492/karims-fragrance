'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

async function ctx() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  return { sb, user };
}

export async function addToCart(variantId: string, quantity: number) {
  const { sb, user } = await ctx();
  if (!user) return { error: 'login' as const };
  const qty = Math.min(Math.max(Math.floor(quantity) || 1, 1), 10);
  const { data: v } = await sb.from('product_variants').select('id,stock').eq('id', variantId).maybeSingle();
  if (!v || v.stock < 1) return { error: 'This size is out of stock.' };
  const { data: existing } = await sb.from('cart_items').select('quantity').eq('user_id', user.id).eq('variant_id', variantId).maybeSingle();
  const next = Math.min((existing?.quantity ?? 0) + qty, v.stock, 10);
  const { error } = await sb.from('cart_items').upsert({ user_id: user.id, variant_id: variantId, quantity: next }, { onConflict: 'user_id,variant_id' });
  if (error) return { error: error.message };
  revalidatePath('/', 'layout');
  return { ok: true as const };
}

export async function setCartQuantity(itemId: string, quantity: number) {
  const { sb, user } = await ctx();
  if (!user) return;
  const { data: item } = await sb.from('cart_items').select('variant_id').eq('id', itemId).eq('user_id', user.id).maybeSingle();
  if (!item) return;
  const { data: v } = await sb.from('product_variants').select('stock').eq('id', item.variant_id).single();
  const qty = Math.min(Math.max(quantity, 1), 10, v?.stock ?? 1);
  await sb.from('cart_items').update({ quantity: qty }).eq('id', itemId).eq('user_id', user.id);
  revalidatePath('/', 'layout');
}

export async function removeCartItem(itemId: string) {
  const { sb, user } = await ctx();
  if (!user) return;
  await sb.from('cart_items').delete().eq('id', itemId).eq('user_id', user.id);
  revalidatePath('/', 'layout');
}

export async function toggleFavorite(productId: string) {
  const { sb, user } = await ctx();
  if (!user) return { error: 'login' as const };
  const { data: ex } = await sb.from('favorites').select('product_id').eq('user_id', user.id).eq('product_id', productId).maybeSingle();
  if (ex) await sb.from('favorites').delete().eq('user_id', user.id).eq('product_id', productId);
  else await sb.from('favorites').insert({ user_id: user.id, product_id: productId });
  revalidatePath('/favorites');
  return { favorited: !ex };
}

export async function moveFavoriteToCart(productId: string, variantId: string) {
  const r = await addToCart(variantId, 1);
  if ('error' in r) return r;
  const { sb, user } = await ctx();
  if (user) await sb.from('favorites').delete().eq('user_id', user.id).eq('product_id', productId);
  revalidatePath('/favorites');
  return { ok: true as const };
}
