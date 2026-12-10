// 'use client';
// import { useActionState, useState } from 'react';
// import { placeOrder } from '@/actions/checkout';
// import { Notice, Submit } from './form-bits';
// import { cn, formatTk } from '@/lib/utils';

// type Line = { name: string; size: number; qty: number; unit: number };

// export default function CheckoutForm({ lines, total, defaults, buy, qty }: { lines: Line[]; total: number; defaults: { name: string; phone: string }; buy?: string; qty?: number }) {
//   const [state, action] = useActionState(placeOrder, undefined);
//   const [method, setMethod] = useState<'bkash' | 'cod'>('bkash');
//   const count = lines.reduce((n, l) => n + l.qty, 0);
//   return (
//     <form action={action} className="grid gap-8 lg:grid-cols-[1fr_380px]">
//       {buy && <><input type="hidden" name="buy" value={buy} /><input type="hidden" name="qty" value={qty} /></>}
//       <div className="space-y-6">
//         <section className="panel space-y-4 p-5">
//           <h2 className="font-display text-xl font-semibold">Delivery details</h2>
//           <div className="grid gap-4 sm:grid-cols-2">
//             <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" className="input" defaultValue={defaults.name} autoComplete="name" required /></div>
//             <div><label className="label" htmlFor="phone">Phone number</label><input id="phone" name="phone" className="input" defaultValue={defaults.phone} inputMode="tel" placeholder="01XXXXXXXXX" autoComplete="tel" required /></div>
//           </div>
//           <div><label className="label" htmlFor="address">Location (street / area)</label><input id="address" name="address" className="input" autoComplete="street-address" required /></div>
//           <div className="grid gap-4 sm:grid-cols-2">
//             <div><label className="label" htmlFor="city">City</label><input id="city" name="city" className="input" autoComplete="address-level2" required /></div>
//             <div><label className="label" htmlFor="note">Note for the seller (optional)</label><input id="note" name="note" className="input" maxLength={300} /></div>
//           </div>
//         </section>
//         <section className="panel space-y-3 p-5">
//           <h2 className="font-display text-xl font-semibold">Payment method</h2>
//           {([['bkash', 'bKash', 'Pay now on your phone. Your order is confirmed after bKash verifies the payment.'], ['cod', 'Cash on delivery', 'Pay in cash when your order arrives.']] as const).map(([v, t, d]) => (
//             <label key={v} className={cn('flex cursor-pointer gap-3 rounded-md border p-4', method === v ? 'border-gold bg-gold/10' : 'border-line')}>
//               <input type="radio" name="method" value={v} checked={method === v} onChange={() => setMethod(v)} className="mt-1 accent-[var(--gold)]" />
//               <span><span className="block font-medium">{t}</span><span className="text-sm text-muted">{d}</span></span>
//             </label>
//           ))}
//           {method === 'cod' && (
//             <div className="space-y-2 rounded-md border border-line p-4 text-sm">
//               <p className="font-medium">Cash on delivery order details</p>
//               <p className="text-muted">Filled in from your selection. The seller re-checks prices before confirming.</p>
//               <div className="overflow-x-auto"><table className="w-full text-left"><thead className="text-muted"><tr><th className="py-1 pr-3 font-normal">Product and size</th><th className="py-1 pr-3 font-normal">Qty</th><th className="py-1 text-right font-normal">Price</th></tr></thead>
//                 <tbody>{lines.map((l, i) => <tr key={i} className="border-t border-line"><td className="py-1.5 pr-3">{l.name}, {l.size} ml</td><td className="pr-3">{l.qty}</td><td className="text-right">{formatTk(l.unit * l.qty)}</td></tr>)}</tbody></table></div>
//               <p className="flex justify-between border-t border-line pt-2 font-medium"><span>{count} item{count > 1 ? 's' : ''} to pay on delivery</span><span>{formatTk(total)}</span></p>
//             </div>
//           )}
//         </section>
//       </div>
//       <aside className="panel h-fit space-y-4 p-5">
//         <h2 className="font-display text-xl font-semibold">Order summary</h2>
//         <ul className="space-y-2 text-sm">{lines.map((l, i) => <li key={i} className="flex justify-between gap-3"><span>{l.name}, {l.size} ml &times; {l.qty}</span><span>{formatTk(l.unit * l.qty)}</span></li>)}</ul>
//         <p className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><span>Total</span><span>{formatTk(total)}</span></p>
//         <Notice state={state} />
//         <Submit>{method === 'bkash' ? 'Pay with bKash' : 'Place order'}</Submit>
//       </aside>
//     </form>
//   );
// }


//updated code : 
'use client';
import { useActionState, useState } from 'react';
import { placeOrder } from '@/actions/checkout';
import { Notice, Submit } from './form-bits';
import { cn, formatTk } from '@/lib/utils';

type Line = { name: string; size: number; qty: number; unit: number };

export default function CheckoutForm({ lines, total, defaults, buy, qty, bkashNumber }: {
  lines: Line[]; total: number; defaults: { name: string; phone: string }; buy?: string; qty?: number; bkashNumber: string;
}) {
  const [state, action] = useActionState(placeOrder, undefined);
  const [method, setMethod] = useState<'bkash' | 'cod'>(bkashNumber ? 'bkash' : 'cod');
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const table = (
    <div className="overflow-x-auto"><table className="w-full text-left"><thead className="text-muted"><tr><th className="py-1 pr-3 font-normal">Product and size</th><th className="py-1 pr-3 font-normal">Qty</th><th className="py-1 text-right font-normal">Price</th></tr></thead>
      <tbody>{lines.map((l, i) => <tr key={i} className="border-t border-line"><td className="py-1.5 pr-3">{l.name}, {l.size} ml</td><td className="pr-3">{l.qty}</td><td className="text-right">{formatTk(l.unit * l.qty)}</td></tr>)}</tbody></table></div>
  );
  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      {buy && <><input type="hidden" name="buy" value={buy} /><input type="hidden" name="qty" value={qty} /></>}
      <div className="space-y-6">
        <section className="panel space-y-4 p-5">
          <h2 className="font-display text-xl font-semibold">Delivery details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" className="input" defaultValue={defaults.name} autoComplete="name" required /></div>
            <div><label className="label" htmlFor="phone">Phone number</label><input id="phone" name="phone" className="input" defaultValue={defaults.phone} inputMode="tel" placeholder="01XXXXXXXXX" autoComplete="tel" required /></div>
          </div>
          <div><label className="label" htmlFor="address">Location (street / area)</label><input id="address" name="address" className="input" autoComplete="street-address" required /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="city">City</label><input id="city" name="city" className="input" autoComplete="address-level2" required /></div>
            <div><label className="label" htmlFor="note">Note for the seller (optional)</label><input id="note" name="note" className="input" maxLength={300} /></div>
          </div>
        </section>
        <section className="panel space-y-3 p-5">
          <h2 className="font-display text-xl font-semibold">Payment method</h2>
          {([['bkash', 'bKash', 'Send the money from your bKash, then enter the transaction ID. The seller confirms your payment.'], ['cod', 'Cash on delivery', 'Pay in cash when your order arrives.']] as const).map(([v, t, d]) => (
            <label key={v} className={cn('flex cursor-pointer gap-3 rounded-md border p-4', method === v ? 'border-gold bg-gold/10' : 'border-line')}>
              <input type="radio" name="method" value={v} checked={method === v} onChange={() => setMethod(v)} className="mt-1 accent-[var(--gold)]" />
              <span><span className="block font-medium">{t}</span><span className="text-sm text-muted">{d}</span></span>
            </label>
          ))}
          {method === 'bkash' && (
            <div className="space-y-4 rounded-md border border-line p-4 text-sm">
              {bkashNumber ? (<>
                <div className="space-y-1">
                  <p className="font-medium">Step 1: send the money</p>
                  <p className="text-muted">Open bKash, choose Send Money, and send exactly <strong className="text-ink">{formatTk(total)}</strong> to <strong className="text-ink">{bkashNumber}</strong>.</p>
                  <p className="font-medium pt-2">Step 2: tell us how you paid</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="label" htmlFor="bkash_number">Your bKash number</label><input id="bkash_number" name="bkash_number" className="input" inputMode="tel" placeholder="01XXXXXXXXX" required /></div>
                  <div><label className="label" htmlFor="bkash_trx_id">Transaction ID</label><input id="bkash_trx_id" name="bkash_trx_id" className="input uppercase" maxLength={12} placeholder="e.g. 8N7A6D5EE7" autoComplete="off" required /></div>
                </div>
                <div className="space-y-2 border-t border-line pt-3"><p className="font-medium">Order details</p>{table}</div>
              </>) : <p className="msg-error">bKash payment isn&rsquo;t available right now. Please choose cash on delivery.</p>}
            </div>
          )}
          {method === 'cod' && (
            <div className="space-y-2 rounded-md border border-line p-4 text-sm">
              <p className="font-medium">Cash on delivery order details</p>
              <p className="text-muted">Filled in from your selection. The seller re-checks prices before confirming.</p>
              {table}
              <p className="flex justify-between border-t border-line pt-2 font-medium"><span>{count} item{count > 1 ? 's' : ''} to pay on delivery</span><span>{formatTk(total)}</span></p>
            </div>
          )}
        </section>
      </div>
      <aside className="panel h-fit space-y-4 p-5">
        <h2 className="font-display text-xl font-semibold">Order summary</h2>
        <ul className="space-y-2 text-sm">{lines.map((l, i) => <li key={i} className="flex justify-between gap-3"><span>{l.name}, {l.size} ml &times; {l.qty}</span><span>{formatTk(l.unit * l.qty)}</span></li>)}</ul>
        <p className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><span>Total</span><span>{formatTk(total)}</span></p>
        <Notice state={state} />
        <Submit>{method === 'bkash' ? 'Submit order and payment details' : 'Place order'}</Submit>
      </aside>
    </form>
  );
}