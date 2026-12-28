import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF1F6] via-[#F4F8FB] to-[#DCE7F0] text-[#3A3D42] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="h-9 w-9 text-[#3A6B8C] mb-2.5 opacity-80" strokeWidth={1.5} />
        <span className="text-sm font-medium text-[#2E3238]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
