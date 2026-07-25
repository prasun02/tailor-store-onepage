import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { builtInDesignCatalog } from './designCatalog';
import { DesignSvgIcon } from './designIconRegistry';
import { fallbackDesignIconKey, hasDesignSvgIcon, registeredDesignIconKeys } from './designIconRegistryMeta';

const requiredIconGroups = {
  shirtCollars: ['shirt_collar_spread', 'shirt_collar_semi_spread', 'shirt_collar_cutaway', 'shirt_collar_button_down', 'shirt_collar_mandarin', 'shirt_collar_club', 'shirt_collar_wing'],
  shirtCuffs: ['shirt_cuff_single_round', 'shirt_cuff_single_angle', 'shirt_cuff_double_round', 'shirt_cuff_double_angle', 'shirt_cuff_french', 'shirt_cuff_convertible'],
  shirtPockets: ['shirt_pocket_none', 'shirt_pocket_patch_rounded', 'shirt_pocket_patch_angled', 'shirt_pocket_chest_flap', 'shirt_pocket_hidden'],
  suitLapels: ['suit_lapel_notch', 'suit_lapel_peak', 'suit_lapel_shawl', 'suit_lapel_slim_notch', 'suit_lapel_wide_peak', 'suit_lapel_wide_curved_peak'],
  pantPockets: ['pant_front_pocket_slash', 'pant_front_pocket_slanted', 'pant_back_pocket_single_welt', 'pant_back_pocket_double_welt', 'pant_back_pocket_button_through', 'pant_back_pocket_flap', 'pant_back_pocket_none'],
  panjabiPlackets: ['panjabi_placket_hidden', 'panjabi_placket_short', 'panjabi_placket_half', 'panjabi_placket_full'],
};

const svgSignatureAttributes = ['d', 'cx', 'cy', 'r', 'x', 'y', 'width', 'height', 'stroke-width', 'stroke-dasharray', 'opacity'] as const;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('design icon registry', () => {
  it('gives every built-in catalog option an SVG icon key that exists in the registry', () => {
    const catalogOptions = Object.values(builtInDesignCatalog).flatMap((categories) => categories.flatMap((category) => category.options));

    expect(catalogOptions.length).toBeGreaterThan(100);

    catalogOptions.forEach((option) => {
      expect(option.svgIconKey, option.optionName).toMatch(/\S/);
      expect(hasDesignSvgIcon(option.svgIconKey), option.svgIconKey).toBe(true);
      expect(registeredDesignIconKeys.has(option.svgIconKey), option.svgIconKey).toBe(true);
    });
  });


  it('maps core catalog choices to garment-specific SVG icon keys', () => {
    expect(catalogIconKey('shirt', 'Collar Type', 'Spread')).toBe('shirt_collar_spread');
    expect(catalogIconKey('shirt', 'Cuff Type', 'French Cuff')).toBe('shirt_cuff_french');
    expect(catalogIconKey('shirt', 'Pocket Type', 'No Pocket')).toBe('shirt_pocket_none');
    expect(catalogIconKey('suit', 'Lapel Design', 'Notch Lapel')).toBe('suit_lapel_notch');
    expect(catalogIconKey('pant', 'Back Pocket', 'No Pocket')).toBe('pant_back_pocket_none');
    expect(catalogIconKey('panjabi', 'Placket Style', 'Hidden Placket')).toBe('panjabi_placket_hidden');
  });
  it.each(Object.entries(requiredIconGroups))('%s icons render distinct line-art instead of the fallback', (_groupName, iconKeys) => {
    const signatures = iconKeys.map((iconKey) => svgSignatureFor(iconKey));

    iconKeys.forEach((iconKey) => {
      expect(screen.getByRole('img', { name: iconKey })).toHaveAttribute('data-icon-key', iconKey);
      expect(screen.getByRole('img', { name: iconKey })).not.toHaveAttribute('data-icon-key', fallbackDesignIconKey);
    });
    expect(new Set(signatures).size).toBe(iconKeys.length);
  });

  it('falls back only for a missing icon key and logs that key in development', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    render(
      <>
        <DesignSvgIcon svgIconKey="shirt_collar_spread" label="Spread" />
        <DesignSvgIcon svgIconKey="missing_icon_key" label="Missing" />
      </>,
    );

    expect(screen.getByRole('img', { name: 'Spread' })).toHaveAttribute('data-icon-key', 'shirt_collar_spread');
    expect(screen.getByRole('img', { name: 'Missing' })).toHaveAttribute('data-icon-key', fallbackDesignIconKey);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('missing_icon_key'));
  });
});


function catalogIconKey(garmentFamily: keyof typeof builtInDesignCatalog, categoryName: string, optionName: string): string {
  const category = builtInDesignCatalog[garmentFamily].find((entry) => entry.categoryName === categoryName);
  const option = category?.options.find((entry) => entry.optionName === optionName);
  expect(option, `${garmentFamily} ${categoryName} ${optionName}`).toBeDefined();
  return option?.svgIconKey ?? '';
}
function svgSignatureFor(iconKey: string): string {
  const { container } = render(<DesignSvgIcon svgIconKey={iconKey} label={iconKey} />);
  const svg = container.querySelector('svg');
  expect(svg).not.toBeNull();

  return Array.from(svg?.querySelectorAll('path,circle,rect,line,polyline,polygon') ?? [])
    .map((element) => [element.tagName.toLowerCase(), ...svgSignatureAttributes.map((attribute) => element.getAttribute(attribute) ?? '')].join(':'))
    .join('|');
}
