import { useState } from 'react';
import { BRAND_LOGO_URL } from '../data/catalog';

interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`${
          compact ? 'h-8 w-8 p-0.5' : 'h-9 w-9 md:h-10 md:w-10 p-0.5'
        } rounded-lg bg-white flex items-center justify-center shrink-0 overflow-hidden`}
      >
        {!imgFailed ? (
          <img
            src={BRAND_LOGO_URL}
            alt="Logotipo de Go Digital"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain block"
          />
        ) : (
          <svg
            viewBox="0 0 28 24"
            aria-hidden="true"
            className={`${compact ? 'h-5' : 'h-6'} w-auto text-background`}
            fill="none"
          >
            <rect x="2" y="2" width="24" height="20" rx="4" stroke="currentColor" strokeWidth="2.5" />
            <path d="M9 12h6m0 0-2.5-2.5M15 12l-2.5 2.5" stroke="#52525B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span
        className={`font-headline ${
          compact ? 'text-lg' : 'text-lg md:text-xl'
        } font-bold text-on-surface tracking-tight whitespace-nowrap`}
      >
        Go Digital
      </span>
    </span>
  );
}
