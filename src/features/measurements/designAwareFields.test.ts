import { describe, expect, it } from 'vitest';
import { buildGarmentDesignModelSnapshot } from '../design-selection/designSelectionUtils';
import { garmentDesignModelByKey } from '../design-models/garmentDesignModels';
import { measurementSectionsForGarment, relevantMeasurementFields } from './designAwareFields';
import type { MeasurementField } from './types';

const shirtFields = [
  field('sleeve_length', 'Sleeve Length'),
  field('wrist', 'Wrist'),
  field('cuff', 'Cuff'),
  field('chest', 'Chest'),
];

describe('design-aware measurement fields', () => {
  it('keeps wrist and cuff for a full-sleeve shirt model', () => {
    const model = requiredModel('shirt_classic_formal');
    const snapshot = buildGarmentDesignModelSnapshot({ garmentName: 'Shirt', designModel: model });

    expect(relevantMeasurementFields(shirtFields, snapshot).map((entry) => entry.field_key)).toEqual([
      'sleeve_length',
      'wrist',
      'cuff',
      'chest',
    ]);
  });

  it('hides wrist and cuff after a short-sleeve model determines the final style', () => {
    const model = requiredModel('shirt_short_sleeve_casual');
    const snapshot = buildGarmentDesignModelSnapshot({ garmentName: 'Shirt', designModel: model });

    expect(relevantMeasurementFields(shirtFields, snapshot).map((entry) => entry.field_key)).toEqual([
      'sleeve_length',
      'chest',
    ]);
  });

  it('keeps cuff and wrist visible when the final style uses a French cuff', () => {
    const snapshot = {
      categories: [
        { categoryKey: 'sleeve_type', categoryName: 'Sleeve Type', selectedOptions: [{ optionName: 'Short Sleeve' }] },
        { categoryKey: 'cuff_type', categoryName: 'Cuff Type', selectedOptions: [{ optionName: 'French Cuff' }] },
      ],
    };

    expect(relevantMeasurementFields(shirtFields, snapshot).map((entry) => entry.field_key)).toEqual([
      'sleeve_length',
      'wrist',
      'cuff',
      'chest',
    ]);
  });

  it('separates suit jacket and trouser measurements', () => {
    const sections = measurementSectionsForGarment('Suit', [
      field('jacket_chest', 'Jacket Chest'),
      field('jacket_length', 'Jacket Length'),
      field('trouser_waist', 'Trouser Waist'),
      field('inseam', 'Inseam'),
    ]);

    expect(sections).toEqual([
      expect.objectContaining({
        title: 'Jacket Measurements',
        fields: expect.arrayContaining([
          expect.objectContaining({ field_key: 'jacket_chest' }),
          expect.objectContaining({ field_key: 'jacket_length' }),
        ]),
      }),
      expect.objectContaining({
        title: 'Trouser Measurements',
        fields: expect.arrayContaining([
          expect.objectContaining({ field_key: 'trouser_waist' }),
          expect.objectContaining({ field_key: 'inseam' }),
        ]),
      }),
    ]);
  });
});

function requiredModel(modelKey: string) {
  const model = garmentDesignModelByKey(modelKey);
  if (!model) throw new Error(`Missing test model: ${modelKey}`);
  return model;
}

function field(fieldKey: string, label: string): MeasurementField {
  return {
    id: `measurement-${fieldKey}`,
    shop_id: 'shop-1',
    garment_type_id: 'garment-shirt',
    label,
    label_bn: null,
    field_key: fieldKey,
    field_type: 'number',
    unit: 'inch',
    placeholder: null,
    help_text: null,
    minimum_value: 0,
    maximum_value: 120,
    step_value: 0.25,
    is_required: true,
    sort_order: 1,
    is_active: true,
    created_at: '2026-07-01T00:00:00.000Z',
    updated_at: '2026-07-01T00:00:00.000Z',
    deleted_at: null,
  };
}
