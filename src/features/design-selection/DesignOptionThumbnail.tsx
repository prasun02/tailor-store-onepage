import { useState } from 'react';
import { cn } from '../../utils/cn';
import { DesignSvgIcon } from './designIconRegistry';

type DesignOptionThumbnailProps = {
  fallbackSvgIconKey?: string | null;
  svgIconKey?: string | null;
  imageUrl?: string | null;
  label: string;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  imageClassName?: string;
  imageFit?: 'cover' | 'contain';
};

export function DesignOptionThumbnail({
  fallbackSvgIconKey,
  svgIconKey,
  imageUrl,
  label,
  selected = false,
  disabled = false,
  className,
  imageClassName,
  imageFit = 'contain',
}: DesignOptionThumbnailProps) {
  const [brokenImageUrl, setBrokenImageUrl] = useState<string | null>(null);
  const normalizedImageUrl = imageUrl?.trim() ?? '';
  const isBroken = Boolean(normalizedImageUrl) && brokenImageUrl === normalizedImageUrl;
  const canShowImage = Boolean(normalizedImageUrl) && !isBroken;
  const fallbackKey = fallbackSvgIconKey ?? svgIconKey;

  return (
    <div
      className={cn(
        'relative flex aspect-[4/3] min-h-28 items-center justify-center overflow-hidden rounded-md border bg-white',
        selected ? 'border-brand-700 ring-2 ring-brand-100' : 'border-brand-200',
        disabled ? 'opacity-50' : null,
        className,
      )}
    >
      {canShowImage ? (
        <img
          src={normalizedImageUrl}
          alt={label}
          className={cn('h-full w-full bg-white', imageFit === 'cover' ? 'object-cover' : 'object-contain', imageClassName)}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setBrokenImageUrl(normalizedImageUrl)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-50 p-3" data-testid="design-option-svg-fallback">
          <DesignSvgIcon svgIconKey={fallbackKey} label={isBroken ? `${label} fallback preview` : label} className="max-h-28" />
        </div>
      )}
    </div>
  );
}
