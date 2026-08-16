import type { BuiltInGarmentDesignFamily, GarmentDesignCategory, GarmentDesignOption } from './designSelectionTypes';

type CategorySeed = {
  name: string;
  description: string;
  options: string[];
  required?: boolean;
  multiple?: boolean;
};

const suitSeeds: CategorySeed[] = [
  {
    name: 'Lapel Design',
    description: 'Choose the jacket lapel shape that defines the suit front.',
    required: true,
    options: ['Notch Lapel', 'Peak Lapel', 'Shawl Lapel', 'Slim Notch', 'Wide Peak', 'Wide Curved Peak'],
  },
  {
    name: 'Satin Lapel',
    description: 'Add tuxedo-style satin details when the occasion needs extra formality.',
    options: ['No Satin', 'Satin Lapel', 'Satin Collar', 'Satin Chest Pocket Trim'],
  },
  {
    name: 'Jacket Pocket',
    description: 'Select the main lower pocket style for the jacket.',
    required: true,
    options: ['Flap Pocket', 'Jetted Pocket', 'Patch Pocket', 'Slanted Pocket', 'Ticket Pocket', 'Patch With Flap'],
  },
  {
    name: 'Chest Pocket',
    description: 'Choose the upper jacket pocket treatment.',
    options: ['Welt Chest Pocket', 'Patch Chest Pocket', 'No Chest Pocket'],
  },
  {
    name: 'Shoulder Type',
    description: 'Set the jacket shoulder structure and silhouette.',
    options: ['Natural Shoulder', 'Soft Shoulder', 'Structured Shoulder', 'Padded Shoulder', 'Roped Shoulder'],
  },
  {
    name: 'Buttoning Style',
    description: 'Choose the front button arrangement for the jacket.',
    required: true,
    options: ['Single Breasted 1 Button', 'Single Breasted 2 Button', 'Single Breasted 3 Button', 'Double Breasted 4 Button', 'Double Breasted 6 Button', 'Tuxedo Buttoning'],
  },
  {
    name: 'Vent Style',
    description: 'Choose the back vent construction for movement and drape.',
    options: ['No Vent', 'Single Vent', 'Double Vent'],
  },
  {
    name: 'Sleeve Button',
    description: 'Choose sleeve button count and finishing detail.',
    options: ['3 Button Sleeve', '4 Button Sleeve', 'Kissing Buttons', 'Working Buttonholes'],
  },
  {
    name: 'Lining Style',
    description: 'Choose the jacket lining coverage and visual treatment.',
    options: ['No Lining', 'Half Lining', 'Full Lining', 'Contrast Lining', 'Printed Lining'],
  },
  {
    name: 'Trouser Front',
    description: 'Choose the trouser front construction paired with the suit.',
    options: ['Flat Front', 'Single Pleat', 'Double Pleat'],
  },
  {
    name: 'Trouser Waist',
    description: 'Choose how the suit trouser waistband will be finished.',
    options: ['Belt Loops', 'Side Adjusters', 'Suspender Buttons', 'Extended Tab'],
  },

  {
    name: 'Trouser Bottom',
    description: 'Choose the trouser bottom opening and hem finish.',
    options: ['Plain Hem', 'Turn Up', 'French Cuff', 'Narrow Opening', 'Wide Opening'],
  },
  {
    name: 'Fit Type',
    description: 'Choose the overall suit fit target before measurement confirmation.',
    required: true,
    options: ['Slim Fit', 'Tailored Fit', 'Classic Fit', 'Relaxed Fit'],
  },
];

const shirtSeeds: CategorySeed[] = [
  {
    name: 'Collar Type',
    description: 'Choose the shirt collar shape and neck presentation.',
    required: true,
    options: ['Spread', 'Semi Spread', 'Cutaway', 'Open Collar', 'Button Down', 'Mandarin', 'Club', 'Wing', 'English Spread', 'Tab'],
  },
  {
    name: 'Cuff Type',
    description: 'Choose the cuff shape and fastening style.',
    required: true,
    options: ['Single Round', 'Single Angle', 'Double Round', 'Double Angle', 'French Cuff', 'Convertible Cuff'],
  },
  {
    name: 'Sleeve Type',
    description: 'Choose the sleeve length before entering sleeve measurements.',
    required: true,
    options: ['Full Sleeve', 'Half Sleeve', 'Short Sleeve', 'Sleeveless'],
  },
  {
    name: 'Pocket Type',
    description: 'Choose the shirt pocket treatment.',
    options: ['No Pocket', 'Patch Rounded', 'Patch Angled', 'Chest Pocket With Flap', 'Hidden Pocket'],
  },
  {
    name: 'Placket Style',
    description: 'Choose the shirt front button placket finish.',
    options: ['Front Placket', 'Hidden Placket', 'French Placket', 'Tuxedo Placket', 'Polo Placket'],
  },
  {
    name: 'Back Pleat',
    description: 'Choose back pleat shaping for movement and comfort.',
    options: ['No Pleat', 'Box Pleat', 'Side Pleat', 'Center Pleat'],
  },
  {
    name: 'Yoke Style',
    description: 'Choose the shoulder yoke construction.',
    options: ['Plain Yoke', 'Split Yoke', 'Western Yoke', 'Seamless Back Yoke'],
  },
  {
    name: 'Bottom Hem Style',
    description: 'Choose the shirt bottom shape.',
    options: ['Curved Hem', 'Straight Hem', 'Square Hem', 'Tail Hem'],
  },
  {
    name: 'Fit Type',
    description: 'Choose the shirt fit target before measurements.',
    required: true,
    options: ['Slim Fit', 'Tailored Fit', 'Classic Fit', 'Relaxed Fit'],
  },
  {
    name: 'Front Style',
    description: 'Choose the shirt front presentation and formal detailing.',
    options: ['Plain Front', 'No Placket Concealed', 'Tuxedo Front', 'Pintuck Front', 'Bib Front'],
  },
  {
    name: 'Button Style',
    description: 'Choose the visible shirt button material or finish.',
    options: ['Mother of Pearl', 'Resin', 'Metal', 'Horn', 'Fabric Covered'],
  },
  {
    name: 'Monogram / Embroidery',
    description: 'Choose optional monogram or embroidery placement.',
    multiple: true,
    options: ['None', 'Left Chest Above Pocket', 'Left Chest On Pocket', 'Right Cuff', 'Lower Front Hem'],
  },
  {
    name: 'Contrast Options',
    description: 'Choose optional contrast fabric or stitch details.',
    multiple: true,
    options: ['Contrast Collar Inner', 'Contrast Cuff Inner', 'Contrast Placket Inner', 'Contrast Stitch'],
  },
  {
    name: 'Additional Details',
    description: 'Choose construction details that support the desired finish.',
    multiple: true,
    options: ['Collar Stay', 'Cuff Links', 'Placket Interlining', 'Soft Interlining', 'Standard Interlining'],
  },
];

const pantSeeds: CategorySeed[] = [
  {
    name: 'Front Style',
    description: 'Choose the trouser front pleat construction.',
    required: true,
    options: ['Flat Front', 'Single Pleat', 'Double Pleat', 'Triple Pleat'],
  },
  {
    name: 'Waistband Style',
    description: 'Choose the trouser waistband shape.',
    required: true,
    options: ['Standard Waistband', 'Extended Tab', 'Side Tab', 'High Waist'],
  },
  {
    name: 'Belt / Adjuster',
    description: 'Choose belt loops, side adjusters, or suspender buttons.',
    options: ['Belt Loops', 'Side Adjusters', 'Double Side Adjusters', 'Suspender Buttons'],
  },
  {
    name: 'Front Pocket',
    description: 'Choose the front pocket style.',
    options: ['Slash Pocket', 'Slanted Pocket', 'J-Pocket', 'L-Pocket', 'Ticket Pocket'],
  },
  {
    name: 'Back Pocket',
    description: 'Choose the back pocket treatment.',
    options: ['Single Welt', 'Double Welt', 'Button Through', 'Flap Pocket', 'No Pocket'],
  },
  {
    name: 'Fly Type',
    description: 'Choose zipper, button, or extended fly construction.',
    options: ['Zipper Fly', 'Button Fly', 'Extended Button Fly'],
  },
  {
    name: 'Bottom Opening / Cuff',
    description: 'Choose the trouser bottom finish.',
    options: ['Plain Hem', 'Narrow Opening', 'Turn Up 3.5cm', 'Turn Up 5cm', 'French Cuff'],
  },
  {
    name: 'Crease Style',
    description: 'Choose the pressing crease style.',
    options: ['No Crease', 'Half Crease', 'Full Crease', 'Double Crease'],
  },
  {
    name: 'Fit Type',
    description: 'Choose the trouser fit target before measurements.',
    required: true,
    options: ['Slim Fit', 'Tailored Fit', 'Classic Fit', 'Relaxed Fit'],
  },
  {
    name: 'Rise',
    description: 'Choose the waist rise preference.',
    options: ['Low Rise', 'Mid Rise', 'High Rise'],
  },
  {
    name: 'Lining',
    description: 'Choose trouser lining coverage.',
    options: ['No Lining', 'Knee Lining', 'Half Lining', 'Full Lining'],
  },
];

const panjabiSeeds: CategorySeed[] = [
  {
    name: 'Collar Type',
    description: 'Choose the panjabi collar shape.',
    required: true,
    options: ['Band Collar', 'Chinese Collar', 'Stand Collar', 'Spread Collar', 'Notch Collar'],
  },
  {
    name: 'Placket Style',
    description: 'Choose the panjabi front opening style.',
    required: true,
    options: ['Hidden Placket', 'Short Placket', 'Half Placket', 'Corner Placket', 'Full Placket', 'Fly Front'],
  },
  {
    name: 'Button Style',
    description: 'Choose the panjabi button material or fastening detail.',
    options: ['Fabric Button', 'Round Button', 'Metal Button', 'Wooden Button', 'Loop & Knot', 'Hidden Snap'],
  },
  {
    name: 'Sleeve / Cuff Style',
    description: 'Choose sleeve and cuff styling before measurement.',
    options: ['Sleeveless', 'Short Sleeve', 'Regular Sleeve', 'French Cuff', 'Single Cuff', 'Contrast Cuff'],
  },
  {
    name: 'Side Pocket',
    description: 'Choose side pocket placement and construction.',
    options: ['No Pocket', 'Side Seam Pocket', 'Inset Pocket', 'Slanted Pocket', 'Zipper Pocket'],
  },
  {
    name: 'Chest Pocket',
    description: 'Choose the chest pocket option.',
    options: ['No Pocket', 'Patch Pocket', 'Welt Pocket', 'Flap Pocket', 'Contrast Pocket'],
  },
  {
    name: 'Side Slit',
    description: 'Choose side slit depth and shape.',
    options: ['No Slit', 'Short Slit', 'Medium Slit', 'Deep Slit', 'Rounded Slit'],
  },
  {
    name: 'Hem / Bottom',
    description: 'Choose the lower edge shape.',
    options: ['Straight Cut', 'Rounded Hem', 'Curved Hem', 'High Low Hem', 'Angled Hem'],
  },
  {
    name: 'Embroidery / Detailing',
    description: 'Choose decorative details and embroidery treatment.',
    multiple: true,
    options: ['No Embroidery', 'Tone on Tone', 'Thread Work', 'Zari Work', 'Chikankari', 'Cut Work', 'Bead Work', 'Contrast Piping'],
  },
  {
    name: 'Front Style',
    description: 'Choose the front panel design.',
    options: ['Plain Front', 'Panel Front', 'Yoke Front', 'Angrakha Style', 'Asymmetric Front'],
  },
  {
    name: 'Fit Type',
    description: 'Choose the panjabi fit target before measurements.',
    required: true,
    options: ['Regular Fit', 'Slim Fit', 'Tailored Fit', 'Relaxed Fit'],
  },
  {
    name: 'Back Style',
    description: 'Choose the back construction.',
    options: ['Plain Back', 'Yoke Back', 'Box Pleat', 'Double Pleat'],
  },
  {
    name: 'Fabric Weight',
    description: 'Choose fabric weight expectation for construction notes.',
    options: ['Light Summer', 'Medium', 'Heavy Winter'],
  },
  {
    name: 'Lining / Interfacing',
    description: 'Choose lining and interfacing support.',
    options: ['No Lining', 'Partial Lining', 'Full Lining', 'Canvas Interfacing'],
  },
];

const genericSeeds: CategorySeed[] = [
  {
    name: 'Fit Type',
    description: 'Choose the overall fit target before measurements.',
    required: true,
    options: ['Slim Fit', 'Tailored Fit', 'Classic Fit', 'Relaxed Fit'],
  },
  {
    name: 'Pocket Style',
    description: 'Choose the main pocket treatment for this garment.',
    options: ['No Pocket', 'Patch Pocket', 'Welt Pocket', 'Flap Pocket'],
  },
  {
    name: 'Special Detailing',
    description: 'Choose optional customer-facing details.',
    multiple: true,
    options: ['No Extra Detail', 'Contrast Piping', 'Embroidery', 'Fabric Covered Button'],
  },
];

const assetFolderOverrides: Record<string, string> = {
  'shirt:collar_type': 'collar',
  'shirt:cuff_type': 'cuff',
  'shirt:sleeve_type': 'sleeve',
  'shirt:pocket_type': 'pocket',
  'shirt:placket_style': 'placket',
  'shirt:back_pleat': 'back-pleat',
  'shirt:yoke_style': 'yoke',
  'shirt:bottom_hem_style': 'hem',
  'shirt:fit_type': 'fit',
  'shirt:front_style': 'front-style',
  'shirt:button_style': 'button',
  'shirt:monogram_embroidery': 'monogram',
  'shirt:contrast_options': 'contrast',
  'shirt:additional_details': 'additional-details',
  'suit:lapel_design': 'lapel',
  'suit:satin_lapel': 'satin-lapel',
  'suit:jacket_pocket': 'jacket-pocket',
  'suit:chest_pocket': 'chest-pocket',
  'suit:shoulder_type': 'shoulder',
  'suit:buttoning_style': 'buttoning',
  'suit:vent_style': 'vent',
  'suit:sleeve_button': 'sleeve-button',
  'suit:lining_style': 'lining',
  'suit:trouser_front': 'trouser-front',
  'suit:trouser_waist': 'trouser-waist',
  'suit:trouser_bottom': 'trouser-bottom',
  'suit:fit_type': 'fit',
  'pant:front_style': 'front',
  'pant:waistband_style': 'waistband',
  'pant:belt_adjuster': 'belt-adjuster',
  'pant:front_pocket': 'front-pocket',
  'pant:back_pocket': 'back-pocket',
  'pant:fly_type': 'fly',
  'pant:bottom_opening_cuff': 'bottom',
  'pant:crease_style': 'crease',
  'pant:rise': 'rise',
  'pant:fit_type': 'fit',
  'pant:lining': 'lining',
  'panjabi:collar_type': 'collar',
  'panjabi:placket_style': 'placket',
  'panjabi:button_style': 'button',
  'panjabi:sleeve_cuff_style': 'sleeve',
  'panjabi:side_pocket': 'side-pocket',
  'panjabi:chest_pocket': 'chest-pocket',
  'panjabi:side_slit': 'slit',
  'panjabi:hem_bottom': 'hem',
  'panjabi:embroidery_detailing': 'embroidery',
  'panjabi:front_style': 'front-style',
  'panjabi:back_style': 'back-style',
  'panjabi:fit_type': 'fit',
  'panjabi:fabric_weight': 'fabric-weight',
  'panjabi:lining_interfacing': 'lining-interfacing',
};

const imagePathOverrides: Record<string, Record<string, string>> = {
  'shirt:collar_type': {
    spread: '/design-assets/shirt/collar/spread.jpg',
    semi_spread: '/design-assets/shirt/collar/semi-spread.jpg',
    cutaway: '/design-assets/shirt/collar/cutaway.jpg',
    button_down: '/design-assets/shirt/collar/button-down.jpg',
    mandarin: '/design-assets/shirt/collar/mandarin.jpg',
    club: '/design-assets/shirt/collar/club.jpg',
    wing: '/design-assets/shirt/collar/wing.jpg',
  },
  'shirt:cuff_type': {
    single_round: '/design-assets/shirt/cuff/single-round.jpg',
    single_angle: '/design-assets/shirt/cuff/single-angle.jpg',
    double_round: '/design-assets/shirt/cuff/double-round.jpg',
    double_angle: '/design-assets/shirt/cuff/double-angle.jpg',
    french_cuff: '/design-assets/shirt/cuff/french-cuff.jpg',
    convertible_cuff: '/design-assets/shirt/cuff/convertible-cuff.jpg',
  },
  'shirt:sleeve_type': {
    full_sleeve: '/design-assets/shirt/sleeve/full-sleeve.jpg',
    half_sleeve: '/design-assets/shirt/sleeve/half-sleeve.jpg',
    short_sleeve: '/design-assets/shirt/sleeve/short-sleeve.jpg',
    sleeveless: '/design-assets/shirt/sleeve/sleeveless.jpg',
  },
  'shirt:pocket_type': {
    no_pocket: '/design-assets/shirt/pocket/no-pocket.jpg',
    patch_rounded: '/design-assets/shirt/pocket/patch-rounded.jpg',
    patch_angled: '/design-assets/shirt/pocket/patch-angled.jpg',
    chest_pocket_with_flap: '/design-assets/shirt/pocket/chest-pocket-with-flap.jpg',
    hidden_pocket: '/design-assets/shirt/pocket/hidden-pocket.jpg',
  },
};

function imagePathForOption(
  garmentType: BuiltInGarmentDesignFamily,
  categoryKey: string,
  optionKey: string,
): string | null {
  if (garmentType === 'generic') return null;

  const explicitPath = imagePathOverrides[`${garmentType}:${categoryKey}`]?.[optionKey];
  if (explicitPath) return explicitPath;

  const assetFolder = assetFolderOverrides[`${garmentType}:${categoryKey}`] ?? categoryKey.replace(/_/g, '-');
  return `/design-assets/${garmentType}/${assetFolder}/${optionKey}.jpg`;
}

function buildCategories(garmentType: BuiltInGarmentDesignFamily, seeds: CategorySeed[]): GarmentDesignCategory[] {
  return seeds.map((seed, index) => {
    const categoryKey = keyFromLabel(seed.name);

    return {
      id: `${garmentType}_${categoryKey}`,
      garmentType,
      categoryKey,
      categoryName: seed.name,
      description: seed.description,
      selectionType: seed.multiple ? 'multiple' : 'single',
      required: Boolean(seed.required),
      sortOrder: index + 1,
      options: seed.options.map((name, optionIndex) => buildOption(garmentType, categoryKey, seed.name, seed.description, name, optionIndex)),
    };
  });
}

function buildOption(
  garmentType: BuiltInGarmentDesignFamily,
  categoryKey: string,
  categoryName: string,
  categoryDescription: string,
  optionName: string,
  optionIndex: number,
): GarmentDesignOption {
  const optionKey = keyFromLabel(optionName);
  const isNoneOption = /^(no\b|none$)/i.test(optionName);
  const fallbackSvgIconKey = svgIconKeyForOption(garmentType, categoryKey, optionKey);
  const thumbnailImage = imagePathForOption(garmentType, categoryKey, optionKey);

  return {
    id: `${categoryKey}_${optionKey}`,
    garmentType,
    categoryKey,
    optionKey,
    label: optionName,
    optionName,
    description: isNoneOption
      ? `Keep ${categoryName.toLowerCase()} simple with ${optionName.toLowerCase()}.`
      : `${optionName} for ${categoryName.toLowerCase()}. ${categoryDescription}`,
    fallbackSvgIconKey,
    svgIconKey: fallbackSvgIconKey,
    thumbnailImage,
    previewImage: thumbnailImage,
    imageUrl: thumbnailImage,
    isDefault: optionIndex === 0,
    sortOrder: optionIndex + 1,
    metadata: {
      assetType: thumbnailImage ? 'built_in_local' : 'fallback_svg',
    },
  };
}

const svgIconKeyOverrides: Record<string, Record<string, string>> = {
  'shirt:collar_type': {
    spread: 'shirt_collar_spread',
    semi_spread: 'shirt_collar_semi_spread',
    cutaway: 'shirt_collar_cutaway',
    button_down: 'shirt_collar_button_down',
    mandarin: 'shirt_collar_mandarin',
    club: 'shirt_collar_club',
    wing: 'shirt_collar_wing',
    english_spread: 'shirt_collar_english_spread',
    tab: 'shirt_collar_tab',
  },
  'shirt:cuff_type': {
    single_round: 'shirt_cuff_single_round',
    single_angle: 'shirt_cuff_single_angle',
    double_round: 'shirt_cuff_double_round',
    double_angle: 'shirt_cuff_double_angle',
    french_cuff: 'shirt_cuff_french',
    convertible_cuff: 'shirt_cuff_convertible',
  },
  'shirt:sleeve_type': {
    full_sleeve: 'shirt_sleeve_full',
    half_sleeve: 'shirt_sleeve_half',
    short_sleeve: 'shirt_sleeve_short',
    sleeveless: 'shirt_sleeve_sleeveless',
  },
  'shirt:pocket_type': {
    no_pocket: 'shirt_pocket_none',
    patch_rounded: 'shirt_pocket_patch_rounded',
    patch_angled: 'shirt_pocket_patch_angled',
    chest_pocket_with_flap: 'shirt_pocket_chest_flap',
    hidden_pocket: 'shirt_pocket_hidden',
  },
  'shirt:placket_style': {
    front_placket: 'shirt_placket_front',
    hidden_placket: 'shirt_placket_hidden',
    french_placket: 'shirt_placket_french',
    tuxedo_placket: 'shirt_placket_tuxedo',
    polo_placket: 'shirt_placket_polo',
  },
  'shirt:back_pleat': {
    no_pleat: 'shirt_back_no_pleat',
    box_pleat: 'shirt_back_box_pleat',
    side_pleat: 'shirt_back_side_pleat',
    center_pleat: 'shirt_back_center_pleat',
  },
  'shirt:yoke_style': {
    plain_yoke: 'shirt_yoke_plain',
    split_yoke: 'shirt_yoke_split',
    western_yoke: 'shirt_yoke_western',
    seamless_back_yoke: 'shirt_yoke_seamless',
  },
  'shirt:bottom_hem_style': {
    curved_hem: 'shirt_hem_curved',
    straight_hem: 'shirt_hem_straight',
    square_hem: 'shirt_hem_square',
    tail_hem: 'shirt_hem_tail',
  },
  'shirt:fit_type': fitIconKeys(['slim_fit', 'tailored_fit', 'classic_fit', 'relaxed_fit']),
  'shirt:front_style': {
    plain_front: 'shirt_front_plain',
    no_placket_concealed: 'shirt_front_concealed',
    tuxedo_front: 'shirt_front_tuxedo',
    pintuck_front: 'shirt_front_pintuck',
    bib_front: 'shirt_front_bib',
  },
  'shirt:button_style': {
    mother_of_pearl: 'button_mother_of_pearl',
    resin: 'button_resin',
    metal: 'button_metal',
    horn: 'button_horn',
    fabric_covered: 'button_fabric_covered',
  },
  'shirt:monogram_embroidery': {
    none: 'monogram_none',
    no_monogram: 'monogram_none',
    left_chest_above_pocket: 'monogram_left_chest_above_pocket',
    left_chest_on_pocket: 'monogram_left_chest_on_pocket',
    right_cuff: 'monogram_right_cuff',
    lower_front_hem: 'monogram_lower_front_hem',
  },
  'shirt:contrast_options': {
    contrast_collar_inner: 'contrast_collar_inner',
    contrast_cuff_inner: 'contrast_cuff_inner',
    contrast_placket_inner: 'contrast_placket_inner',
    contrast_stitch: 'contrast_stitch',
    contrast_stitch_thread: 'contrast_stitch_thread',
  },
  'shirt:additional_details': {
    collar_stay: 'detail_collar_stay',
    cuff_links: 'detail_cuff_links',
    placket_interlining: 'detail_placket_interlining',
    soft_interlining: 'detail_soft_interlining',
    standard_interlining: 'detail_standard_interlining',
  },
  'suit:lapel_design': {
    notch_lapel: 'suit_lapel_notch',
    peak_lapel: 'suit_lapel_peak',
    shawl_lapel: 'suit_lapel_shawl',
    slim_notch: 'suit_lapel_slim_notch',
    wide_peak: 'suit_lapel_wide_peak',
    wide_curved_peak: 'suit_lapel_wide_curved_peak',
  },
  'suit:satin_lapel': {
    no_satin: 'suit_satin_none',
    satin_lapel: 'suit_satin_lapel',
    satin_collar: 'suit_satin_collar',
    satin_chest_pocket_trim: 'suit_satin_chest_pocket_trim',
  },
  'suit:jacket_pocket': {
    flap_pocket: 'suit_pocket_flap',
    jetted_pocket: 'suit_pocket_jetted',
    patch_pocket: 'suit_pocket_patch',
    slanted_pocket: 'suit_pocket_slanted',
    ticket_pocket: 'suit_pocket_ticket',
    patch_with_flap: 'suit_pocket_patch_with_flap',
  },
  'suit:chest_pocket': {
    welt_chest_pocket: 'suit_chest_welt',
    patch_chest_pocket: 'suit_chest_patch',
    no_chest_pocket: 'suit_chest_none',
  },
  'suit:shoulder_type': {
    natural_shoulder: 'suit_shoulder_natural',
    soft_shoulder: 'suit_shoulder_soft',
    structured_shoulder: 'suit_shoulder_structured',
    padded_shoulder: 'suit_shoulder_padded',
    roped_shoulder: 'suit_shoulder_roped',
  },
  'suit:buttoning_style': {
    single_breasted_1_button: 'suit_buttoning_single_1',
    single_breasted_2_button: 'suit_buttoning_single_2',
    single_breasted_3_button: 'suit_buttoning_single_3',
    double_breasted_4_button: 'suit_buttoning_double_4',
    double_breasted_6_button: 'suit_buttoning_double_6',
    tuxedo_buttoning: 'suit_buttoning_tuxedo',
    tuxedo_button: 'suit_buttoning_tuxedo',
  },
  'suit:vent_style': {
    no_vent: 'suit_vent_none',
    single_vent: 'suit_vent_single',
    double_vent: 'suit_vent_double',
  },
  'suit:sleeve_button': {
    '3_button_sleeve': 'suit_sleeve_button_3',
    '4_button_sleeve': 'suit_sleeve_button_4',
    kissing_buttons: 'suit_sleeve_button_kissing',
    working_buttonholes: 'suit_sleeve_button_working',
  },
  'suit:lining_style': {
    no_lining: 'suit_lining_none',
    half_lining: 'suit_lining_half',
    full_lining: 'suit_lining_full',
    contrast_lining: 'suit_lining_contrast',
    printed_lining: 'suit_lining_printed',
  },
  'suit:trouser_front': {
    flat_front: 'trouser_front_flat',
    single_pleat: 'trouser_front_single_pleat',
    double_pleat: 'trouser_front_double_pleat',
  },
  'suit:trouser_waist': {
    belt_loops: 'trouser_waist_belt_loops',
    side_adjusters: 'trouser_waist_side_adjusters',
    suspender_buttons: 'trouser_waist_suspender_buttons',
    extended_tab: 'trouser_waist_extended_tab',
  },
  'suit:trouser_bottom': {
    plain_hem: 'trouser_bottom_plain_hem',
    turn_up: 'trouser_bottom_turn_up',
    french_cuff: 'trouser_bottom_french_cuff',
    narrow_opening: 'trouser_bottom_narrow_opening',
    wide_opening: 'trouser_bottom_wide_opening',
  },
  'suit:fit_type': fitIconKeys(['slim_fit', 'tailored_fit', 'classic_fit', 'relaxed_fit']),
  'pant:front_style': {
    flat_front: 'pant_front_flat',
    single_pleat: 'pant_front_single_pleat',
    double_pleat: 'pant_front_double_pleat',
    triple_pleat: 'pant_front_triple_pleat',
  },
  'pant:waistband_style': {
    standard_waistband: 'pant_waist_standard',
    extended_tab: 'pant_waist_extended_tab',
    side_tab: 'pant_waist_side_tab',
    high_waist: 'pant_waist_high',
  },
  'pant:belt_adjuster': {
    belt_loops: 'pant_belt_loops',
    side_adjusters: 'pant_side_adjusters',
    double_side_adjusters: 'pant_double_side_adjusters',
    suspender_buttons: 'pant_suspender_buttons',
  },
  'pant:front_pocket': {
    slash_pocket: 'pant_front_pocket_slash',
    slanted_pocket: 'pant_front_pocket_slanted',
    j_pocket: 'pant_front_pocket_j',
    l_pocket: 'pant_front_pocket_l',
    ticket_pocket: 'pant_front_pocket_ticket',
  },
  'pant:back_pocket': {
    single_welt: 'pant_back_pocket_single_welt',
    double_welt: 'pant_back_pocket_double_welt',
    button_through: 'pant_back_pocket_button_through',
    flap_pocket: 'pant_back_pocket_flap',
    no_pocket: 'pant_back_pocket_none',
  },
  'pant:fly_type': {
    zipper_fly: 'pant_fly_zipper',
    button_fly: 'pant_fly_button',
    extended_button_fly: 'pant_fly_extended_button',
  },
  'pant:bottom_opening_cuff': {
    plain_hem: 'pant_bottom_plain_hem',
    narrow_opening: 'trouser_bottom_narrow_opening',
    turn_up_3_5cm: 'pant_bottom_turn_up_35',
    turn_up_5cm: 'pant_bottom_turn_up_50',
    french_cuff: 'pant_bottom_french_cuff',
  },
  'pant:crease_style': {
    no_crease: 'pant_crease_none',
    half_crease: 'pant_crease_half',
    full_crease: 'pant_crease_full',
    double_crease: 'pant_crease_double',
  },
  'pant:fit_type': fitIconKeys(['slim_fit', 'tailored_fit', 'classic_fit', 'relaxed_fit']),
  'pant:rise': {
    low_rise: 'pant_rise_low',
    mid_rise: 'pant_rise_mid',
    high_rise: 'pant_rise_high',
  },
  'pant:lining': {
    no_lining: 'pant_lining_none',
    knee_lining: 'pant_lining_knee',
    half_lining: 'pant_lining_half',
    full_lining: 'pant_lining_full',
  },
  'panjabi:collar_type': {
    band_collar: 'panjabi_collar_band',
    chinese_collar: 'panjabi_collar_chinese',
    stand_collar: 'panjabi_collar_stand',
    spread_collar: 'panjabi_collar_spread',
    notch_collar: 'panjabi_collar_notch',
  },
  'panjabi:placket_style': {
    hidden_placket: 'panjabi_placket_hidden',
    short_placket: 'panjabi_placket_short',
    half_placket: 'panjabi_placket_half',
    corner_placket: 'panjabi_placket_corner',
    full_placket: 'panjabi_placket_full',
    fly_front: 'panjabi_placket_fly_front',
  },
  'panjabi:button_style': {
    fabric_button: 'panjabi_button_fabric',
    round_button: 'panjabi_button_round',
    metal_button: 'panjabi_button_metal',
    wooden_button: 'panjabi_button_wooden',
    loop_and_knot: 'panjabi_button_loop_knot',
    hidden_snap: 'panjabi_button_hidden_snap',
  },
  'panjabi:sleeve_cuff_style': {
    sleeveless: 'panjabi_sleeve_sleeveless',
    short_sleeve: 'panjabi_sleeve_short',
    regular_sleeve: 'panjabi_sleeve_regular',
    french_cuff: 'panjabi_sleeve_french_cuff',
    single_cuff: 'panjabi_sleeve_single_cuff',
    contrast_cuff: 'panjabi_sleeve_contrast_cuff',
  },
  'panjabi:side_pocket': {
    no_pocket: 'panjabi_side_pocket_none',
    side_seam_pocket: 'panjabi_side_pocket_side_seam',
    inset_pocket: 'panjabi_side_pocket_inset',
    slanted_pocket: 'panjabi_side_pocket_slanted',
    zipper_pocket: 'panjabi_side_pocket_zipper',
  },
  'panjabi:chest_pocket': {
    no_pocket: 'panjabi_chest_pocket_none',
    patch_pocket: 'panjabi_chest_pocket_patch',
    welt_pocket: 'panjabi_chest_pocket_welt',
    flap_pocket: 'panjabi_chest_pocket_flap',
    contrast_pocket: 'panjabi_chest_pocket_contrast',
  },
  'panjabi:side_slit': {
    no_slit: 'panjabi_slit_none',
    short_slit: 'panjabi_slit_short',
    medium_slit: 'panjabi_slit_medium',
    deep_slit: 'panjabi_slit_deep',
    rounded_slit: 'panjabi_slit_rounded',
  },
  'panjabi:hem_bottom': {
    straight_cut: 'panjabi_hem_straight',
    rounded_hem: 'panjabi_hem_rounded',
    curved_hem: 'panjabi_hem_curved',
    high_low_hem: 'panjabi_hem_high_low',
    angled_hem: 'panjabi_hem_angled',
  },
  'panjabi:embroidery_detailing': {
    no_embroidery: 'panjabi_embroidery_none',
    tone_on_tone: 'panjabi_embroidery_tone_on_tone',
    thread_work: 'panjabi_embroidery_thread_work',
    zari_work: 'panjabi_embroidery_zari',
    chikankari: 'panjabi_embroidery_chikankari',
    cut_work: 'panjabi_embroidery_cut_work',
    bead_work: 'panjabi_embroidery_bead_work',
    contrast_piping: 'panjabi_embroidery_contrast_piping',
  },
  'panjabi:front_style': {
    plain_front: 'panjabi_front_plain',
    panel_front: 'panjabi_front_panel',
    yoke_front: 'panjabi_front_yoke',
    angrakha_style: 'panjabi_front_angrakha',
    asymmetric_front: 'panjabi_front_asymmetric',
  },
  'panjabi:fit_type': fitIconKeys(['regular_fit', 'slim_fit', 'tailored_fit', 'relaxed_fit']),
  'panjabi:back_style': {
    plain_back: 'panjabi_back_plain',
    yoke_back: 'panjabi_back_yoke',
    box_pleat: 'panjabi_back_box_pleat',
    double_pleat: 'panjabi_back_double_pleat',
  },
  'panjabi:fabric_weight': {
    light_summer: 'panjabi_fabric_weight_light_summer',
    medium: 'panjabi_fabric_weight_medium',
    heavy_winter: 'panjabi_fabric_weight_heavy_winter',
  },
  'panjabi:lining_interfacing': {
    no_lining: 'panjabi_lining_none',
    partial_lining: 'panjabi_lining_partial',
    full_lining: 'panjabi_lining_full',
    canvas_interfacing: 'panjabi_lining_canvas_interfacing',
  },
  'generic:fit_type': fitIconKeys(['slim_fit', 'tailored_fit', 'classic_fit', 'relaxed_fit']),
  'generic:pocket_style': {
    no_pocket: 'generic_pocket_none',
    patch_pocket: 'generic_pocket_patch',
    welt_pocket: 'generic_pocket_welt',
    flap_pocket: 'generic_pocket_flap',
  },
  'generic:special_detailing': {
    no_extra_detail: 'generic_detail_none',
    contrast_piping: 'generic_detail_contrast_piping',
    embroidery: 'generic_detail_embroidery',
    fabric_covered_button: 'generic_detail_fabric_covered_button',
  },
};

function fitIconKeys(optionKeys: string[]): Record<string, string> {
  return Object.fromEntries(optionKeys.map((optionKey) => [optionKey, `fit_${optionKey.replace(/_fit$/, '')}`]));
}

export function svgIconKeyForOption(
  garmentType: BuiltInGarmentDesignFamily,
  categoryKey: string,
  optionKey: string,
): string {
  return svgIconKeyOverrides[`${garmentType}:${categoryKey}`]?.[optionKey] ?? `${garmentType}_${categoryKey}_${optionKey}`;
}
export const builtInDesignCatalog: Record<BuiltInGarmentDesignFamily, GarmentDesignCategory[]> = {
  suit: buildCategories('suit', suitSeeds),
  shirt: buildCategories('shirt', shirtSeeds),
  pant: buildCategories('pant', pantSeeds),
  panjabi: buildCategories('panjabi', panjabiSeeds),
  generic: buildCategories('generic', genericSeeds),
};
export function keyFromLabel(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}
