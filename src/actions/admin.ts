'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { serviceClient } from '@/lib/supabase/admin';
import { checkImage, EXT } from '@/lib/upload';
import { slugify } from '@/lib/utils';
import { ORDER_STATUSES, type FormState } from '@/lib/types';


export async function confirmBkashPayment(fd: FormData) {
  const { sb } = await requireAdmin();
  await sb.rpc('admin_confirm_bkash_payment', { p_order: String(fd.get('id')) });
  revalidatePath('/admin/orders'); revalidatePath('/orders');
}

const variantSchema = z.object({
  id: z.string().uuid().optional().nullable(), size_ml: z.coerce.number().int().min(1).max(1000),
  price: z.coerce.number().int().min(0).max(1_000_000), stock: z.coerce.number().int().min(0).max(100_000),
});

export async function saveProduct(_: FormState, fd: FormData): Promise<FormState> {
  const { sb } = await requireAdmin();
  const p = z.object({
    id: z.string().uuid().optional().or(z.literal('')), name: z.string().trim().min(2, 'Enter a product name').max(120),
    description: z.string().trim().max(4000).optional(), concentration: z.string().trim().max(60).optional(),
    notes: z.string().trim().max(300).optional(), category_id: z.string().uuid().optional().or(z.literal('')),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };

  let variants: z.infer<typeof variantSchema>[];
  try { variants = z.array(variantSchema).min(1, 'Add at least one bottle size').parse(JSON.parse(String(fd.get('variants')))); }
  catch (e) { return { error: e instanceof z.ZodError ? e.issues[0].message : 'Check the bottle sizes.' }; }
  if (new Set(variants.map((v) => v.size_ml)).size !== variants.length) return { error: 'Each bottle size can only appear once.' };

  const svc = serviceClient();
  let images: string[] = [];
  try { images = z.array(z.string().url()).parse(JSON.parse(String(fd.get('keep_images') ?? '[]'))); } catch { /* none */ }
  const files = (fd.getAll('images') as File[]).filter((f) => f.size > 0);
  if (images.length + files.length > 6) return { error: 'A product can have at most 6 images.' };
  for (const f of files) {
    const err = await checkImage(f, 3);
    if (err) return { error: err };
  }
  for (const f of files) {
    const path = `${crypto.randomUUID()}.${EXT[f.type]}`;
    const { error } = await svc.storage.from('products').upload(path, Buffer.from(await f.arrayBuffer()), { contentType: f.type });
    if (error) return { error: 'Image upload failed. Try again.' };
    images.push(svc.storage.from('products').getPublicUrl(path).data.publicUrl);
  }

  const row = {
    name: p.data.name, description: p.data.description || null, concentration: p.data.concentration || null,
    notes: (p.data.notes ?? '').split(',').map((s) => s.trim()).filter(Boolean), category_id: p.data.category_id || null,
    images, is_visible: fd.get('is_visible') === 'on',
  };
  let id = p.data.id || '';
  if (id) {
    const { error } = await sb.from('products').update(row).eq('id', id);
    if (error) return { error: error.message };
  } else {
    const base = slugify(p.data.name) || 'perfume';
    const { count } = await sb.from('products').select('id', { count: 'exact', head: true }).like('slug', `${base}%`);
    const { data, error } = await sb.from('products').insert({ ...row, slug: count ? `${base}-${count + 1}` : base }).select('id').single();
    if (error) return { error: error.message.includes('50') ? 'The catalog is limited to 50 products.' : error.message };
    id = data.id;
  }
  const { data: existing } = await sb.from('product_variants').select('id').eq('product_id', id);
  const keep = new Set(variants.map((v) => v.id).filter(Boolean));
  const remove = (existing ?? []).filter((e) => !keep.has(e.id)).map((e) => e.id);
  if (remove.length) await sb.from('product_variants').delete().in('id', remove);
  for (const v of variants) {
    const vr = { product_id: id, size_ml: v.size_ml, price: v.price, stock: v.stock };
    const { error } = v.id ? await sb.from('product_variants').update(vr).eq('id', v.id) : await sb.from('product_variants').insert(vr);
    if (error) return { error: error.message.includes('unique') ? 'Each bottle size can only appear once.' : error.message };
  }
  revalidatePath('/', 'layout');
  redirect('/admin/products');
}

export async function toggleVisibility(id: string, visible: boolean) {
  const { sb } = await requireAdmin();
  await sb.from('products').update({ is_visible: visible }).eq('id', id);
  revalidatePath('/', 'layout');
}
export async function deleteProduct(id: string) {
  const { sb } = await requireAdmin();
  await sb.from('products').delete().eq('id', id);
  revalidatePath('/', 'layout');
}

export async function createCategory(_: FormState, fd: FormData): Promise<FormState> {
  const { sb } = await requireAdmin();
  const name = z.string().trim().min(2, 'Enter a category name').max(40).safeParse(fd.get('name'));
  if (!name.success) return { error: name.error.issues[0].message };
  const { count } = await sb.from('categories').select('id', { count: 'exact', head: true });
  const { error } = await sb.from('categories').insert({ name: name.data, slug: slugify(name.data), sort_order: (count ?? 0) + 1 });
  if (error) return { error: error.message.includes('15') ? 'You can have at most 15 categories.' : 'That category already exists.' };
  revalidatePath('/', 'layout');
  return { success: 'Category added.' };
}
export async function updateCategory(fd: FormData) {
  const { sb } = await requireAdmin();
  const name = String(fd.get('name') ?? '').trim();
  if (name.length < 2) return;
  await sb.from('categories').update({ name, slug: slugify(name), sort_order: Number(fd.get('sort_order')) || 0 }).eq('id', String(fd.get('id')));
  revalidatePath('/', 'layout');
}
export async function deleteCategory(fd: FormData) {
  const { sb } = await requireAdmin();
  await sb.from('categories').delete().eq('id', String(fd.get('id')));
  revalidatePath('/', 'layout');
}

export async function updateOrderStatus(fd: FormData) {
  const { sb } = await requireAdmin();
  const status = String(fd.get('status'));
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return;
  await sb.rpc('admin_set_order_status', { p_order: String(fd.get('id')), p_status: status });
  revalidatePath('/admin/orders'); revalidatePath('/orders');
}

export async function saveAbout(_: FormState, fd: FormData): Promise<FormState> {
  const { sb } = await requireAdmin();
  // const keys = ['brand_story', 'facebook_url', 'instagram_url', 'whatsapp_url', 'developer_credits'];
  const keys = ['brand_story', 'facebook_url', 'instagram_url', 'whatsapp_url', 'developer_credits', 'bkash_number'];
  for (const k of keys) {
    const v = String(fd.get(k) ?? '').trim().slice(0, 4000);
    if (k.endsWith('_url') && v && !/^https?:\/\//.test(v)) return { error: 'Links must start with https://' };
    await sb.from('site_settings').upsert({ key: k, value: v });
  }
  revalidatePath('/about');
  return { success: 'About page updated.' };
}
