import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import {
  buildGarmentDesignModelSnapshot,
  styleValuesFromDesignSnapshot,
} from '../features/design-selection/designSelectionUtils';
import { garmentDesignModelByKey } from '../features/design-models/garmentDesignModels';
import type { GarmentType } from '../features/measurements/types';
import { emptyOrderItem, emptyOrderWizardValues, type OrderItemFormValues } from '../features/orders/orderSchemas';
import {
  DesignSelectionStep,
  FinalPreviewStep,
  GarmentDesignModelStep,
  GarmentDesignStep,
} from './NewOrderPage';

const garments: GarmentType[] = [
  garment('garment-shirt', 'Shirt', 'SHIRT', 1),
  garment('garment-suit', 'Suit', 'SUIT', 2),
];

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

function itemFor(garmentTypeId: string, patch: Partial<OrderItemFormValues> = {}): OrderItemFormValues {
  return {
    ...emptyOrderItem(),
    id: 'item-1',
    garmentTypeId,
    quantity: 1,
    unitPrice: 1200,
    ...patch,
  };
}

describe('new order garment design model flow', () => {
  it('keeps garment selection in the combined garment and design-model section', () => {
    render(
      <MemoryRouter>
        <GarmentDesignStep
          items={[itemFor('garment-shirt')]}
          garments={garments}
          defaultUnit="inch"
          errors={{}}
          onAddItem={vi.fn()}
          onRemoveItem={vi.fn()}
          onUpdateItem={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText(/select garment item/i)).toHaveValue('garment-shirt');
    expect(screen.getByRole('button', { name: /add garment/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /choose design model/i })).not.toBeInTheDocument();
  });
  it('shows only shirt model cards for a shirt item', () => {
    render(
      <GarmentDesignModelStep
        items={[itemFor('garment-shirt')]}
        garments={garments}
        errors={{}}
        onChooseModel={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Classic Formal Shirt' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Short Sleeve Casual Shirt' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Business Two Button Suit' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^select$/i })).toHaveLength(6);
  });

  it('shows only suit model cards for a suit item', () => {
    render(
      <GarmentDesignModelStep
        items={[itemFor('garment-suit')]}
        garments={garments}
        errors={{}}
        onChooseModel={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Business Two Button Suit' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Double Breasted Suit' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Classic Formal Shirt' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^select$/i })).toHaveLength(4);
  });

  it('applies model defaults and lets the user customize them afterward', async () => {
    const user = userEvent.setup();
    const model = garmentDesignModelByKey('shirt_classic_formal');
    if (!model) throw new Error('Expected Classic Formal Shirt model.');

    const designSnapshot = buildGarmentDesignModelSnapshot({ garmentName: 'Shirt', designModel: model });
    const item = itemFor('garment-shirt', {
      designSnapshot,
      styleValues: styleValuesFromDesignSnapshot(designSnapshot),
    });
    const onUpdateItem = vi.fn();

    render(
      <MemoryRouter>
        <DesignSelectionStep
          items={[item]}
          garments={garments}
          errors={{}}
          onUpdateItem={onUpdateItem}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Selected Design Model')).toBeInTheDocument();
    expect(screen.getByText('Default Style Applied')).toBeInTheDocument();
    expect(screen.getByText(/Default style selections applied from Classic Formal Shirt/)).toBeInTheDocument();
    expect(screen.getAllByText('Classic Formal Shirt').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: /customize design details/i }));
    const dialog = screen.getByRole('dialog', { name: /customize design details/i });
    const sheet = within(dialog);

    expect(sheet.getByText(/Default style selections applied from Classic Formal Shirt/i)).toBeInTheDocument();
    expect(sheet.getByRole('button', { name: /^selected spread$/i })).toHaveAttribute('aria-pressed', 'true');
    expect(sheet.getByRole('button', { name: /^selected single round$/i })).toHaveAttribute('aria-pressed', 'true');
    expect(sheet.getByRole('button', { name: /^selected full sleeve$/i })).toHaveAttribute('aria-pressed', 'true');

    await user.click(sheet.getByRole('button', { name: /^select button down$/i }));
    await user.click(sheet.getByRole('button', { name: /save selection/i }));

    expect(onUpdateItem).toHaveBeenCalledWith(
      'item-1',
      expect.objectContaining({
        designSnapshot: expect.objectContaining({
          modelKey: 'shirt_classic_formal',
          modelName: 'Classic Formal Shirt',
          categories: expect.arrayContaining([
            expect.objectContaining({
              categoryKey: 'collar_type',
              selectedOptions: [expect.objectContaining({ optionKey: 'button_down' })],
            }),
          ]),
        }),
      }),
    );
  });
  it('shows the selected model name and full garment visual in final preview', () => {
    const model = garmentDesignModelByKey('shirt_classic_formal');
    if (!model) throw new Error('Expected Classic Formal Shirt model.');

    const designSnapshot = buildGarmentDesignModelSnapshot({ garmentName: 'Shirt', designModel: model });
    const item = itemFor('garment-shirt', {
      designSnapshot,
      measurementMode: 'new',
      measurementValues: { chest: 40, shirt_length: 29 },
      quantity: 1,
      unitPrice: 1500,
    });
    const values = {
      ...emptyOrderWizardValues(),
      orderDate: '2026-07-27',
      deliveryDate: '2026-08-03',
      items: [item],
    };

    render(
      <FinalPreviewStep
        values={values}
        customerDraft={{
          name: 'Nila Akter',
          phone: '01712345678',
          alternativePhone: '',
          email: '',
          address: 'Dhaka',
          notes: '',
        }}
        selectedCustomer={null}
        garments={garments}
        measurements={[]}
        subtotalValue={1500}
        totalValue={1500}
        dueValue={1500}
      />,
    );

    expect(screen.getAllByText('Classic Formal Shirt').length).toBeGreaterThan(0);
    expect(screen.getByText('Garment Design Model: Classic Formal Shirt')).toBeInTheDocument();
    expect(screen.getByAltText('Classic Formal Shirt full garment design')).toHaveAttribute(
      'src',
      '/design-assets/shirt/models/classic-formal-shirt.jpg',
    );
    expect(screen.getAllByText('Chest').length).toBeGreaterThan(0);
  });
});
