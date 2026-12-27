import { useState } from 'react';

/** Unsplash resizes on request. Other hosts serve the file they have. */
function sized(src: string, width: number): string {
  const url = new URL(src);
  url.searchParams.delete('h');
  for (const [k, v] of [['w', String(width)], ['q', '70'], ['auto', 'format'], ['fit', 'max']]) url.searchParams.set(k, v);
  return url.href;
}

/** Fills its box. The box keeps its size and a quiet pattern until the photo is there, or if it never comes. */
export function Photo({
  src, alt = '', sizes = '(max-width: 760px) 100vw, 33vw', eager, className = '',
}: { src: string; alt?: string; sizes?: string; eager?: boolean; className?: string }) {
  const [shown, setShown] = useState('');
  const [failed, setFailed] = useState('');
  return (
    <div className={`photo ${className}`}>
      {src && failed !== src && (
        <img
          ref={(el) => { if (el?.complete && el.naturalWidth) setShown(src); }}
          src={src}
          srcSet={src.startsWith('https://images.unsplash.com/')
            ? [480, 800, 1200, 1800].map((w) => `${sized(src, w)} ${w}w`).join(', ')
            : undefined}
          sizes={sizes}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          data-shown={eager || shown === src || undefined}
          onLoad={() => setShown(src)}
          onError={() => setFailed(src)}
        />
      )}
    </div>
  );
}
