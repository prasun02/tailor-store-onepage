import { builtInDesignCatalog } from './designCatalog';
import { garmentDesignModelByKey, type GarmentDesignModel } from '../design-models/garmentDesignModels';
import type {
  BuiltInGarmentDesignFamily,
  DesignSelectionState,
  GarmentDesignCategory,
  SelectedDesignCategorySnapshot,
  SelectedDesignDetailsSnapshot,
  SelectedGarmentDesignModelSnapshot,
} from './designSelectionTypes';

export type DesignSelectionEntry = {
  key: string;
  label: string;
  value: string;
  thumbnailImage?: string | null;
  previewImage?: string | null;
  imageUrl?: string | null;
  fallbackSvgIconKey?: string | null;
};

export function garmentDesignFamilyFromName(garmentName: string | null | undefined): BuiltInGarmentDesignFamily {
  const normalized = normalizeText(garmentName ?? '');

  if (matchesAny(normalized, ['waistcoat', 'coti', 'vest'])) {
    return 'waistcoat';
  }

  if (matchesAny(normalized, ['suit', 'blazer', 'coat', 'safari'])) {
    return 'suit';
  }

  if (matchesAny(normalized, ['shirt'])) {
    return 'shirt';
  }

  if (matchesAny(normalized, ['pant', 'trouser', 'pajama', 'pyjama'])) {
    return 'pant';
  }

  if (matchesAny(normalized, ['panjabi', 'punjabi', 'kurta', 'jubba', 'kabuli', 'sherwani'])) {
    return 'panjabi';
  }

  return 'generic';
}

export function getBuiltInDesignCategories(garmentName: string | null | undefined): GarmentDesignCategory[] {
  const family = garmentDesignFamilyFromName(garmentName);
  return builtInDesignCatalog[family];
}

export function selectionsFromDesignSnapshot(snapshot: unknown): DesignSelectionState {
  const record = recordFromUnknown(snapshot);
  const categoryRecords = categoryRecordsFromSnapshot(record);

  return categoryRecords.reduce<DesignSelectionState>((selection, categoryRecord) => {
    const categoryKey = stringValue(categoryRecord.categoryKey) || stringValue(categoryRecord.category_key);
    if (!categoryKey) return selection;

    const selectedOptions = arrayOfRecords(categoryRecord.selectedOptions ?? categoryRecord.selected_options)
      .map((optionRecord) => stringValue(optionRecord.optionKey) || stringValue(optionRecord.option_key))
      .filter(Boolean);

    if (selectedOptions.length > 0) {
      selection[categoryKey] = selectedOptions;
    }

    return selection;
  }, {});
}

export function buildDesignDetailsSnapshot({
  garmentName,
  categories,
  selections,
  designModel = null,
}: {
  garmentName: string;
  categories: GarmentDesignCategory[];
  selections: DesignSelectionState;
  designModel?: GarmentDesignModel | null;
}): SelectedDesignDetailsSnapshot {
  const garmentFamily = garmentDesignFamilyFromName(garmentName);
  const selectedCategories = categories
    .map((category): SelectedDesignCategorySnapshot | null => {
      const selectedKeys = selections[category.categoryKey] ?? [];
      const selectedOptions = category.options
        .filter((option) => selectedKeys.includes(option.optionKey))
        .sort((left, right) => left.sortOrder - right.sortOrder)
        .map((option) => {
          const thumbnailImage = option.thumbnailImage ?? option.imageUrl ?? null;
          const previewImage = option.previewImage ?? thumbnailImage;
          const fallbackSvgIconKey = option.fallbackSvgIconKey ?? option.svgIconKey;

          return {
            optionKey: option.optionKey,
            optionName: option.optionName,
            description: option.description,
            fallbackSvgIconKey,
            svgIconKey: fallbackSvgIconKey,
            thumbnailImage,
            previewImage,
            imageUrl: thumbnailImage,
          };
        });

      if (selectedOptions.length === 0) {
        return null;
      }

      return {
        categoryKey: category.categoryKey,
        categoryName: category.categoryName,
        selectionType: category.selectionType,
        selectedOptions,
      };
    })
    .filter((category): category is SelectedDesignCategorySnapshot => Boolean(category));
  const summary = designSummaryFromCategories(selectedCategories);
  const modelSnapshot = designModel ? selectedModelSnapshot(designModel) : null;
  const designName = modelSnapshot?.modelName ?? `${garmentName || 'Garment'} Design Details`;
  const designCode = modelSnapshot?.modelKey ?? `BUILT_IN_${garmentFamily.toUpperCase()}_DESIGN`;
  const selectedOptionCount = selectedCategories.reduce((count, category) => count + category.selectedOptions.length, 0);
  const selectionTimestamp = new Date().toISOString();

  return {
    source: 'built_in_catalog',
    garmentType: garmentName || 'Garment',
    garmentFamily,
    designModel: modelSnapshot,
    modelKey: modelSnapshot?.modelKey ?? null,
    modelName: modelSnapshot?.modelName ?? null,
    measurementProfile: modelSnapshot?.measurementProfile ?? null,
    preview_image_url: modelSnapshot?.previewImage ?? null,
    design_name: designName,
    design_code: designCode,
    name: designName,
    code: designCode,
    categories: selectedCategories,
    selectedCategories,
    summary,
    summaryText: summary,
    selectedDesignIconKeys: selectedCategories.flatMap((category) => category.selectedOptions.map((option) => option.fallbackSvgIconKey)),
    selectedCategoryCount: selectedCategories.length,
    selectedOptionCount,
    requiredCategoryCount: requiredDesignCategoryCount(categories),
    selectionTimestamp,
    selection_timestamp: selectionTimestamp,
  };
}

export function buildGarmentDesignModelSnapshot({
  garmentName,
  designModel,
}: {
  garmentName: string;
  designModel: GarmentDesignModel;
}): SelectedDesignDetailsSnapshot {
  return buildDesignDetailsSnapshot({
    garmentName,
    categories: getBuiltInDesignCategories(garmentName),
    selections: designModel.defaultSelections,
    designModel,
  });
}

export function designModelFromSnapshot(snapshot: unknown): GarmentDesignModel | null {
  const record = recordFromUnknown(snapshot);
  const nested = recordFromUnknown(record.designModel ?? record.design_model);
  const catalogModelKey = stringValue(record.modelKey)
    || stringValue(record.model_key)
    || stringValue(nested.modelKey)
    || stringValue(nested.model_key);
  const catalogModel = garmentDesignModelByKey(catalogModelKey);
  const modelKey = stringValue(record.modelKey)
    || stringValue(record.model_key)
    || stringValue(nested.modelKey)
    || stringValue(nested.model_key)
    || catalogModel?.modelKey
    || '';
  const nestedFamily = stringValue(nested.garmentType) || stringValue(nested.garment_type);
  const fallbackFamily = garmentDesignFamilyFromName(stringValue(record.garmentType) || stringValue(record.garment_type));
  const garmentType = isGarmentDesignModelFamily(nestedFamily)
    ? nestedFamily
    : catalogModel?.garmentType ?? (isGarmentDesignModelFamily(fallbackFamily) ? fallbackFamily : null);
  const modelName = stringValue(nested.modelName)
    || stringValue(nested.model_name)
    || stringValue(record.modelName)
    || stringValue(record.model_name)
    || catalogModel?.modelName
    || '';

  if (!modelKey || !modelName || !garmentType) return null;

  const thumbnailImage = stringValue(nested.thumbnailImage)
    || stringValue(nested.thumbnail_image)
    || catalogModel?.thumbnailImage
    || stringValue(record.preview_image_url);
  const previewImage = stringValue(nested.previewImage)
    || stringValue(nested.preview_image)
    || stringValue(record.preview_image_url)
    || catalogModel?.previewImage
    || thumbnailImage;

  return {
    modelKey,
    garmentType,
    modelName,
    description: stringValue(nested.description) || catalogModel?.description || '',
    useCase: stringValue(nested.useCase) || stringValue(nested.use_case) || catalogModel?.useCase || '',
    thumbnailImage,
    previewImage,
    defaultSelections: catalogModel?.defaultSelections ?? selectionsFromDesignSnapshot(record),
    measurementProfile: stringValue(nested.measurementProfile)
      || stringValue(nested.measurement_profile)
      || stringValue(record.measurementProfile)
      || catalogModel?.measurementProfile
      || '',
    isActive: catalogModel?.isActive ?? true,
    sortOrder: catalogModel?.sortOrder ?? 0,
  };
}

export function hasDesignModelSelection(snapshot: unknown): boolean {
  return Boolean(designModelFromSnapshot(snapshot));
}

export function designModelNameFromSnapshot(snapshot: unknown): string | null {
  return designModelFromSnapshot(snapshot)?.modelName ?? null;
}

export function designModelImageFromSnapshot(snapshot: unknown): string | null {
  const model = designModelFromSnapshot(snapshot);
  return model?.previewImage ?? model?.thumbnailImage ?? null;
}

export function designSummaryFromSnapshot(snapshot: unknown, limit = 10): string {
  const record = recordFromUnknown(snapshot);
  const storedSummary = stringValue(record.summary);

  if (storedSummary) {
    return storedSummary;
  }

  const entries = designSelectionEntriesFromSnapshot(record);

  if (entries.length === 0) {
    return 'No design details selected';
  }

  return entries
    .slice(0, limit)
    .map((entry) => entry.value)
    .join(', ');
}

export function designSelectionEntriesFromSnapshot(snapshot: unknown): DesignSelectionEntry[] {
  const record = recordFromUnknown(snapshot);
  const categoryRecords = categoryRecordsFromSnapshot(record);

  return categoryRecords.flatMap((categoryRecord) => {
    const categoryKey = stringValue(categoryRecord.categoryKey) || stringValue(categoryRecord.category_key);
    const categoryName = stringValue(categoryRecord.categoryName) || stringValue(categoryRecord.category_name) || labelFromKey(categoryKey);
    const selectedOptions = arrayOfRecords(categoryRecord.selectedOptions ?? categoryRecord.selected_options);
    const optionNames = selectedOptions
      .map((optionRecord) => stringValue(optionRecord.optionName) || stringValue(optionRecord.option_name))
      .filter(Boolean);
    const firstVisualOption = selectedOptions.find((optionRecord) => Boolean(imageFromOptionRecord(optionRecord))) ?? selectedOptions[0];

    if (!categoryKey || optionNames.length === 0) {
      return [];
    }

    return [{
      key: categoryKey,
      label: categoryName,
      value: optionNames.join(', '),
      thumbnailImage: firstVisualOption ? imageFromOptionRecord(firstVisualOption, 'thumbnail') : null,
      previewImage: firstVisualOption ? imageFromOptionRecord(firstVisualOption, 'preview') : null,
      imageUrl: firstVisualOption ? imageFromOptionRecord(firstVisualOption) : null,
      fallbackSvgIconKey: firstVisualOption ? fallbackIconFromOptionRecord(firstVisualOption) : null,
    }];
  });
}

export function styleValuesFromDesignSnapshot(snapshot: unknown): Record<string, unknown> {
  return designSelectionEntriesFromSnapshot(snapshot).reduce<Record<string, unknown>>((values, entry) => {
    values[entry.key] = entry.value;
    return values;
  }, {});
}

export function hasDesignSelections(snapshot: unknown): boolean {
  return designSelectionEntriesFromSnapshot(snapshot).length > 0;
}

export function selectedDesignCategoryCount(snapshot: unknown): number {
  return designSelectionEntriesFromSnapshot(snapshot).length;
}

export function requiredDesignCategoryCount(categories: GarmentDesignCategory[]): number {
  return categories.filter((category) => category.required).length;
}

export function selectedRequiredDesignCategoryCount(categories: GarmentDesignCategory[], selections: DesignSelectionState): number {
  return categories.filter((category) => category.required && (selections[category.categoryKey]?.length ?? 0) > 0).length;
}

export function designOptionNamesForCategory(snapshot: unknown, categoryKeys: string[]): string[] {
  const requested = new Set(categoryKeys.map(normalizeKey));

  return designSelectionEntriesFromSnapshot(snapshot)
    .filter((entry) => requested.has(normalizeKey(entry.key)))
    .map((entry) => entry.value);
}

function isGarmentDesignModelFamily(value: string): value is GarmentDesignModel['garmentType'] {
  return value === 'shirt' || value === 'suit' || value === 'pant' || value === 'panjabi';
}

function selectedModelSnapshot(model: GarmentDesignModel): SelectedGarmentDesignModelSnapshot {
  return {
    modelKey: model.modelKey,
    garmentType: model.garmentType,
    modelName: model.modelName,
    description: model.description,
    useCase: model.useCase,
    thumbnailImage: model.thumbnailImage,
    previewImage: model.previewImage,
    measurementProfile: model.measurementProfile,
  };
}

function categoryRecordsFromSnapshot(record: Record<string, unknown>): Record<string, unknown>[] {
  const categories = arrayOfRecords(record.categories);

  if (categories.length > 0) {
    return categories;
  }

  return arrayOfRecords(record.selectedCategories ?? record.selected_categories);
}

function designSummaryFromCategories(categories: SelectedDesignCategorySnapshot[]): string {
  const optionNames = categories.flatMap((category) => category.selectedOptions.map((option) => option.optionName));

  if (optionNames.length === 0) {
    return 'No design details selected';
  }

  const visible = optionNames.slice(0, 8);
  const suffix = optionNames.length > visible.length ? `, +${optionNames.length - visible.length} more` : '';
  return `${visible.join(', ')}${suffix}`;
}

function labelFromKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase()) || 'Design Detail';
}

function recordFromUnknown(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  return value as Record<string, unknown>;
}

function arrayOfRecords(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((entry) => {
    const record = recordFromUnknown(entry);
    return Object.keys(record).length > 0 ? [record] : [];
  });
}

function imageFromOptionRecord(record: Record<string, unknown>, mode: 'thumbnail' | 'preview' | 'any' = 'any'): string | null {
  const thumbnailImage = stringValue(record.thumbnailImage) || stringValue(record.thumbnail_image);
  const previewImage = stringValue(record.previewImage) || stringValue(record.preview_image);
  const imageUrl = stringValue(record.imageUrl) || stringValue(record.image_url) || stringValue(record.preview_image_url);

  if (mode === 'thumbnail') return thumbnailImage || imageUrl || previewImage || null;
  if (mode === 'preview') return previewImage || thumbnailImage || imageUrl || null;
  return thumbnailImage || previewImage || imageUrl || null;
}

function fallbackIconFromOptionRecord(record: Record<string, unknown>): string | null {
  return stringValue(record.fallbackSvgIconKey) || stringValue(record.fallback_svg_icon_key) || stringValue(record.svgIconKey) || stringValue(record.svg_icon_key) || null;
}
function stringValue(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function matchesAny(value: string, candidates: string[]): boolean {
  return candidates.some((candidate) => value.includes(candidate));
}
