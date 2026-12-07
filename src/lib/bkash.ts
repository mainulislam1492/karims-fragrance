import 'server-only';
import { SITE } from '@/lib/utils';

const base = () => process.env.BKASH_BASE_URL!;
let cached: { token: string; exp: number } | null = null;

async function token() {
  if (cached && cached.exp > Date.now()) return cached.token;
  const res = await fetch(`${base()}/tokenized/checkout/token/grant`, {
    method: 'POST', cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', username: process.env.BKASH_USERNAME!, password: process.env.BKASH_PASSWORD! },
    body: JSON.stringify({ app_key: process.env.BKASH_APP_KEY, app_secret: process.env.BKASH_APP_SECRET }),
  });
  const j = await res.json();
  if (!j.id_token) throw new Error('bKash authentication failed');
  cached = { token: j.id_token, exp: Date.now() + 50 * 60 * 1000 };
  return cached.token;
}
async function call(path: string, body: object) {
  const res = await fetch(`${base()}/tokenized/checkout/${path}`, {
    method: 'POST', cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: await token(), 'X-APP-Key': process.env.BKASH_APP_KEY! },
    body: JSON.stringify(body),
  });
  return res.json();
}
export async function createPayment(o: { orderId: string; orderNo: string; amount: number; userId: string }) {
  const j = await call('create', {
    mode: '0011', payerReference: o.userId.slice(0, 20), callbackURL: `${SITE}/api/bkash/callback?order=${o.orderId}`,
    amount: o.amount.toFixed(2), currency: 'BDT', intent: 'sale', merchantInvoiceNumber: o.orderNo,
  });
  if (!j.paymentID || !j.bkashURL) throw new Error(j.statusMessage ?? 'Could not start bKash payment');
  return { paymentID: j.paymentID as string, bkashURL: j.bkashURL as string };
}
export const executePayment = (paymentID: string) => call('execute', { paymentID });
export const queryPayment = (paymentID: string) => call('payment/status', { paymentID });
