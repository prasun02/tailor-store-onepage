import manifest from './designAssetMap.json';
import type { BuiltInGarmentDesignFamily } from './designSelectionTypes';

type FileNameStyle = 'kebab' | 'legacy_underscore';

export const designAssetCatalogFamilies = manifest.catalogFamilies as BuiltInGarmentDesignFamily[];
export const designAssetCategoryFolders = manifest.categoryFolders as Record<string, string>;
export const designAssetPathOverrides = manifest.pathOverrides as Record<string, Record<string, string>>;
export const designAssetFileNameStyles = manifest.fileNameStyles as Record<BuiltInGarmentDesignFamily, FileNameStyle>;

export function designAssetFolderFor(garmentType: BuiltInGarmentDesignFamily, categoryKey: string): string {
  return designAssetCategoryFolders[`${garmentType}:${categoryKey}`] ?? designAssetSlug(categoryKey);
}

export function designAssetOverrideFor(
  garmentType: BuiltInGarmentDesignFamily,
  categoryKey: string,
  optionKey: string,
): string | null {
  return designAssetPathOverrides[`${garmentType}:${categoryKey}`]?.[optionKey] ?? null;
}

export function designAssetSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function designAssetLegacyStem(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}
