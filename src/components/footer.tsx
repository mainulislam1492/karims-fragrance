import Link from 'next/link';
export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line print:hidden">
      <div className="wrap flex flex-col gap-3 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} Karim&rsquo;s Fragrance. Pay with bKash or cash on delivery.</p>
        <div className="flex gap-4"><Link href="/products" className="hover:text-ink">Shop</Link><Link href="/about" className="hover:text-ink">About</Link></div>
      </div>
    </footer>
  );
}
