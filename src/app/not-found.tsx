import Link from 'next/link';
export default function NotFound() {
  return <div className="wrap py-24 text-center"><h1 className="h1">Page not found</h1><p className="mt-3 text-muted">That page doesn&rsquo;t exist or is no longer available.</p><Link href="/products" className="btn-gold mt-6">Back to the shop</Link></div>;
}
