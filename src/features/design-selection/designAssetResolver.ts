import {
  designAssetFileNameStyles,
  designAssetFolderFor,
  designAssetLegacyStem,
  designAssetOverrideFor,
  designAssetSlug,
} from './designAssetMap';
import type { BuiltInGarmentDesignFamily } from './designSelectionTypes';

export const supportedDesignAssetExtensions = ['jpg', 'png', 'webp', 'jpeg'] as const;

type DesignAssetExtension = (typeof supportedDesignAssetExtensions)[number];

export function designAssetCandidatesForOption({
  garmentType,
  categoryKey,
  optionKey,
  preferredPaths = [],
}: {
  garmentType: BuiltInGarmentDesignFamily;
  categoryKey: string;
  optionKey: string;
  preferredPaths?: Array<string | null | undefined>;
}): string[] {
  const explicitPath = designAssetOverrideFor(garmentType, categoryKey, optionKey);
  const assetFolder = designAssetFolderFor(garmentType, categoryKey);
  const kebabStem = `/design-assets/${garmentType}/${assetFolder}/${designAssetSlug(optionKey)}`;
  const legacyStem = `/design-assets/${garmentType}/${assetFolder}/${designAssetLegacyStem(optionKey)}`;
  const primaryGeneratedStem = designAssetFileNameStyles[garmentType] === 'legacy_underscore' ? legacyStem : kebabStem;
  const preferred = cleanUniquePaths([...preferredPaths, explicitPath]);
  const stems = new Set(preferred.map(withoutExtension).filter(Boolean));
  stems.add(primaryGeneratedStem);
  stems.add(kebabStem);
  stems.add(legacyStem);

  return cleanUniquePaths([
    ...preferred,
    ...Array.from(stems).flatMap((stem) => supportedDesignAssetExtensions.map((extension) => `${stem}.${extension}`)),
  ]);
}

export function primaryDesignAssetPath(
  garmentType: BuiltInGarmentDesignFamily,
  categoryKey: string,
  optionKey: string,
): string | null {
  return designAssetCandidatesForOption({ garmentType, categoryKey, optionKey })[0] ?? null;
}

export function isSupportedDesignAssetPath(path: string): boolean {
  const normalized = normalizePublicPath(path);
  const extension = normalized.split('.').pop()?.toLowerCase() as DesignAssetExtension | undefined;
  return normalized.startsWith('/design-assets/') && Boolean(extension && supportedDesignAssetExtensions.includes(extension));
}

function cleanUniquePaths(paths: Array<string | null | undefined>): string[] {
  return paths
    .map((path) => normalizePublicPath(path ?? ''))
    .filter((path, index, values) => Boolean(path) && isSupportedDesignAssetPath(path) && values.indexOf(path) === index);
}

function normalizePublicPath(path: string): string {
  const normalized = path.trim().replace(/\\/g, '/').replace(/^\/public\//, '/');
  return normalized.startsWith('design-assets/') ? `/${normalized}` : normalized;
}

function withoutExtension(path: string): string {
  return path.replace(/\.(?:jpe?g|png|webp)$/i, '');
}
