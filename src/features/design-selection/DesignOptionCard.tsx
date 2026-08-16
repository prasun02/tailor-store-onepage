import { Check, Circle, Eye } from 'lucide-react';
import { cn } from '../../utils/cn';
import { designAssetCandidatesForOption } from './designAssetResolver';
import { DesignOptionThumbnail } from './DesignOptionThumbnail';
import type { DesignSelectionType, GarmentDesignOption } from './designSelectionTypes';

type DesignOptionCardProps = {
  option: GarmentDesignOption;
  categoryName?: string;
  selected: boolean;
  selectionType: DesignSelectionType;
  onSelect: (option: GarmentDesignOption) => void;
  onPreview: (option: GarmentDesignOption) => void;
};

export function DesignOptionCard({ option, categoryName, selected, selectionType, onSelect, onPreview }: DesignOptionCardProps) {
  const imageCandidates = designAssetCandidatesForOption({
    garmentType: option.garmentType,
    categoryKey: option.categoryKey,
    optionKey: option.optionKey,
    preferredPaths: [option.thumbnailImage, option.previewImage, option.imageUrl],
  });

  return (
    <article
      className={cn(
        'group relative min-w-[10rem] overflow-hidden rounded-md border bg-white transition sm:min-w-0',
        selected ? 'border-brand-800 bg-brand-50 ring-1 ring-brand-700' : 'border-slate-200 hover:border-brand-600 hover:shadow-sm',
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(option)}
        aria-label={`${selected ? 'Selected' : 'Select'} ${option.optionName}`}
        aria-pressed={selected}
        title={`${selectionType === 'multiple' ? 'Toggle' : 'Select'} ${option.optionName}`}
        className="flex h-full w-full flex-col p-2 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-200"
      >
        <DesignOptionThumbnail
          fallbackSvgIconKey={option.fallbackSvgIconKey}
          svgIconKey={option.svgIconKey}
          imageUrl={imageCandidates[0]}
          fallbackImageUrls={imageCandidates.slice(1)}
          label={option.optionName}
          fallbackLabel={`${categoryName ?? 'Design option'}: ${option.optionName}`}
          selected={selected}
          className="h-20 min-h-20 rounded border-slate-200 sm:h-20 sm:min-h-20"
        />
        <div className="mt-2 flex min-h-10 items-start justify-between gap-1.5">
          <h4 className="line-clamp-2 text-xs font-semibold leading-4 text-slate-950">{option.optionName}</h4>
          <span
            aria-hidden="true"
            className={cn(
              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border',
              selected ? 'border-brand-800 bg-brand-800 text-white' : 'border-slate-300 bg-white text-slate-400',
            )}
          >
            {selected ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : <Circle aria-hidden="true" className="h-2.5 w-2.5" />}
          </span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onPreview(option)}
        aria-label={`Preview ${option.optionName}`}
        title={`Preview ${option.optionName}`}
        className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded bg-white/95 text-slate-600 shadow-sm ring-1 ring-slate-200 hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-200"
      >
        <Eye aria-hidden="true" className="h-4 w-4" />
      </button>
    </article>
  );
}
