import { CheckCircle2, Eye, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { GarmentMockup } from '../preview/GarmentMockup';
import { buildPreviewMetadata } from '../preview/previewUtils';
import { cn } from '../../utils/cn';
import {
  garmentDesignModelDefaultEntries,
  garmentDesignModelDefaultSummary,
  type GarmentDesignModel,
} from './garmentDesignModels';

type GarmentDesignModelSelectorProps = {
  garmentName: string;
  models: GarmentDesignModel[];
  selectedModelKey?: string | null;
  onChoose: (model: GarmentDesignModel) => void;
};

export function GarmentDesignModelSelector({
  garmentName,
  models,
  selectedModelKey,
  onChoose,
}: GarmentDesignModelSelectorProps) {
  const [previewModel, setPreviewModel] = useState<GarmentDesignModel | null>(null);

  if (models.length === 0) {
    return (
      <section className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <Sparkles aria-hidden="true" className="mx-auto h-6 w-6 text-brand-700" />
        <h3 className="mt-2 text-base font-semibold text-slate-950">No built-in design models yet</h3>
        <p className="mt-1 text-sm text-slate-600">Continue with category design customization for this garment.</p>
      </section>
    );
  }

  return (
    <>
      <section aria-label={`${garmentName} garment design models`}>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {models.map((model) => {
            const selected = selectedModelKey === model.modelKey;

            return (
              <article
                key={model.modelKey}
                className={cn(
                  'flex min-w-0 flex-col overflow-hidden rounded-sm border bg-white',
                  selected ? 'border-brand-700 ring-1 ring-brand-700' : 'border-slate-300 hover:border-brand-500',
                )}
              >
                <GarmentDesignModelVisual model={model} className="h-52" />
                <div className="flex flex-1 flex-col p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-950">{model.modelName}</h3>
                      <p className="mt-1 text-sm leading-5 text-slate-600">{model.description}</p>
                    </div>
                    {selected ? <CheckCircle2 aria-label="Selected design model" className="h-5 w-5 shrink-0 text-brand-700" /> : null}
                  </div>

                  <div className="mt-2 rounded-sm border border-slate-300 bg-slate-50 p-2">
                    <p className="text-xs font-semibold uppercase text-slate-500">Best use</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{model.useCase}</p>
                  </div>

                  <div className="mt-2 flex-1">
                    <p className="text-xs font-semibold uppercase text-slate-500">Default style</p>
                    <p className="mt-1 text-xs leading-5 text-slate-700">{garmentDesignModelDefaultSummary(model)}</p>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewModel(model)}
                      className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm border border-slate-300 bg-white px-2 text-sm font-semibold text-brand-800 hover:bg-brand-50"
                    >
                      <Eye aria-hidden="true" className="h-4 w-4" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => onChoose(model)}
                      className="inline-flex min-h-9 items-center justify-center rounded-sm bg-brand-700 px-2 text-sm font-semibold text-white hover:bg-brand-800"
                    >
                      {selected ? 'Selected Design' : 'Choose This Design'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {previewModel ? (
        <GarmentDesignModelPreviewModal
          model={previewModel}
          selected={selectedModelKey === previewModel.modelKey}
          onClose={() => setPreviewModel(null)}
          onChoose={() => {
            onChoose(previewModel);
            setPreviewModel(null);
          }}
        />
      ) : null}
    </>
  );
}

export function GarmentDesignModelPreviewModal({
  model,
  selected,
  onClose,
  onChoose,
}: {
  model: GarmentDesignModel;
  selected: boolean;
  onClose: () => void;
  onChoose: () => void;
}) {
  const defaultEntries = garmentDesignModelDefaultEntries(model);

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/75 p-3" role="dialog" aria-modal="true" aria-labelledby="garment-model-preview-title">
      <div className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-lg bg-white shadow-xl">
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 p-4">
          <div>
            <p className="text-xs font-semibold uppercase text-brand-700">Full Design Preview</p>
            <h2 id="garment-model-preview-title" className="mt-1 text-xl font-semibold text-slate-950">{model.modelName}</h2>
            <p className="mt-1 text-sm text-slate-600">{model.useCase}</p>
          </div>
          <button type="button" onClick={onClose} title="Close" className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </header>

        <div className="grid gap-5 p-4 lg:grid-cols-[minmax(18rem,0.9fr)_minmax(0,1.1fr)]">
          <GarmentDesignModelVisual model={model} className="min-h-96 rounded-lg" large />
          <div className="space-y-4">
            <section className="rounded-lg border border-brand-200 bg-brand-50 p-4">
              <h3 className="text-sm font-semibold text-slate-950">Design description</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">{model.description}</p>
            </section>
            <section className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-semibold text-slate-950">Default style categories</h3>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                {defaultEntries.map((entry) => (
                  <div key={entry.categoryKey} className="rounded-md bg-slate-50 px-3 py-2">
                    <dt className="text-xs font-semibold uppercase text-slate-500">{entry.categoryName}</dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-950">{entry.optionNames.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>

        <footer className="flex flex-col gap-2 border-t border-slate-200 p-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Close
          </button>
          <button type="button" onClick={onChoose} className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">
            {selected ? 'Keep This Design' : 'Choose This Design'}
          </button>
        </footer>
      </div>
    </div>
  );
}

export function GarmentDesignModelVisual({
  model,
  className,
  large = false,
}: {
  model: GarmentDesignModel;
  className?: string;
  large?: boolean;
}) {
  const [brokenImage, setBrokenImage] = useState(false);
  const imageUrl = large ? model.previewImage : model.thumbnailImage;

  if (imageUrl && !brokenImage) {
    return (
      <div className={cn('flex items-center justify-center overflow-hidden border-b border-slate-300 bg-white', className)}>
        <img
          src={imageUrl}
          alt={`${model.modelName} full garment design`}
          className="h-full w-full object-contain p-1"
          loading="lazy"
          data-testid="garment-model-image"
          onError={() => {
            setBrokenImage(true);
            if (import.meta.env.DEV) console.warn(`Missing garment design model image: ${imageUrl}`);
          }}
        />
      </div>
    );
  }

  const metadata = buildPreviewMetadata({
    garmentName: model.garmentType,
    designName: model.modelName,
    designImageUrl: null,
    measurementValues: {},
    styleValues: {},
  });

  return (
    <div className={cn('overflow-hidden border-b border-slate-300 bg-slate-50 p-2', className)} data-testid="garment-model-mockup-fallback">
      <GarmentMockup metadata={metadata} compact={!large} />
    </div>
  );
}
