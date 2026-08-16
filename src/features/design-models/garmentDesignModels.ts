import { builtInDesignCatalog } from '../design-selection/designCatalog';
import type { BuiltInGarmentDesignFamily, DesignSelectionState } from '../design-selection/designSelectionTypes';

export type GarmentDesignModelFamily = Exclude<BuiltInGarmentDesignFamily, 'generic' | 'waistcoat'>;

export type GarmentDesignModel = {
  modelKey: string;
  garmentType: GarmentDesignModelFamily;
  modelName: string;
  description: string;
  useCase: string;
  thumbnailImage: string;
  previewImage: string;
  defaultSelections: DesignSelectionState;
  measurementProfile: string;
  isActive: boolean;
  sortOrder: number;
};

export type GarmentDesignModelDefaultEntry = {
  categoryKey: string;
  categoryName: string;
  optionNames: string[];
};

const shirtModels: GarmentDesignModel[] = [
  model('shirt_classic_formal', 'shirt', 'Classic Formal Shirt', 'Clean formal shirt for office and business use.', 'Office, corporate, formal meeting', 'classic-formal-shirt.jpg', {
    collar_type: ['spread'],
    cuff_type: ['single_round'],
    sleeve_type: ['full_sleeve'],
    pocket_type: ['no_pocket'],
    placket_style: ['french_placket'],
    back_pleat: ['box_pleat'],
    fit_type: ['tailored_fit'],
  }, 'shirt_full_sleeve_formal', 1),
  model('shirt_office_full_sleeve', 'shirt', 'Office Full Sleeve Shirt', 'Dependable full sleeve shirt with classic office styling.', 'Daily office, client meeting, business casual', 'office-full-sleeve-shirt.jpg', {
    collar_type: ['semi_spread'],
    cuff_type: ['single_angle'],
    sleeve_type: ['full_sleeve'],
    pocket_type: ['patch_rounded'],
    placket_style: ['front_placket'],
    back_pleat: ['side_pleat'],
    fit_type: ['classic_fit'],
  }, 'shirt_full_sleeve_office', 2),
  model('shirt_casual_open_collar', 'shirt', 'Casual Open Collar Shirt', 'Relaxed shirt with an open collar profile and casual pocket.', 'Weekend, smart casual, travel', 'casual-open-collar-shirt.jpg', {
    collar_type: ['open_collar'],
    cuff_type: ['single_round'],
    sleeve_type: ['full_sleeve'],
    pocket_type: ['patch_angled'],
    placket_style: ['front_placket'],
    back_pleat: ['no_pleat'],
    fit_type: ['relaxed_fit'],
  }, 'shirt_full_sleeve_casual', 3),
  model('shirt_mandarin_collar', 'shirt', 'Mandarin Collar Shirt', 'Modern slim shirt with a clean band-style collar and concealed front.', 'Festive casual, dinner, contemporary office', 'mandarin-collar-shirt.jpg', {
    collar_type: ['mandarin'],
    cuff_type: ['single_round'],
    sleeve_type: ['full_sleeve'],
    pocket_type: ['no_pocket'],
    placket_style: ['hidden_placket'],
    back_pleat: ['no_pleat'],
    fit_type: ['slim_fit'],
  }, 'shirt_full_sleeve_mandarin', 4),
  model('shirt_tuxedo', 'shirt', 'Tuxedo Shirt', 'Formal evening shirt prepared for black-tie styling.', 'Wedding, gala, black-tie event', 'tuxedo-shirt.jpg', {
    collar_type: ['wing'],
    cuff_type: ['french_cuff'],
    sleeve_type: ['full_sleeve'],
    pocket_type: ['no_pocket'],
    placket_style: ['tuxedo_placket'],
    back_pleat: ['no_pleat'],
    fit_type: ['tailored_fit'],
  }, 'shirt_full_sleeve_tuxedo', 5),
  model('shirt_short_sleeve_casual', 'shirt', 'Short Sleeve Casual Shirt', 'Comfortable short sleeve shirt for warm weather and relaxed use.', 'Summer, travel, everyday casual', 'short-sleeve-casual-shirt.jpg', {
    collar_type: ['button_down'],
    cuff_type: ['single_round'],
    sleeve_type: ['short_sleeve'],
    pocket_type: ['patch_rounded'],
    placket_style: ['front_placket'],
    back_pleat: ['no_pleat'],
    fit_type: ['relaxed_fit'],
  }, 'shirt_short_sleeve_casual', 6),
];

const suitModels: GarmentDesignModel[] = [
  model('suit_business_two_button', 'suit', 'Business Two Button Suit', 'Versatile two-button business suit with balanced proportions.', 'Office, corporate, formal meeting', 'business-two-button-suit.jpg', {
    lapel_design: ['notch_lapel'],
    jacket_pocket: ['flap_pocket'],
    chest_pocket: ['welt_chest_pocket'],
    buttoning_style: ['single_breasted_2_button'],
    vent_style: ['double_vent'],
    trouser_front: ['flat_front'],
    trouser_waist: ['belt_loops'],
    trouser_bottom: ['plain_hem'],
    fit_type: ['tailored_fit'],
  }, 'suit_business_tailored', 1),
  model('suit_wedding_peak_lapel', 'suit', 'Wedding Peak Lapel Suit', 'Sharp peak-lapel suit with satin detail for special occasions.', 'Wedding, reception, formal celebration', 'wedding-peak-lapel-suit.jpg', {
    lapel_design: ['peak_lapel'],
    satin_lapel: ['satin_lapel'],
    jacket_pocket: ['jetted_pocket'],
    chest_pocket: ['welt_chest_pocket'],
    buttoning_style: ['single_breasted_1_button'],
    vent_style: ['double_vent'],
    trouser_front: ['flat_front'],
    trouser_waist: ['side_adjusters'],
    trouser_bottom: ['plain_hem'],
    fit_type: ['slim_fit'],
  }, 'suit_wedding_slim', 2),
  model('suit_tuxedo', 'suit', 'Tuxedo Suit', 'Classic shawl-lapel tuxedo for formal evening wear.', 'Black-tie, gala, formal wedding', 'tuxedo-suit.jpg', {
    lapel_design: ['shawl_lapel'],
    satin_lapel: ['satin_lapel'],
    jacket_pocket: ['jetted_pocket'],
    chest_pocket: ['no_chest_pocket'],
    buttoning_style: ['tuxedo_buttoning'],
    vent_style: ['no_vent'],
    trouser_front: ['flat_front'],
    trouser_waist: ['side_adjusters'],
    trouser_bottom: ['plain_hem'],
    fit_type: ['tailored_fit'],
  }, 'suit_tuxedo_tailored', 3),
  model('suit_double_breasted', 'suit', 'Double Breasted Suit', 'Traditional double-breasted suit with a structured formal silhouette.', 'Business formal, ceremony, statement tailoring', 'double-breasted-suit.jpg', {
    lapel_design: ['peak_lapel'],
    jacket_pocket: ['flap_pocket'],
    chest_pocket: ['welt_chest_pocket'],
    buttoning_style: ['double_breasted_6_button'],
    vent_style: ['double_vent'],
    trouser_front: ['single_pleat'],
    trouser_waist: ['side_adjusters'],
    trouser_bottom: ['turn_up'],
    fit_type: ['classic_fit'],
  }, 'suit_double_breasted_classic', 4),
];

const pantModels: GarmentDesignModel[] = [
  model('pant_classic_formal', 'pant', 'Classic Formal Trouser', 'Balanced formal trouser with traditional finishing.', 'Office, formal events, daily business wear', 'classic-formal-trouser.jpg', {
    front_style: ['flat_front'],
    waistband_style: ['standard_waistband'],
    belt_adjuster: ['belt_loops'],
    front_pocket: ['slash_pocket'],
    back_pocket: ['single_welt'],
    fly_type: ['zipper_fly'],
    bottom_opening_cuff: ['plain_hem'],
    crease_style: ['full_crease'],
    fit_type: ['classic_fit'],
  }, 'pant_classic_formal', 1),
  model('pant_slim_fit', 'pant', 'Slim Fit Trouser', 'Clean slim trouser with side adjusters and a narrow opening.', 'Modern office, smart casual, tailored separates', 'slim-fit-trouser.jpg', {
    front_style: ['flat_front'],
    waistband_style: ['extended_tab'],
    belt_adjuster: ['side_adjusters'],
    front_pocket: ['slanted_pocket'],
    back_pocket: ['double_welt'],
    fly_type: ['zipper_fly'],
    bottom_opening_cuff: ['narrow_opening'],
    crease_style: ['full_crease'],
    fit_type: ['slim_fit'],
  }, 'pant_slim_formal', 2),
  model('pant_pleated_formal', 'pant', 'Pleated Formal Trouser', 'Single-pleat formal trouser with a traditional turn-up hem.', 'Business formal, ceremony, classic tailoring', 'pleated-formal-trouser.jpg', {
    front_style: ['single_pleat'],
    waistband_style: ['standard_waistband'],
    belt_adjuster: ['belt_loops'],
    front_pocket: ['slash_pocket'],
    back_pocket: ['button_through'],
    fly_type: ['zipper_fly'],
    bottom_opening_cuff: ['turn_up_3_5cm'],
    crease_style: ['full_crease'],
    fit_type: ['classic_fit'],
  }, 'pant_pleated_formal', 3),
];

const panjabiModels: GarmentDesignModel[] = [
  model('panjabi_classic', 'panjabi', 'Classic Panjabi', 'Traditional panjabi with clean details for versatile wear.', 'Friday prayer, family occasion, festive casual', 'classic-panjabi.jpg', {
    collar_type: ['band_collar'],
    placket_style: ['short_placket'],
    button_style: ['fabric_button'],
    sleeve_cuff_style: ['regular_sleeve'],
    side_pocket: ['side_seam_pocket'],
    chest_pocket: ['no_pocket'],
    side_slit: ['medium_slit'],
    hem_bottom: ['straight_cut'],
    fit_type: ['regular_fit'],
  }, 'panjabi_classic', 1),
  model('panjabi_premium_embroidered', 'panjabi', 'Premium Embroidered Panjabi', 'Tailored panjabi with refined metal buttons and embroidery.', 'Eid, wedding, premium festive wear', 'premium-embroidered-panjabi.jpg', {
    collar_type: ['chinese_collar'],
    placket_style: ['half_placket'],
    button_style: ['metal_button'],
    sleeve_cuff_style: ['regular_sleeve'],
    side_pocket: ['side_seam_pocket'],
    chest_pocket: ['no_pocket'],
    side_slit: ['deep_slit'],
    hem_bottom: ['rounded_hem'],
    embroidery_detailing: ['thread_work'],
    fit_type: ['tailored_fit'],
  }, 'panjabi_embroidered_tailored', 2),
  model('panjabi_modern_short_placket', 'panjabi', 'Modern Short Placket Kurta', 'Contemporary slim kurta with a short placket and shaped hem.', 'Modern festive wear, dinner, smart casual', 'modern-short-placket-kurta.jpg', {
    collar_type: ['stand_collar'],
    placket_style: ['short_placket'],
    button_style: ['wooden_button'],
    sleeve_cuff_style: ['single_cuff'],
    side_pocket: ['inset_pocket'],
    chest_pocket: ['patch_pocket'],
    side_slit: ['short_slit'],
    hem_bottom: ['curved_hem'],
    fit_type: ['slim_fit'],
  }, 'panjabi_modern_slim', 3),
];

export const builtInGarmentDesignModels: Record<GarmentDesignModelFamily, GarmentDesignModel[]> = {
  shirt: shirtModels,
  suit: suitModels,
  pant: pantModels,
  panjabi: panjabiModels,
};

export function getGarmentDesignModels(family: BuiltInGarmentDesignFamily): GarmentDesignModel[] {
  if (family === 'generic' || family === 'waistcoat') return [];
  return builtInGarmentDesignModels[family].filter((entry) => entry.isActive).sort((left, right) => left.sortOrder - right.sortOrder);
}

export function garmentDesignModelByKey(modelKey: string | null | undefined): GarmentDesignModel | null {
  const normalized = modelKey?.trim();
  if (!normalized) return null;

  return Object.values(builtInGarmentDesignModels)
    .flat()
    .find((entry) => entry.modelKey === normalized) ?? null;
}

export function garmentDesignModelDefaultEntries(modelValue: GarmentDesignModel): GarmentDesignModelDefaultEntry[] {
  const categories = builtInDesignCatalog[modelValue.garmentType];

  return Object.entries(modelValue.defaultSelections).flatMap(([categoryKey, selectedKeys]) => {
    const category = categories.find((entry) => entry.categoryKey === categoryKey);
    if (!category) return [];

    const optionNames = category.options
      .filter((option) => selectedKeys.includes(option.optionKey))
      .map((option) => option.optionName);

    return optionNames.length > 0
      ? [{ categoryKey, categoryName: category.categoryName, optionNames }]
      : [];
  });
}

export function garmentDesignModelDefaultSummary(modelValue: GarmentDesignModel, limit = 7): string {
  return garmentDesignModelDefaultEntries(modelValue)
    .slice(0, limit)
    .flatMap((entry) => entry.optionNames)
    .join(', ');
}

function model(
  modelKey: string,
  garmentType: GarmentDesignModelFamily,
  modelName: string,
  description: string,
  useCase: string,
  imageName: string,
  defaultSelections: DesignSelectionState,
  measurementProfile: string,
  sortOrder: number,
): GarmentDesignModel {
  const imagePath = `/design-assets/${garmentType}/models/${imageName}`;

  return {
    modelKey,
    garmentType,
    modelName,
    description,
    useCase,
    thumbnailImage: imagePath,
    previewImage: imagePath,
    defaultSelections,
    measurementProfile,
    isActive: true,
    sortOrder,
  };
}
