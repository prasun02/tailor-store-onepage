/// <reference types="node" />

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtInDesignCatalog } from './designCatalog';
import {
  designAssetCandidatesForOption,
  isSupportedDesignAssetPath,
  supportedDesignAssetExtensions,
} from './designAssetResolver';

describe('design asset resolver', () => {
  it('normalizes public paths and builds supported multi-format fallbacks in priority order', () => {
    const candidates = designAssetCandidatesForOption({
      garmentType: 'shirt',
      categoryKey: 'collar_type',
      optionKey: 'spread',
      preferredPaths: ['/public/design-assets/shirt/collar/custom.webp'],
    });

    expect(candidates[0]).toBe('/design-assets/shirt/collar/custom.webp');
    supportedDesignAssetExtensions.forEach((extension) => {
      expect(candidates).toContain(`/design-assets/shirt/collar/custom.${extension}`);
    });
    expect(candidates).toContain('/design-assets/shirt/collar/spread.jpg');
    expect(candidates.every(isSupportedDesignAssetPath)).toBe(true);
    expect(isSupportedDesignAssetPath('/design-assets/shirt/collar/spread.gif')).toBe(false);
    expect(isSupportedDesignAssetPath('https://example.com/spread.jpg')).toBe(false);
  });

  it('maps every supported garment category option to an existing local image', () => {
    const families = ['shirt', 'pant', 'suit', 'panjabi', 'waistcoat', 'generic'] as const;
    const options = families.flatMap((garmentType) => builtInDesignCatalog[garmentType]
      .flatMap((category) => category.options.map((option) => ({ garmentType, category, option }))));
    const paths = options.map(({ option }) => option.thumbnailImage);

    expect(options.length).toBeGreaterThanOrEqual(295);
    const duplicatePaths = paths.filter((path, index) => paths.indexOf(path) !== index);
    expect(duplicatePaths).toEqual([]);

    options.forEach(({ garmentType, category, option }) => {
      expect(option.thumbnailImage, `${garmentType}:${category.categoryKey}:${option.optionKey}`).toMatch(
        new RegExp(`^/design-assets/${garmentType}/[a-z0-9-]+/[a-z0-9_-]+\\.(?:jpg|jpeg|png|webp)$`),
      );
      expect(option.previewImage).toBe(option.thumbnailImage);
      expect(option.imageUrl).toBe(option.thumbnailImage);
      expect(option.thumbnailImage).not.toContain('/public/');
    });

    const missingPaths = paths.filter((path) => !existsSync(join(process.cwd(), 'public', path?.replace(/^\//, '') ?? '')));
    expect(missingPaths).toEqual([]);
  });
});