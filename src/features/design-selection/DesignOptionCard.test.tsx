import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DesignOptionPreviewModal } from './DesignOptionPreviewModal';
import { DesignOptionCard } from './DesignOptionCard';
import type { GarmentDesignCategory, GarmentDesignOption } from './designSelectionTypes';

const collarOption: GarmentDesignOption = {
  id: 'collar_type_mandarin',
  categoryKey: 'collar_type',
  optionKey: 'mandarin',
  optionName: 'Mandarin',
  description: 'Mandarin collar for collar type.',
  svgIconKey: 'shirt_collar_mandarin',
  imageUrl: null,
  sortOrder: 1,
};

const cuffOption: GarmentDesignOption = {
  id: 'cuff_type_french',
  categoryKey: 'cuff_type',
  optionKey: 'french_cuff',
  optionName: 'French Cuff',
  description: 'French cuff for cuff type.',
  svgIconKey: 'shirt_cuff_french',
  imageUrl: null,
  sortOrder: 1,
};

const category: GarmentDesignCategory = {
  id: 'shirt_cuff_type',
  garmentType: 'shirt',
  categoryKey: 'cuff_type',
  categoryName: 'Cuff Type',
  description: 'Choose a cuff.',
  selectionType: 'single',
  required: true,
  sortOrder: 1,
  options: [cuffOption],
};

describe('DesignOptionCard', () => {
  it('renders the SVG icon from option.svgIconKey', () => {
    render(
      <DesignOptionCard
        option={collarOption}
        selected={false}
        selectionType="single"
        onSelect={vi.fn()}
        onPreview={vi.fn()}
      />,
    );

    expect(screen.getByRole('img', { name: 'Mandarin' })).toHaveAttribute('data-icon-key', 'shirt_collar_mandarin');
    expect(screen.getByRole('button', { name: /select mandarin/i })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: /preview mandarin/i })).toBeInTheDocument();
  });
});

describe('DesignOptionPreviewModal', () => {
  it('renders the selected option icon enlarged with the same SVG key', () => {
    const onClose = vi.fn();
    const onChoose = vi.fn();

    render(
      <DesignOptionPreviewModal
        category={category}
        option={cuffOption}
        selected
        onClose={onClose}
        onChoose={onChoose}
      />,
    );

    const icon = screen.getByRole('img', { name: 'French Cuff' });
    expect(icon).toHaveAttribute('data-icon-key', 'shirt_cuff_french');
    expect(icon.closest('.min-h-56')).not.toBeNull();
    expect(screen.getByRole('button', { name: /keep this option/i })).toBeInTheDocument();
  });
});
