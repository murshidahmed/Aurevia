import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  priority = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF9F6] via-[#F2F0EB] to-[#E5E2DC] text-[#111111]/75 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="36"
          height="44"
          viewBox="0 0 36 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-2 text-[#111111]/60"
          aria-hidden="true"
        >
          <rect x="13" y="2" width="10" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <path d="M15 8H21V12H15V8Z" stroke="currentColor" strokeWidth="1.5" />
          <rect x="6" y="12" width="24" height="29" rx="3" stroke="currentColor" strokeWidth="1.5" />
          <rect x="11" y="19" width="14" height="14" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
        </svg>
        <span className="font-display text-xs tracking-wide text-[#111111]/80 line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
