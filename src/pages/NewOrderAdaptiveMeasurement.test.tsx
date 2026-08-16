import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { buildGarmentDesignModelSnapshot } from '../features/design-selection/designSelectionUtils';
import { garmentDesignModelByKey } from '../features/design-models/garmentDesignModels';
import type { GarmentType, MeasurementField } from '../features/measurements/types';
import { emptyOrderItem, type OrderItemFormValues } from '../features/orders/orderSchemas';
import { MeasurementStep } from './NewOrderPage';

const mocks = vi.hoisted(() => ({
  measurementFields: [
    field('shirt-length', 'garment-shirt', 'shirt_length', 'Shirt Length', 1),
    field('sleeve-length', 'garment-shirt', 'sleeve_length', 'Sleeve Length', 2),
    field('wrist', 'garment-shirt', 'wrist', 'Wrist', 3),
    field('cuff', 'garment-shirt', 'cuff', 'Cuff', 4),
    field('jacket-chest', 'garment-suit', 'jacket_chest', 'Jacket Chest', 1),
    field('jacket-length', 'garment-suit', 'jacket_length', 'Jacket Length', 2),
    field('trouser-waist', 'garment-suit', 'trouser_waist', 'Trouser Waist', 3),
    field('inseam', 'garment-suit', 'inseam', 'Inseam', 4),
  ] satisfies MeasurementField[],
}));

vi.mock('../features/shop/shopContext', () => ({
  useShop: () => ({ currentRole: 'owner', currentShopId: 'shop-1' }),
}));

vi.mock('../features/measurements/configurationHooks', () => ({
  useStyleFields: () => ({ data: [], isLoading: false, isError: false, error: null }),
  useMeasurementFields: (_shopId: string, garmentTypeId?: string) => ({
    data: mocks.measurementFields.filter((entry) => !garmentTypeId || entry.garment_type_id === garmentTypeId),
    isLoading: false,
    isError: false,
    error: null,
  }),
}));

const garments: GarmentType[] = [
  garment('garment-shirt', 'Shirt', 'SHIRT', 1),
  garment('garment-suit', 'Suit', 'SUIT', 2),
];

describe('adaptive order measurements', () => {
  it('shows wrist and cuff for a full-sleeve shirt model', () => {
    renderMeasurement(itemForModel('garment-shirt', 'Shirt', 'shirt_classic_formal'));

    expect(screen.getByText('Measurements based on final style')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Classic Formal Shirt' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Sleeve Length/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Wrist/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Cuff/i)).toBeInTheDocument();
  });

  it('hides wrist and cuff for a short-sleeve shirt model', () => {
    renderMeasurement(itemForModel('garment-shirt', 'Shirt', 'shirt_short_sleeve_casual'));

    expect(screen.getByRole('heading', { name: 'Short Sleeve Casual Shirt' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Sleeve Length/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Wrist/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^Cuff/i)).not.toBeInTheDocument();
  });

  it('renders separate jacket and trouser measurement sections for a suit', () => {
    renderMeasurement(itemForModel('garment-suit', 'Suit', 'suit_business_two_button'));

    expect(screen.getByRole('heading', { name: 'Jacket Measurements' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Trouser Measurements' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Jacket Chest/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Trouser Waist/i)).toBeInTheDocument();
  });
});

function renderMeasurement(item: OrderItemFormValues) {
  render(
    <MemoryRouter>
      <MeasurementStep
        customerId="customer-1"
        items={[item]}
        garments={garments}
        measurements={[]}
        defaultUnit="inch"
        errors={{}}
        onUpdateItem={vi.fn()}
      />
    </MemoryRouter>,
  );
}

function itemForModel(garmentTypeId: string, garmentName: string, modelKey: string): OrderItemFormValues {
  const designModel = garmentDesignModelByKey(modelKey);
  if (!designModel) throw new Error(`Missing model: ${modelKey}`);

  return {
    ...emptyOrderItem(),
    id: `item-${modelKey}`,
    garmentTypeId,
    measurementMode: 'new',
    designSnapshot: buildGarmentDesignModelSnapshot({ garmentName, designModel }),
    measurementValues: {},
  };
}

function garment(id: string, name: string, code: string, sortOrder: number): GarmentType {
  return {
    id,
    shop_id: 'shop-1',
    name,
    name_bn: null,
    code,
    description: null,
    sort_order: sortOrder,
    is_active: true,
    created_at: '2026-07-01T00:00:00.000Z',
    updated_at: '2026-07-01T00:00:00.000Z',
    deleted_at: null,
  };
}

function field(
  id: string,
  garmentTypeId: string,
  fieldKey: string,
  label: string,
  sortOrder: number,
): MeasurementField {
  return {
    id,
    shop_id: 'shop-1',
    garment_type_id: garmentTypeId,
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
    sort_order: sortOrder,
    is_active: true,
    created_at: '2026-07-01T00:00:00.000Z',
    updated_at: '2026-07-01T00:00:00.000Z',
    deleted_at: null,
  };
}
