import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DesignOptionPreviewModal } from './DesignOptionPreviewModal';
import { DesignOptionCard } from './DesignOptionCard';
import { DesignOptionThumbnail } from './DesignOptionThumbnail';
import type { GarmentDesignCategory, GarmentDesignOption } from './designSelectionTypes';

const collarOption: GarmentDesignOption = {
  id: 'collar_type_spread',
  garmentType: 'shirt',
  categoryKey: 'collar_type',
  optionKey: 'spread',
  label: 'Spread',
  optionName: 'Spread',
  description: 'Classic spread collar with balanced opening.',
  fallbackSvgIconKey: 'shirt_collar_spread',
  svgIconKey: 'shirt_collar_spread',
  thumbnailImage: '/design-assets/shirt/collar/spread.jpg',
  previewImage: '/design-assets/shirt/collar/spread-preview.jpg',
  imageUrl: '/design-assets/shirt/collar/spread.jpg',
  sortOrder: 1,
};

const cuffOption: GarmentDesignOption = {
  id: 'cuff_type_french',
  garmentType: 'shirt',
  categoryKey: 'cuff_type',
  optionKey: 'french_cuff',
  label: 'French Cuff',
  optionName: 'French Cuff',
  description: 'French cuff for cuff type.',
  fallbackSvgIconKey: 'shirt_cuff_french',
  svgIconKey: 'shirt_cuff_french',
  thumbnailImage: null,
  previewImage: null,
  imageUrl: null,
  sortOrder: 1,
};

const thumbnailOnlyOption: GarmentDesignOption = {
  ...collarOption,
  id: 'collar_type_thumbnail_only',
  label: 'Thumbnail Only',
  optionName: 'Thumbnail Only',
  previewImage: null,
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
  it('renders the thumbnail image when option.thumbnailImage exists', () => {
    render(
      <DesignOptionCard
        option={collarOption}
        selected={false}
        selectionType="single"
        onSelect={vi.fn()}
        onPreview={vi.fn()}
      />,
    );

    expect(screen.getByRole('img', { name: 'Spread' })).toHaveAttribute('src', '/design-assets/shirt/collar/spread.jpg');
    expect(screen.queryByTestId('design-option-image-fallback')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /select spread/i })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: /preview spread/i })).toBeInTheDocument();
  });

  it('resolves the relevant local category image when snapshot image fields are empty', () => {
    render(
      <DesignOptionCard
        option={cuffOption}
        categoryName="Cuff Type"
        selected={false}
        selectionType="single"
        onSelect={vi.fn()}
        onPreview={vi.fn()}
      />,
    );

    expect(screen.getByRole('img', { name: 'French Cuff' })).toHaveAttribute('src', '/design-assets/shirt/cuff/french-cuff.jpg');
    expect(screen.queryByTestId('design-option-image-fallback')).not.toBeInTheDocument();
  });

  it('shows a clean named fallback when no image candidate exists', () => {
    render(
      <DesignOptionThumbnail
        fallbackSvgIconKey="shirt_cuff_french"
        imageUrl={null}
        label="French Cuff"
        fallbackLabel="Cuff Type: French Cuff"
      />,
    );

    expect(screen.getByTestId('design-option-image-fallback')).toBeInTheDocument();
    expect(screen.getByText('Image not available')).toBeInTheDocument();
    expect(screen.getByText('Cuff Type: French Cuff')).toBeInTheDocument();
  });
  it('shows the clean fallback when an image path is broken without crashing', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    render(
      <DesignOptionThumbnail
        fallbackSvgIconKey="shirt_collar_spread"
        imageUrl="/design-assets/shirt/collar/missing.jpg"
        label="Broken Spread"
      />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'Broken Spread' }));

    expect(screen.getByText('Image not available')).toBeInTheDocument();
    expect(warning).toHaveBeenCalledWith('Missing design option image: /design-assets/shirt/collar/missing.jpg');
    warning.mockRestore();
  });

  it('tries the custom image before rendering the clean fallback', () => {
    render(
      <DesignOptionThumbnail
        fallbackSvgIconKey="shirt_collar_spread"
        imageUrl="/design-assets/shirt/collar/missing-primary.jpg"
        fallbackImageUrls={['https://example.com/custom-spread.jpg']}
        label="Custom Spread"
      />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'Custom Spread' }));

    expect(screen.getByRole('img', { name: 'Custom Spread' })).toHaveAttribute('src', 'https://example.com/custom-spread.jpg');
    expect(screen.queryByTestId('design-option-image-fallback')).not.toBeInTheDocument();

    fireEvent.error(screen.getByRole('img', { name: 'Custom Spread' }));

    expect(screen.getByTestId('design-option-image-fallback')).toBeInTheDocument();
  });
});

describe('DesignOptionPreviewModal', () => {
  it('uses thumbnailImage in the preview modal when previewImage is missing', () => {
    render(
      <DesignOptionPreviewModal
        category={category}
        option={thumbnailOnlyOption}
        selected={false}
        onClose={vi.fn()}
        onChoose={vi.fn()}
      />,
    );

    expect(screen.getByRole('img', { name: 'Thumbnail Only' })).toHaveAttribute('src', '/design-assets/shirt/collar/spread.jpg');
    expect(screen.queryByTestId('design-option-image-fallback')).not.toBeInTheDocument();
  });

  it('uses the relevant local category image in the preview modal when snapshot paths are empty', () => {
    render(
      <DesignOptionPreviewModal
        category={category}
        option={cuffOption}
        selected={false}
        onClose={vi.fn()}
        onChoose={vi.fn()}
      />,
    );

    expect(screen.getByRole('img', { name: 'French Cuff' })).toHaveAttribute('src', '/design-assets/shirt/cuff/french-cuff.jpg');
    expect(screen.queryByTestId('design-option-image-fallback')).not.toBeInTheDocument();
  });

  it('renders option.previewImage in the large preview modal', () => {
    const onClose = vi.fn();
    const onChoose = vi.fn();

    render(
      <DesignOptionPreviewModal
        category={category}
        option={collarOption}
        selected
        onClose={onClose}
        onChoose={onChoose}
      />,
    );

    expect(screen.getByRole('img', { name: 'Spread' })).toHaveAttribute('src', '/design-assets/shirt/collar/spread-preview.jpg');
    expect(screen.getByText('Classic spread collar with balanced opening.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /keep this option/i })).toBeInTheDocument();
  });

  it('opens and closes the zoomed large-image viewer', () => {
    render(
      <DesignOptionPreviewModal
        category={category}
        option={collarOption}
        selected={false}
        onClose={vi.fn()}
        onChoose={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /open large image for spread/i }));
    expect(screen.getByRole('dialog', { name: /zoomed image for spread/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /spread large preview/i })).toHaveAttribute('src', '/design-assets/shirt/collar/spread-preview.jpg');

    fireEvent.click(screen.getByRole('button', { name: /close large image/i }));
    expect(screen.queryByRole('dialog', { name: /zoomed image for spread/i })).not.toBeInTheDocument();
  });
});
