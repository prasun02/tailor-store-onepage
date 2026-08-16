import { describe, expect, it } from 'vitest';
import { builtInDesignCatalog } from '../design-selection/designCatalog';
import { designModelFromSnapshot } from '../design-selection/designSelectionUtils';
import {
  builtInGarmentDesignModels,
  garmentDesignModelByKey,
  garmentDesignModelDefaultEntries,
  getGarmentDesignModels,
} from './garmentDesignModels';

describe('built-in garment design models', () => {
  it('provides the required active models for every supported garment family', () => {
    expect(getGarmentDesignModels('shirt').map((model) => model.modelName)).toEqual([
      'Classic Formal Shirt',
      'Office Full Sleeve Shirt',
      'Casual Open Collar Shirt',
      'Mandarin Collar Shirt',
      'Tuxedo Shirt',
      'Short Sleeve Casual Shirt',
    ]);
    expect(getGarmentDesignModels('suit').map((model) => model.modelName)).toEqual([
      'Business Two Button Suit',
      'Wedding Peak Lapel Suit',
      'Tuxedo Suit',
      'Double Breasted Suit',
    ]);
    expect(getGarmentDesignModels('pant').map((model) => model.modelName)).toEqual([
      'Classic Formal Trouser',
      'Slim Fit Trouser',
      'Pleated Formal Trouser',
    ]);
    expect(getGarmentDesignModels('panjabi').map((model) => model.modelName)).toEqual([
      'Classic Panjabi',
      'Premium Embroidered Panjabi',
      'Modern Short Placket Kurta',
    ]);
  });

  it('maps every default category and option to the existing customization catalog', () => {
    Object.entries(builtInGarmentDesignModels).forEach(([family, models]) => {
      const categories = builtInDesignCatalog[family as keyof typeof builtInDesignCatalog];

      models.forEach((model) => {
        expect(model.thumbnailImage).toMatch(new RegExp(`^/design-assets/${family}/models/[^/]+\\.jpg$`));
        expect(model.previewImage).toBe(model.thumbnailImage);
        expect(model.thumbnailImage).not.toContain('/public/');
        expect(model.measurementProfile).not.toBe('');
        expect(garmentDesignModelByKey(model.modelKey)).toEqual(model);
        expect(garmentDesignModelDefaultEntries(model).length).toBeGreaterThan(0);

        Object.entries(model.defaultSelections).forEach(([categoryKey, optionKeys]) => {
          const category = categories.find((entry) => entry.categoryKey === categoryKey);
          expect(category, `${model.modelName}: ${categoryKey}`).toBeDefined();
          optionKeys.forEach((optionKey) => {
            expect(
              category?.options.some((option) => option.optionKey === optionKey),
              `${model.modelName}: ${categoryKey}.${optionKey}`,
            ).toBe(true);
          });
        });
      });
    });
  });
  it('prefers immutable model metadata saved in an order snapshot', () => {
    expect(
      designModelFromSnapshot({
        modelKey: 'shirt_classic_formal',
        garmentType: 'Shirt',
        designModel: {
          modelKey: 'shirt_classic_formal',
          garmentType: 'shirt',
          modelName: 'Historical Classic Shirt Name',
          description: 'Saved description',
          useCase: 'Saved use case',
          thumbnailImage: '/saved/thumb.jpg',
          previewImage: '/saved/preview.jpg',
          measurementProfile: 'saved_profile',
        },
      }),
    ).toEqual(
      expect.objectContaining({
        modelName: 'Historical Classic Shirt Name',
        description: 'Saved description',
        previewImage: '/saved/preview.jpg',
        measurementProfile: 'saved_profile',
      }),
    );
  });
});
