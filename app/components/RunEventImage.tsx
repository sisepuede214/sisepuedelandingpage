'use client';

import { useState } from 'react';

type RunEventImageProps = {
  src: string;
  alt: string;
  variant: 'hero' | 'thumb';
};

export function RunEventImage({ src, alt, variant }: RunEventImageProps) {
  const [hidden, setHidden] = useState(false);
  if (!src || hidden) return null;

  if (variant === 'thumb') {
    return (
      // Thumbnail is decorative; the run name sits beside it in the same link.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        width={64}
        height={64}
        className="h-16 w-16 shrink-0 object-cover"
        onError={() => setHidden(true)}
      />
    );
  }

  return (
    /* Calendar photos can come from any host, so this stays a plain img. */
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={alt}
      className="mb-6 block h-auto w-full"
      fetchPriority="high"
      onError={() => setHidden(true)}
    />
  );
}
