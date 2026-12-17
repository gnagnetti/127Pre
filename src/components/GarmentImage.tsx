import { useState } from 'react';

interface GarmentImageProps {
  src?: string;
  alt: string;
  label?: string;
  code?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  printRole?: 'hero' | 'thumb';
}

export function GarmentImage({
  src,
  alt,
  label,
  code,
  className = '',
  imgClassName = 'w-full h-full object-contain',
  eager = false,
  printRole = 'thumb',
}: GarmentImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#FAF8F4] text-center px-3 py-4 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="w-8 h-8 text-[#B8A27A] mb-2 shrink-0"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M18 7.5C18 5.84315 19.3431 4.5 21 4.5C22.6569 4.5 24 5.84315 24 7.5C24 8.9 23.04 10.08 21.75 10.41L18 11.5M18 11.5L5.5 21.5C4.6 22.2 5.1 23.5 6.25 23.5H29.75C30.9 23.5 31.4 22.2 30.5 21.5L18 11.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10 23.5V29.5H26V23.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="2 2"
          />
        </svg>
        {label && (
          <span className="text-[11px] font-semibold tracking-wide text-[#4A463F] uppercase leading-tight">
            {label}
          </span>
        )}
        {code && (
          <span className="text-[10px] font-mono tabular-nums text-[#8C8478] mt-1">
            {code}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-white ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={eager ? 'eager' : 'lazy'}
        data-print-role={printRole}
        onError={() => setHasError(true)}
        className={imgClassName}
      />
    </div>
  );
}
