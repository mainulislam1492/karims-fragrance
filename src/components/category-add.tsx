'use client';
import { useActionState } from 'react';
import { createCategory } from '@/actions/admin';
import { Notice, Submit } from './form-bits';
export default function CategoryAdd() {
  const [state, action] = useActionState(createCategory, undefined);
  return (
    <form action={action} className="panel space-y-3 p-5">
      <div className="flex gap-3"><div className="flex-1"><label className="label" htmlFor="name">New category</label><input id="name" name="name" className="input" placeholder="e.g. Musk" required /></div><div className="self-end"><Submit className="btn-gold">Add</Submit></div></div>
      <Notice state={state} />
    </form>
  );
}
