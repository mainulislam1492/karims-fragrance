// 'use server';
// import { redirect } from 'next/navigation';
// import { revalidatePath } from 'next/cache';
// import { z } from 'zod';
// import { requireUser } from '@/lib/auth';
// import { serviceClient } from '@/lib/supabase/admin';
// import { createPayment } from '@/lib/bkash';
// import { reconcileOrder } from '@/lib/payments';
// import type { FormState } from '@/lib/types';

// const schema = z.object({
//   name: z.string().trim().min(2, 'Enter your name').max(80),
//   phone: z.string().trim().regex(/^(?:\+?88)?01[3-9]\d{8}$/, 'Enter a valid Bangladeshi mobile number'),
//   address: z.string().trim().min(6, 'Enter your street or area address').max(300),
//   city: z.string().trim().min(2, 'Enter your city').max(60),
//   note: z.string().trim().max(300).optional(),
//   method: z.enum(['bkash', 'cod'], { message: 'Choose a payment method' }),
// });

// async function startBkash(orderId: string, orderNo: string, total: number, userId: string) {
//   const svc = serviceClient();
//   const pay = await createPayment({ orderId, orderNo, amount: total, userId });
//   await svc.from('bkash_transactions').insert({ order_id: orderId, payment_id: pay.paymentID, amount: total, currency: 'BDT' });
//   return pay.bkashURL;
// }

// export async function placeOrder(_: FormState, fd: FormData): Promise<FormState> {
//   const { sb, user } = await requireUser();
//   const parsed = schema.safeParse(Object.fromEntries(fd));
//   if (!parsed.success) return { error: parsed.error.issues[0].message };

//   // Items come from the DB (cart) or one direct-buy variant. Prices are re-read server-side in create_order.
//   const buy = String(fd.get('buy') ?? '');
//   let items: { variant_id: string; quantity: number }[];
//   const fromCart = !buy;
//   if (buy) items = [{ variant_id: buy, quantity: Math.min(Math.max(Number(fd.get('qty')) || 1, 1), 10) }];
//   else {
//     const { data } = await sb.from('cart_items').select('variant_id,quantity').eq('user_id', user.id);
//     items = data ?? [];
//   }
//   if (!items.length) return { error: 'Your cart is empty.' };

//   const svc = serviceClient();
//   const { data: orderId, error } = await svc.rpc('create_order', {
//     p_user: user.id, p_method: parsed.data.method, p_name: parsed.data.name, p_phone: parsed.data.phone,
//     p_address: parsed.data.address, p_city: parsed.data.city, p_note: parsed.data.note ?? null, p_items: items,
//   });
//   if (error || !orderId) return { error: error?.message.replace(/^.*?: /, '') ?? 'Could not place the order.' };
//   if (fromCart) await sb.from('cart_items').delete().eq('user_id', user.id);
//   revalidatePath('/', 'layout');

//   if (parsed.data.method === 'cod') redirect(`/orders/${orderId}?placed=1`);
//   const { data: o } = await svc.from('orders').select('order_no,total').eq('id', orderId).single();
//   let url: string;
//   try { url = await startBkash(orderId, o!.order_no, o!.total, user.id); }
//   catch { redirect(`/orders/${orderId}?payment=failed`); }
//   redirect(url);
// }

// export async function payAgain(orderId: string) {
//   const { sb, user } = await requireUser();
//   const { data: o } = await sb.from('orders').select('id,order_no,total,payment_method,payment_status,status,expires_at').eq('id', orderId).eq('user_id', user.id).maybeSingle();
//   if (!o || o.payment_method !== 'bkash' || o.payment_status !== 'pending' || o.status !== 'Pending') redirect('/orders');
//   if (await reconcileOrder(o.id)) redirect(`/orders/${o.id}?payment=success`);
//   if (o.expires_at && new Date(o.expires_at) < new Date()) redirect(`/orders/${o.id}`);
//   let url: string;
//   try { url = await startBkash(o.id, o.order_no, o.total, user.id); }
//   catch { redirect(`/orders/${o.id}?payment=failed`); }
//   redirect(url);
// }



//updated code : 
'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/lib/auth';
import { serviceClient } from '@/lib/supabase/admin';
import { rateLimit } from '@/lib/rate-limit';
import type { FormState } from '@/lib/types';

const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;
const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  phone: z.string().trim().regex(BD_PHONE, 'Enter a valid Bangladeshi mobile number'),
  address: z.string().trim().min(6, 'Enter your street or area address').max(300),
  city: z.string().trim().min(2, 'Enter your city').max(60),
  note: z.string().trim().max(300).optional(),
  method: z.enum(['bkash', 'cod'], { message: 'Choose a payment method' }),
  bkash_number: z.string().optional(),
  bkash_trx_id: z.string().optional(),
}).superRefine((d, ctx) => {
  if (d.method !== 'bkash') return;
  if (!BD_PHONE.test((d.bkash_number ?? '').trim()))
    ctx.addIssue({ code: 'custom', path: ['bkash_number'], message: 'Enter the bKash number you sent money from' });
  if (!/^[A-Za-z0-9]{8,12}$/.test((d.bkash_trx_id ?? '').trim()))
    ctx.addIssue({ code: 'custom', path: ['bkash_trx_id'], message: 'Enter the bKash transaction ID (8 to 12 letters and numbers)' });
});

export async function placeOrder(_: FormState, fd: FormData): Promise<FormState> {
  const { sb, user } = await requireUser();
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!rateLimit(`order:${user.id}`, 10, 60 * 60_000)) return { error: 'Too many orders. Please try again later.' };
  const isBkash = parsed.data.method === 'bkash';
  const svc = serviceClient();

  if (isBkash) {
    const { data: s } = await svc.from('site_settings').select('value').eq('key', 'bkash_number').maybeSingle();
    if (!s?.value) return { error: 'bKash payment is not available right now. Please choose cash on delivery.' };
  }

  // Items come from the DB (cart) or one direct-buy variant. Prices are re-read server-side in create_order.
  const buy = String(fd.get('buy') ?? '');
  let items: { variant_id: string; quantity: number }[];
  const fromCart = !buy;
  if (buy) items = [{ variant_id: buy, quantity: Math.min(Math.max(Number(fd.get('qty')) || 1, 1), 10) }];
  else {
    const { data } = await sb.from('cart_items').select('variant_id,quantity').eq('user_id', user.id);
    items = data ?? [];
  }
  if (!items.length) return { error: 'Your cart is empty.' };

  const { data: orderId, error } = await svc.rpc('create_order', {
    p_user: user.id, p_method: parsed.data.method, p_name: parsed.data.name, p_phone: parsed.data.phone,
    p_address: parsed.data.address, p_city: parsed.data.city, p_note: parsed.data.note ?? null, p_items: items,
    p_bkash_number: isBkash ? parsed.data.bkash_number!.trim() : null,
    p_bkash_trx: isBkash ? parsed.data.bkash_trx_id!.trim() : null,
  });
  if (error || !orderId) {
    if (error?.message.includes('orders_bkash_trx_unique')) return { error: 'That transaction ID was already used on another order. Please check it.' };
    return { error: error?.message.replace(/^.*?: /, '') ?? 'Could not place the order.' };
  }
  if (fromCart) await sb.from('cart_items').delete().eq('user_id', user.id);
  revalidatePath('/', 'layout');
  redirect(`/orders/${orderId}?placed=${isBkash ? 'bkash' : 'cod'}`);
}