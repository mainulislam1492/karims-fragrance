import { requireAdmin } from '@/lib/auth';
import { getCategories } from '@/lib/data';
import ProductForm from '@/components/product-form';
export default async function NewProduct() {
  await requireAdmin();
  const categories = await getCategories();
  return (<><h1 className="h1 !text-3xl">Add product</h1>
    <ProductForm categories={categories} initial={{ name: '', description: '', concentration: '', notes: '', category_id: '', is_visible: true, images: [], variants: [] }} /></>);
}
