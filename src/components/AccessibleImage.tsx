import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface AccessibleImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function AccessibleImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel = 'Montgomery County, Maryland',
}: AccessibleImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 p-6 text-center surface-subtle border border-hairline ${className}`}
      >
        <Landmark className="w-8 h-8 accent-text" aria-hidden="true" />
        <span className="text-sm font-medium text-secondary-ink">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="eager"
    />
  );
}
