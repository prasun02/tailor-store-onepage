import { CheckCircle2, Maximize2, X } from 'lucide-react';
import { useState } from 'react';
import { designAssetCandidatesForOption } from './designAssetResolver';
import { DesignOptionThumbnail } from './DesignOptionThumbnail';
import type { GarmentDesignCategory, GarmentDesignOption } from './designSelectionTypes';

type DesignOptionPreviewModalProps = {
  category: GarmentDesignCategory;
  option: GarmentDesignOption;
  selected: boolean;
  onClose: () => void;
  onChoose: () => void;
};

export function DesignOptionPreviewModal({
  category,
  option,
  selected,
  onClose,
  onChoose,
}: DesignOptionPreviewModalProps) {
  const [showLargePreview, setShowLargePreview] = useState(false);
  const imageCandidates = designAssetCandidatesForOption({
    garmentType: option.garmentType,
    categoryKey: option.categoryKey,
    optionKey: option.optionKey,
    preferredPaths: [option.previewImage, option.thumbnailImage, option.imageUrl],
  });

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 p-3 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="design-option-preview-title">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-brand-200 bg-white p-4">
          <div>
            <p className="text-xs font-semibold uppercase text-brand-700">{category.categoryName}</p>
            <h2 id="design-option-preview-title" className="mt-1 text-xl font-semibold text-slate-950">{option.optionName}</h2>
          </div>
          <button type="button" onClick={onClose} title="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
          <div className="relative">
            <DesignOptionThumbnail
              fallbackSvgIconKey={option.fallbackSvgIconKey}
              svgIconKey={option.svgIconKey}
              imageUrl={imageCandidates[0]}
              fallbackImageUrls={imageCandidates.slice(1)}
              label={option.optionName}
              fallbackLabel={`${category.categoryName}: ${option.optionName}`}
              selected={selected}
              className="min-h-72 rounded-lg bg-white sm:min-h-80"
              imageFit="contain"
            />
            <button
              type="button"
              onClick={() => setShowLargePreview(true)}
              aria-label={`Open large image for ${option.optionName}`}
              className="absolute bottom-3 right-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white/95 px-3 text-sm font-semibold text-slate-700 shadow-sm hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-200"
            >
              <Maximize2 aria-hidden="true" className="h-4 w-4" />
              Open large
            </button>
          </div>
          <div className="space-y-3">
            <section className="rounded-lg border border-brand-200 bg-brand-50 p-4">
              <h3 className="text-sm font-semibold text-slate-950">Design detail</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">{option.description}</p>
            </section>
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-950">Category</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">{category.categoryName}</p>
            </section>
            <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-950">Selection rule</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                {category.selectionType === 'multiple'
                  ? 'You can choose more than one option in this category.'
                  : 'Only one option can be selected in this category.'}
              </p>
            </section>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-brand-200 p-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-brand-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-brand-50">
            Close
          </button>
          <button type="button" onClick={onChoose} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">
            <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
            {selected ? 'Keep This Option' : 'Choose This Option'}
          </button>
        </div>
      </div>

      {showLargePreview ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/90 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={`Zoomed image for ${option.optionName}`}>
          <div className="relative flex h-full max-h-[96vh] w-full max-w-7xl items-center justify-center rounded-lg bg-white p-3 shadow-2xl">
            <DesignOptionThumbnail
              fallbackSvgIconKey={option.fallbackSvgIconKey}
              svgIconKey={option.svgIconKey}
              imageUrl={imageCandidates[0]}
              fallbackImageUrls={imageCandidates.slice(1)}
              label={`${option.optionName} large preview`}
              fallbackLabel={`${category.categoryName}: ${option.optionName}`}
              selected={selected}
              className="h-full max-h-[88vh] w-full max-w-6xl rounded-lg border-0"
              imageClassName="max-h-[88vh]"
              imageFit="contain"
            />
            <button
              type="button"
              onClick={() => setShowLargePreview(false)}
              aria-label="Close large image"
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-950/80 text-white shadow-lg hover:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-white"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
