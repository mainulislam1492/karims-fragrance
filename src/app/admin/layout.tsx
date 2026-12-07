import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
export const metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

const nav = [['/admin', 'Overview'], ['/admin/products', 'Products'], ['/admin/categories', 'Categories'], ['/admin/orders', 'Orders'], ['/admin/about', 'About page']];
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="wrap grid gap-8 py-8 md:grid-cols-[200px_1fr]">
      <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto md:flex-col">
        {nav.map(([href, label]) => <Link key={href} href={href} className="btn-ghost whitespace-nowrap !justify-start">{label}</Link>)}
      </nav>
      <div className="min-w-0 space-y-6">{children}</div>
    </div>
  );
}
