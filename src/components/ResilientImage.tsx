import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackIcon = 'restaurant',
  fallbackLabel = '',
}) => {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#222a3d] to-[#131b2e] text-[#4edea3] ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[20px]">{fallbackIcon}</span>
        {fallbackLabel && (
          <span className="font-mono-tech text-[9px] text-[#bbcabf] uppercase mt-0.5 truncate max-w-full px-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};
