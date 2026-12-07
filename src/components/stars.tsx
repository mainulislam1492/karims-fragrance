import { Star } from 'lucide-react';
export default function Stars({ value, count, size = 14 }: { value: number; count?: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Rated ${value} out of 5`}>
      <span className="flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= Math.round(value) ? 'fill-gold text-gold' : 'text-line'} />)}</span>
      {count !== undefined && <span className="text-xs text-muted">{count ? `${value.toFixed(1)} (${count})` : 'No reviews yet'}</span>}
    </span>
  );
}
