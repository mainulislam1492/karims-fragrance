'use client';
import { useState } from 'react';
// import { ProductImage } from './product-card';
import { ProductImage } from './product-image';
import { cn } from '@/lib/utils';
export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-lg border border-line bg-surface"><ProductImage src={images[i]} alt={alt} sizes="(min-width:768px) 50vw, 100vw" priority /></div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((src, n) => (
            <button key={src} type="button" onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i}
              className={cn('relative h-16 w-16 shrink-0 overflow-hidden rounded-md border', n === i ? 'border-gold' : 'border-line')}>
              <ProductImage src={src} alt="" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
