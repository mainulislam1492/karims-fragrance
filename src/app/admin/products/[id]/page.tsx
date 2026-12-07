import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { getCategories } from '@/lib/data';
import ProductForm from '@/components/product-form';
export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { sb } = await requireAdmin();
  const { data: p } = await sb.from('products').select('*, variants:product_variants(*)').eq('id', (await params).id).maybeSingle();
  if (!p) notFound();
  const categories = await getCategories();
  return (<><h1 className="h1 !text-3xl">Edit {p.name}</h1>
    <ProductForm categories={categories} initial={{
      id: p.id, name: p.name, description: p.description ?? '', concentration: p.concentration ?? '', notes: (p.notes ?? []).join(', '),
      category_id: p.category_id ?? '', is_visible: p.is_visible, images: p.images ?? [],
      variants: [...p.variants].sort((a: any, b: any) => a.size_ml - b.size_ml).map((v: any) => ({ id: v.id, size_ml: v.size_ml, price: v.price, stock: v.stock })),
    }} /></>);
}
