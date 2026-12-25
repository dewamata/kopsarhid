import React, { useState } from 'react';
import { ImageOff, ShieldAlert } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  variant?: 'hero' | 'card' | 'product';
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  variant = 'card',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    const isHero = variant === 'hero';
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-gutter-sm p-gutter-lg text-center ${
          isHero
            ? 'bg-gradient-to-br from-charcoal-muted via-charcoal to-charcoal-muted text-outline'
            : 'bg-gradient-to-br from-paper via-surface-variant to-paper text-on-surface-variant'
        } ${className}`}
      >
        {isHero ? (
          <ShieldAlert className="w-10 h-10 text-accent" aria-hidden="true" />
        ) : (
          <ImageOff className="w-8 h-8 opacity-60" aria-hidden="true" />
        )}
        <span className="font-label text-label-sm uppercase tracking-wide max-w-xs">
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
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
