import { cn } from '@/lib/utils';
const tone: Record<string, string> = { Paid: 'text-ok border-ok/40', Confirmed: 'text-ok border-ok/40', Delivered: 'text-ok border-ok/40', Cancelled: 'text-danger border-danger/40', Pending: 'text-gold-ink border-gold/50' };
export default function StatusBadge({ status }: { status: string }) { return <span className={cn('badge', tone[status])}>{status}</span>; }
// export const payLabel = (o: { payment_method: string; payment_status: string }) =>
//   o.payment_method === 'bkash' ? (o.payment_status === 'paid' ? 'bKash, paid' : 'bKash, awaiting payment') : (o.payment_status === 'cod_paid' ? 'Cash on delivery, collected' : 'Cash on delivery, unpaid');

export const payLabel = (o: { payment_method: string; payment_status: string }) =>
  o.payment_method === 'bkash' ? (o.payment_status === 'paid' ? 'bKash, paid' : 'bKash, awaiting verification') : (o.payment_status === 'cod_paid' ? 'Cash on delivery, collected' : 'Cash on delivery, unpaid');