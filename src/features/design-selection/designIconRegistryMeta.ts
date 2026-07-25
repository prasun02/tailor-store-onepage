import { builtInDesignCatalog } from './designCatalog';

export type IconKind = 'collar' | 'cuff' | 'sleeve' | 'pocket' | 'placket' | 'pleat' | 'yoke' | 'hem' | 'fit' | 'button' | 'monogram' | 'contrast' | 'detail' | 'lapel' | 'satin' | 'shoulder' | 'buttoning' | 'vent' | 'lining' | 'trouser' | 'fly' | 'crease' | 'rise' | 'kurta' | 'embroidery' | 'fabric' | 'generic';
export type IconSpec = { kind: IconKind; variant: string };
type PrefixSpec = { prefix: string; kind: IconKind };

export const fallbackDesignIconKey = 'generic_garment';

const prefixSpecs: PrefixSpec[] = [
  { prefix: 'shirt_collar_', kind: 'collar' }, { prefix: 'panjabi_collar_', kind: 'collar' },
  { prefix: 'shirt_cuff_', kind: 'cuff' }, { prefix: 'shirt_sleeve_', kind: 'sleeve' }, { prefix: 'panjabi_sleeve_', kind: 'sleeve' },
  { prefix: 'shirt_pocket_', kind: 'pocket' }, { prefix: 'suit_pocket_', kind: 'pocket' }, { prefix: 'suit_chest_', kind: 'pocket' }, { prefix: 'pant_front_pocket_', kind: 'pocket' }, { prefix: 'pant_back_pocket_', kind: 'pocket' }, { prefix: 'panjabi_side_pocket_', kind: 'pocket' }, { prefix: 'panjabi_chest_pocket_', kind: 'pocket' }, { prefix: 'generic_pocket_', kind: 'pocket' },
  { prefix: 'shirt_placket_', kind: 'placket' }, { prefix: 'panjabi_placket_', kind: 'placket' },
  { prefix: 'shirt_back_', kind: 'pleat' }, { prefix: 'panjabi_back_', kind: 'pleat' }, { prefix: 'shirt_yoke_', kind: 'yoke' },
  { prefix: 'shirt_hem_', kind: 'hem' }, { prefix: 'panjabi_hem_', kind: 'hem' }, { prefix: 'shirt_front_', kind: 'kurta' }, { prefix: 'panjabi_front_', kind: 'kurta' },
  { prefix: 'fit_', kind: 'fit' }, { prefix: 'button_', kind: 'button' }, { prefix: 'panjabi_button_', kind: 'button' },
  { prefix: 'monogram_', kind: 'monogram' }, { prefix: 'contrast_', kind: 'contrast' }, { prefix: 'detail_', kind: 'detail' }, { prefix: 'generic_detail_', kind: 'detail' },
  { prefix: 'suit_lapel_', kind: 'lapel' }, { prefix: 'suit_satin_', kind: 'satin' }, { prefix: 'suit_shoulder_', kind: 'shoulder' }, { prefix: 'suit_buttoning_', kind: 'buttoning' }, { prefix: 'suit_vent_', kind: 'vent' }, { prefix: 'suit_sleeve_button_', kind: 'buttoning' }, { prefix: 'suit_lining_', kind: 'lining' },
  { prefix: 'trouser_front_', kind: 'trouser' }, { prefix: 'trouser_waist_', kind: 'trouser' }, { prefix: 'trouser_bottom_', kind: 'trouser' }, { prefix: 'pant_front_', kind: 'trouser' }, { prefix: 'pant_waist_', kind: 'trouser' }, { prefix: 'pant_belt_', kind: 'trouser' }, { prefix: 'pant_side_', kind: 'trouser' }, { prefix: 'pant_double_side_', kind: 'trouser' }, { prefix: 'pant_suspender_', kind: 'trouser' }, { prefix: 'pant_bottom_', kind: 'trouser' }, { prefix: 'pant_lining_', kind: 'lining' },
  { prefix: 'pant_fly_', kind: 'fly' }, { prefix: 'pant_crease_', kind: 'crease' }, { prefix: 'pant_rise_', kind: 'rise' },
  { prefix: 'panjabi_slit_', kind: 'kurta' }, { prefix: 'panjabi_embroidery_', kind: 'embroidery' }, { prefix: 'panjabi_fabric_weight_', kind: 'fabric' }, { prefix: 'panjabi_lining_', kind: 'lining' },
];

const legacyIconAliases: Record<string, string> = {
  collar_type_spread: 'shirt_collar_spread',
  collar_type_spread_collar: 'shirt_collar_spread',
  cuff_type_french_cuff: 'shirt_cuff_french',
  pocket_type_no_pocket: 'shirt_pocket_none',
  placket_style_hidden_placket: 'shirt_placket_hidden',
  lapel_design_notch_lapel: 'suit_lapel_notch',
  front_pocket_slash_pocket: 'pant_front_pocket_slash',
  back_pocket_no_pocket: 'pant_back_pocket_none',
};

export const builtInDesignIconKeys = collectBuiltInDesignIconKeys();
export const registeredDesignIconKeys = new Set([fallbackDesignIconKey, ...builtInDesignIconKeys]);

export function hasDesignSvgIcon(svgIconKey?: string | null): boolean {
  const iconKey = svgIconKey?.trim();
  return Boolean(iconKey && (registeredDesignIconKeys.has(iconKey) || registeredDesignIconKeys.has(legacyIconAliases[iconKey] ?? '')));
}

export function resolveDesignSvgIconKey(svgIconKey?: string | null): string {
  const iconKey = svgIconKey?.trim();
  if (!iconKey) return fallbackDesignIconKey;
  if (registeredDesignIconKeys.has(iconKey)) return iconKey;
  const legacyIconKey = legacyIconAliases[iconKey];
  return legacyIconKey && registeredDesignIconKeys.has(legacyIconKey) ? legacyIconKey : fallbackDesignIconKey;
}

export function iconSpecFromKey(iconKey: string): IconSpec {
  const matchedPrefix = prefixSpecs.find((prefixSpec) => iconKey.startsWith(prefixSpec.prefix));
  return matchedPrefix ? { kind: matchedPrefix.kind, variant: iconKey.slice(matchedPrefix.prefix.length) } : { kind: 'generic', variant: iconKey };
}

function collectBuiltInDesignIconKeys(): string[] {
  return Array.from(new Set(Object.values(builtInDesignCatalog).flatMap((categories) => categories.flatMap((category) => category.options.map((option) => option.svgIconKey))))).sort();
}
