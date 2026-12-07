export type Variant = { id: string; product_id: string; size_ml: number; price: number; stock: number };
export type Product = {
  id: string; name: string; slug: string; description: string | null; brand: string; concentration: string | null;
  notes: string[]; images: string[]; is_visible: boolean; category_id: string | null; created_at: string;
  category?: { name: string; slug: string } | null; variants: Variant[]; avg_rating?: number; review_count?: number;
};
export type Profile = { id: string; full_name: string; phone: string | null; avatar_url: string | null; role: 'customer' | 'admin' };
export type FormState = { error?: string; success?: string } | undefined;
export const ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'] as const;
