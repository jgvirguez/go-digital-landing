import { useState } from 'react';
import { Camera } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full aspect-[4/3] object-cover block',
  fallbackLabel,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} bg-gradient-to-br from-surface-container-high via-surface-container to-accent-container/40 flex flex-col items-center justify-center gap-3 p-6 text-center`}
      >
        <div className="w-12 h-12 rounded-md bg-accent-container text-on-accent-container border border-outline-variant flex items-center justify-center">
          <Camera className="w-6 h-6" aria-hidden="true" />
        </div>
        <span className="font-label text-sm font-medium text-on-surface-variant max-w-[24ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
