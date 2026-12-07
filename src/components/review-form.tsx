'use client';
import { useActionState, useState } from 'react';
import { Star } from 'lucide-react';
import { saveReview } from '@/actions/reviews';
import { Notice, Submit } from './form-bits';

export default function ReviewForm({ productId, slug, initial }: { productId: string; slug: string; initial?: { rating: number; comment: string | null } }) {
  const [state, action] = useActionState(saveReview, undefined);
  const [rating, setRating] = useState(initial?.rating ?? 0);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="product_id" value={productId} /><input type="hidden" name="slug" value={slug} /><input type="hidden" name="rating" value={rating} />
      <div role="radiogroup" aria-label="Your rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)}>
            <Star size={26} className={n <= rating ? 'fill-gold text-gold' : 'text-line'} />
          </button>
        ))}
      </div>
      <textarea name="comment" rows={3} maxLength={1000} className="input" placeholder="What did you think of the scent and longevity?" defaultValue={initial?.comment ?? ''} />
      <Notice state={state} />
      <Submit className="btn-gold">{initial ? 'Update review' : 'Post review'}</Submit>
    </form>
  );
}
