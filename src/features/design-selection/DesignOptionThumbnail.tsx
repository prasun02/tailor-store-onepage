import { useState } from 'react';
import { cn } from '../../utils/cn';
import { DesignSvgIcon } from './designIconRegistry';

type DesignOptionThumbnailProps = {
  fallbackSvgIconKey?: string | null;
  svgIconKey?: string | null;
  imageUrl?: string | null;
  fallbackImageUrls?: Array<string | null | undefined>;
  label: string;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  imageClassName?: string;
  imageFit?: 'cover' | 'contain';
};

const warnedMissingImages = new Set<string>();

export function DesignOptionThumbnail({
  fallbackSvgIconKey,
  svgIconKey,
  imageUrl,
  fallbackImageUrls = [],
  label,
  selected = false,
  disabled = false,
  className,
  imageClassName,
  imageFit = 'contain',
}: DesignOptionThumbnailProps) {
  const [brokenImageUrls, setBrokenImageUrls] = useState<string[]>([]);
  const candidateImageUrls = [imageUrl, ...fallbackImageUrls]
    .map((candidate) => candidate?.trim() ?? '')
    .filter((candidate, index, candidates) => Boolean(candidate) && candidates.indexOf(candidate) === index);
  const activeImageUrl = candidateImageUrls.find((candidate) => !brokenImageUrls.includes(candidate)) ?? null;
  const hasBrokenImage = candidateImageUrls.some((candidate) => brokenImageUrls.includes(candidate));
  const fallbackKey = fallbackSvgIconKey ?? svgIconKey;

  function handleImageError(failedImageUrl: string) {
    setBrokenImageUrls((current) => current.includes(failedImageUrl) ? current : [...current, failedImageUrl]);

    if (import.meta.env.DEV && !warnedMissingImages.has(failedImageUrl)) {
      warnedMissingImages.add(failedImageUrl);
      console.warn(`Missing design image: ${failedImageUrl}`);
    }
  }

  return (
    <div
      className={cn(
        'relative flex aspect-[4/3] min-h-28 items-center justify-center overflow-hidden rounded-md border bg-white',
        selected ? 'border-brand-700 ring-2 ring-brand-100' : 'border-brand-200',
        disabled ? 'opacity-50' : null,
        className,
      )}
    >
      {activeImageUrl ? (
        <img
          src={activeImageUrl}
          alt={label}
          className={cn('h-full w-full bg-white', imageFit === 'cover' ? 'object-cover' : 'object-contain', imageClassName)}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => handleImageError(activeImageUrl)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-50 p-3" data-testid="design-option-svg-fallback">
          <DesignSvgIcon svgIconKey={fallbackKey} label={hasBrokenImage ? `${label} fallback preview` : label} className="max-h-28" />
        </div>
      )}
    </div>
  );
}
