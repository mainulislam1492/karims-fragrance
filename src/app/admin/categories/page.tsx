import { requireAdmin } from '@/lib/auth';
import { deleteCategory, updateCategory } from '@/actions/admin';
import CategoryAdd from '@/components/category-add';

export default async function AdminCategories() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from('categories').select('*').order('sort_order').order('name');
  return (
    <>
      <h1 className="h1 !text-3xl">Categories <span className="text-lg text-muted">{data?.length ?? 0} of 15</span></h1>
      {(data?.length ?? 0) < 15 ? <CategoryAdd /> : <p className="text-sm text-muted">You have reached the 15 category limit. Delete one to add another.</p>}
      <ul className="space-y-3">
        {data?.map((c) => (
          <li key={c.id} className="panel flex flex-wrap items-end gap-3 p-4">
            <form action={updateCategory} className="flex flex-1 flex-wrap items-end gap-3">
              <input type="hidden" name="id" value={c.id} />
              <div className="min-w-40 flex-1"><label className="label" htmlFor={`n-${c.id}`}>Name</label><input id={`n-${c.id}`} name="name" className="input" defaultValue={c.name} /></div>
              <div className="w-24"><label className="label" htmlFor={`o-${c.id}`}>Order</label><input id={`o-${c.id}`} name="sort_order" type="number" className="input" defaultValue={c.sort_order} /></div>
              <button className="btn-outline">Save</button>
            </form>
            <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><button className="btn-danger">Delete</button></form>
          </li>
        ))}
      </ul>
    </>
  );
}
