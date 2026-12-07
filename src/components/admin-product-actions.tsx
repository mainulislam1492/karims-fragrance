'use client';
import { useTransition } from 'react';
import { deleteProduct, toggleVisibility } from '@/actions/admin';
export default function ProductActions({ id, visible }: { id: string; visible: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex gap-2">
      <button className="btn-outline !px-3 !py-1.5" disabled={pending} onClick={() => start(() => toggleVisibility(id, !visible))}>{visible ? 'Hide' : 'Show'}</button>
      <button className="btn-danger !px-3 !py-1.5" disabled={pending} onClick={() => { if (confirm('Delete this product and its sizes? Past orders keep their details.')) start(() => deleteProduct(id)); }}>Delete</button>
    </div>
  );
}
