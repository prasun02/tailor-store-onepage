import { describe, expect, it } from 'vitest';
import { buildGarmentDesignModelSnapshot } from '../design-selection/designSelectionUtils';
import { garmentDesignModelByKey } from '../design-models/garmentDesignModels';
import type { MeasurementField } from '../measurements/types';
import { validateMeasurementDetails } from './orderFlowValidation';
import { emptyOrderItem, type OrderItemFormValues } from './orderSchemas';

const measurementFields = [
  field('chest', 'Chest'),
  field('wrist', 'Wrist'),
  field('cuff', 'Cuff'),
];

describe('design-aware order measurement validation', () => {
  it('does not require hidden wrist and cuff values for a short-sleeve model', () => {
    expect(
      validateMeasurementDetails({
        items: [itemForModel('shirt_short_sleeve_casual')],
        measurementFields,
      }),
    ).toEqual({});
  });

  it('still requires wrist and cuff values for a full-sleeve model', () => {
    const errors = validateMeasurementDetails({
      items: [itemForModel('shirt_classic_formal')],
      measurementFields,
    });

    expect(errors['items.0.measurementValues.wrist']).toBe('Wrist is required.');
    expect(errors['items.0.measurementValues.cuff']).toBe('Cuff is required.');
  });
});

function itemForModel(modelKey: string): OrderItemFormValues {
  const designModel = garmentDesignModelByKey(modelKey);
  if (!designModel) throw new Error(`Missing model: ${modelKey}`);

  return {
    ...emptyOrderItem(),
    id: `item-${modelKey}`,
    garmentTypeId: 'garment-shirt',
    measurementMode: 'new',
    measurementValues: { chest: 40 },
    designSnapshot: buildGarmentDesignModelSnapshot({ garmentName: 'Shirt', designModel }),
  };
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
