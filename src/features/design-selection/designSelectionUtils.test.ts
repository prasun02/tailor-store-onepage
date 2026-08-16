import { describe, expect, it } from 'vitest';
import { buildDesignDetailsSnapshot, designSelectionEntriesFromSnapshot, getBuiltInDesignCategories, garmentDesignFamilyFromName, selectionsFromDesignSnapshot } from './designSelectionUtils';

describe('built-in garment design catalog', () => {
  it('shows suit categories only for suit and blazer garments', () => {
    const categories = getBuiltInDesignCategories('Suit').map((category) => category.categoryName);

    expect(garmentDesignFamilyFromName('Wedding Blazer')).toBe('suit');
    expect(categories).toContain('Lapel Design');
    expect(categories).toContain('Jacket Pocket');
    expect(categories).not.toContain('Collar Type');
  });

  it('shows shirt categories only for shirt garments', () => {
    const categories = getBuiltInDesignCategories('Shirt').map((category) => category.categoryName);

    expect(categories).toContain('Collar Type');
    expect(categories).toContain('Cuff Type');
    expect(categories).toContain('Additional Details');
    expect(categories).not.toContain('Waistband Style');
  });

  it('shows pant categories only for pant and trouser garments', () => {
    const categories = getBuiltInDesignCategories('Trouser Pant').map((category) => category.categoryName);

    expect(categories).toContain('Waistband Style');
    expect(categories).toContain('Fly Type');
    expect(categories).not.toContain('Placket Style');
  });

  it('shows panjabi categories only for panjabi and kurta garments', () => {
    const categories = getBuiltInDesignCategories('Panjabi Kurta').map((category) => category.categoryName);

    expect(categories).toContain('Placket Style');
    expect(categories).toContain('Embroidery / Detailing');
    expect(categories).not.toContain('Trouser Front');
  });

  it('keeps waistcoat distinct and maps every current garment alias to an image-backed family', () => {
    const categories = getBuiltInDesignCategories('Waistcoat');
    const categoryNames = categories.map((category) => category.categoryName);

    expect(garmentDesignFamilyFromName('Waistcoat')).toBe('waistcoat');
    expect(garmentDesignFamilyFromName('Pajama')).toBe('pant');
    expect(garmentDesignFamilyFromName('Sherwani')).toBe('panjabi');
    expect(categoryNames).toEqual([
      'Neckline Style',
      'Front Opening',
      'Pocket Style',
      'Buttoning Style',
      'Back Style',
      'Length Style',
      'Fit Type',
      'Lining Style',
      'Additional Details',
    ]);
    expect(optionFor(categoryFor('Waistcoat', 'Neckline Style'), 'V Neck').thumbnailImage)
      .toBe('/design-assets/waistcoat/neckline-style/v-neck.png');
    expect(getBuiltInDesignCategories('Other').every((category) => category.options.every((option) => Boolean(option.thumbnailImage))))
      .toBe(true);
  });

  it('uses requested local image assets for shirt design options', () => {
    const collar = categoryFor('Shirt', 'Collar Type');

    expect(optionFor(collar, 'Spread')).toEqual(expect.objectContaining({
      thumbnailImage: '/design-assets/shirt/collar/spread.jpg',
      previewImage: '/design-assets/shirt/collar/spread.jpg',
      fallbackSvgIconKey: 'shirt_collar_spread',
    }));
    expect(optionFor(collar, 'Button Down').thumbnailImage).toBe('/design-assets/shirt/collar/button-down.jpg');
    expect(optionFor(collar, 'Club').thumbnailImage).toBe('/design-assets/shirt/collar/club.jpg');
    expect(optionFor(collar, 'Cutaway').thumbnailImage).toBe('/design-assets/shirt/collar/cutaway.jpg');
    expect(optionFor(collar, 'Semi Spread').thumbnailImage).toBe('/design-assets/shirt/collar/semi-spread.jpg');
    expect(optionFor(collar, 'Mandarin').thumbnailImage).toBe('/design-assets/shirt/collar/mandarin.jpg');
    expect(optionFor(collar, 'Wing').thumbnailImage).toBe('/design-assets/shirt/collar/wing.jpg');
    expect(optionFor(collar, 'English Spread').thumbnailImage).toBe('/design-assets/shirt/collar/english_spread.jpg');
    expect(optionFor(collar, 'Tab').thumbnailImage).toBe('/design-assets/shirt/collar/tab.jpg');

    const cuff = categoryFor('Shirt', 'Cuff Type');
    expect(optionFor(cuff, 'Single Round').thumbnailImage).toBe('/design-assets/shirt/cuff/single-round.jpg');
    expect(optionFor(cuff, 'Single Angle').thumbnailImage).toBe('/design-assets/shirt/cuff/single-angle.jpg');
    expect(optionFor(cuff, 'Double Round').thumbnailImage).toBe('/design-assets/shirt/cuff/double-round.jpg');
    expect(optionFor(cuff, 'Double Angle').thumbnailImage).toBe('/design-assets/shirt/cuff/double-angle.jpg');
    expect(optionFor(cuff, 'French Cuff').thumbnailImage).toBe('/design-assets/shirt/cuff/french-cuff.jpg');
    expect(optionFor(cuff, 'Convertible Cuff').thumbnailImage).toBe('/design-assets/shirt/cuff/convertible-cuff.jpg');

    const sleeve = categoryFor('Shirt', 'Sleeve Type');
    expect(optionFor(sleeve, 'Full Sleeve').thumbnailImage).toBe('/design-assets/shirt/sleeve/full-sleeve.jpg');
    expect(optionFor(sleeve, 'Half Sleeve').thumbnailImage).toBe('/design-assets/shirt/sleeve/half-sleeve.jpg');
    expect(optionFor(sleeve, 'Short Sleeve').thumbnailImage).toBe('/design-assets/shirt/sleeve/short-sleeve.jpg');
    expect(optionFor(sleeve, 'Sleeveless').thumbnailImage).toBe('/design-assets/shirt/sleeve/sleeveless.jpg');

    const pocket = categoryFor('Shirt', 'Pocket Type');
    expect(optionFor(pocket, 'No Pocket').thumbnailImage).toBe('/design-assets/shirt/pocket/no-pocket.jpg');
    expect(optionFor(pocket, 'Patch Rounded').thumbnailImage).toBe('/design-assets/shirt/pocket/patch-rounded.jpg');
    expect(optionFor(pocket, 'Patch Angled').thumbnailImage).toBe('/design-assets/shirt/pocket/patch-angled.jpg');
    expect(optionFor(pocket, 'Chest Pocket With Flap').thumbnailImage).toBe('/design-assets/shirt/pocket/chest-pocket-with-flap.jpg');
    expect(optionFor(pocket, 'Hidden Pocket').thumbnailImage).toBe('/design-assets/shirt/pocket/hidden-pocket.jpg');

    for (const category of getBuiltInDesignCategories('Shirt')) {
      for (const option of category.options) {
        expect(option.thumbnailImage).not.toMatch(/^\/?public\//);
        expect(option.previewImage).not.toMatch(/^\/?public\//);
      }
    }
  });

  it('uses local image assets for suit lapel options', () => {
    const lapel = categoryFor('Suit', 'Lapel Design');

    expect(optionFor(lapel, 'Notch Lapel').thumbnailImage).toBe('/design-assets/suit/lapel/notch_lapel.jpg');
    expect(optionFor(lapel, 'Peak Lapel').thumbnailImage).toBe('/design-assets/suit/lapel/peak_lapel.jpg');
    expect(optionFor(lapel, 'Shawl Lapel').fallbackSvgIconKey).toBe('suit_lapel_shawl');
  });

  it('uses local image assets for pant pocket options', () => {
    const frontPocket = categoryFor('Pant', 'Front Pocket');
    const backPocket = categoryFor('Pant', 'Back Pocket');

    expect(optionFor(frontPocket, 'Slash Pocket').thumbnailImage).toBe('/design-assets/pant/front-pocket/slash_pocket.jpg');
    expect(optionFor(frontPocket, 'Slanted Pocket').thumbnailImage).toBe('/design-assets/pant/front-pocket/slanted_pocket.jpg');
    expect(optionFor(backPocket, 'No Pocket').thumbnailImage).toBe('/design-assets/pant/back-pocket/no_pocket.jpg');
  });

  it('uses local image assets for panjabi collar options', () => {
    const collar = categoryFor('Panjabi', 'Collar Type');

    expect(optionFor(collar, 'Band Collar').thumbnailImage).toBe('/design-assets/panjabi/collar/band_collar.jpg');
    expect(optionFor(collar, 'Chinese Collar').thumbnailImage).toBe('/design-assets/panjabi/collar/chinese_collar.jpg');
    expect(optionFor(collar, 'Spread Collar').fallbackSvgIconKey).toBe('panjabi_collar_spread');
  });

  it('saves and reads the selectedCategories snapshot alias with image metadata', () => {
    const categories = getBuiltInDesignCategories('Shirt');
    const snapshot = buildDesignDetailsSnapshot({
      garmentName: 'Shirt',
      categories,
      selections: { collar_type: ['spread'] },
    });

    expect(snapshot.selectedCategories).toEqual(snapshot.categories);
    expect(snapshot.selectedCategories[0]?.selectedOptions[0]).toEqual(expect.objectContaining({
      optionKey: 'spread',
      thumbnailImage: '/design-assets/shirt/collar/spread.jpg',
      previewImage: '/design-assets/shirt/collar/spread.jpg',
      fallbackSvgIconKey: 'shirt_collar_spread',
    }));
    expect(selectionsFromDesignSnapshot({ selectedCategories: snapshot.selectedCategories })).toEqual({ collar_type: ['spread'] });
    expect(designSelectionEntriesFromSnapshot({ selectedCategories: snapshot.selectedCategories })).toEqual([
      expect.objectContaining({
        key: 'collar_type',
        label: 'Collar Type',
        value: 'Spread',
        thumbnailImage: '/design-assets/shirt/collar/spread.jpg',
      }),
    ]);
  });
});

function categoryFor(garmentName: string, categoryName: string) {
  const category = getBuiltInDesignCategories(garmentName).find((entry) => entry.categoryName === categoryName);
  expect(category, `${garmentName} ${categoryName}`).toBeDefined();
  return category!;
}

function optionFor(category: ReturnType<typeof categoryFor>, optionName: string) {
  const option = category.options.find((entry) => entry.optionName === optionName);
  expect(option, `${category.categoryName} ${optionName}`).toBeDefined();
  return option!;
}
