import Image from 'next/image';

export function ProductImage({ src, alt, sizes = '(min-width:1024px) 25vw, 50vw', priority }: { src?: string; alt: string; sizes?: string; priority?: boolean }) {
  return src ? <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    : <div className="grid h-full w-full place-items-center bg-gradient-to-br from-line to-surface font-display text-4xl text-gold-ink">K</div>;
}