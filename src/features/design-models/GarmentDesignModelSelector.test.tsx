import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GarmentDesignModelSelector } from './GarmentDesignModelSelector';
import { garmentDesignModelByKey } from './garmentDesignModels';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('GarmentDesignModelSelector', () => {
  it('uses the garment mockup fallback when a configured model image is missing', () => {
    const model = garmentDesignModelByKey('shirt_classic_formal');
    if (!model) throw new Error('Expected Classic Formal Shirt model.');
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    render(
      <GarmentDesignModelSelector
        garmentName="Shirt"
        models={[model]}
        onChoose={vi.fn()}
      />,
    );

    fireEvent.error(screen.getByAltText('Classic Formal Shirt full garment design'));

    expect(screen.getByTestId('garment-model-mockup-fallback')).toBeInTheDocument();
    expect(warning).toHaveBeenCalledWith(
      'Missing garment design model image: /design-assets/shirt/models/classic-formal-shirt.jpg',
    );
  });
});
