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

  it('keeps model cards compact and moves full details into the preview with zoom', () => {
    const model = garmentDesignModelByKey('shirt_classic_formal');
    if (!model) throw new Error('Expected Classic Formal Shirt model.');

    render(
      <GarmentDesignModelSelector
        garmentName="Shirt"
        models={[model]}
        onChoose={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Classic Formal Shirt' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Select' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Preview' })).toBeInTheDocument();
    expect(screen.queryByText(model.description)).not.toBeInTheDocument();
    expect(screen.queryByText(model.useCase)).not.toBeInTheDocument();
    expect(screen.queryByText(/Spread Collar/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));

    expect(screen.getByRole('dialog', { name: /Classic Formal Shirt/i })).toBeInTheDocument();
    expect(screen.getByText(model.description)).toBeInTheDocument();
    expect(screen.getAllByText(model.useCase).length).toBeGreaterThan(0);
    expect(screen.getByText('Default style categories')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Zoom Image' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose This Design' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Zoom Image' }));
    expect(screen.getByRole('dialog', { name: /Zoomed image for Classic Formal Shirt/i })).toBeInTheDocument();
  });
});
