export type BuiltInGarmentDesignFamily = 'suit' | 'shirt' | 'pant' | 'panjabi' | 'waistcoat' | 'generic';

export type DesignSelectionType = 'single' | 'multiple';

export type GarmentDesignOption = {
  id: string;
  garmentType: BuiltInGarmentDesignFamily;
  categoryKey: string;
  optionKey: string;
  label: string;
  optionName: string;
  description: string;
  fallbackSvgIconKey: string;
  svgIconKey: string;
  thumbnailImage?: string | null;
  previewImage?: string | null;
  imageUrl?: string | null;
  isDefault?: boolean;
  sortOrder: number;
  metadata?: Record<string, unknown>;
};

export type GarmentDesignCategory = {
  id: string;
  garmentType: BuiltInGarmentDesignFamily;
  categoryKey: string;
  categoryName: string;
  description: string;
  selectionType: DesignSelectionType;
  required: boolean;
  sortOrder: number;
  options: GarmentDesignOption[];
};

export type DesignSelectionState = Record<string, string[]>;

export type SelectedGarmentDesignModelSnapshot = {
  modelKey: string;
  garmentType: BuiltInGarmentDesignFamily;
  modelName: string;
  description: string;
  useCase: string;
  thumbnailImage: string;
  previewImage: string;
  measurementProfile: string;
};

export type SelectedDesignOptionSnapshot = {
  optionKey: string;
  optionName: string;
  description: string;
  fallbackSvgIconKey: string;
  svgIconKey: string;
  thumbnailImage?: string | null;
  previewImage?: string | null;
  imageUrl?: string | null;
};

export type SelectedDesignCategorySnapshot = {
  categoryKey: string;
  categoryName: string;
  selectionType: DesignSelectionType;
  selectedOptions: SelectedDesignOptionSnapshot[];
};

export type SelectedDesignDetailsSnapshot = {
  source: 'built_in_catalog';
  garmentType: string;
  garmentFamily: BuiltInGarmentDesignFamily;
  designModel?: SelectedGarmentDesignModelSnapshot | null;
  modelKey?: string | null;
  modelName?: string | null;
  measurementProfile?: string | null;
  preview_image_url?: string | null;
  design_name: string;
  design_code: string;
  name: string;
  code: string;
  categories: SelectedDesignCategorySnapshot[];
  selectedCategories: SelectedDesignCategorySnapshot[];
  summary: string;
  summaryText: string;
  selectedDesignIconKeys: string[];
  selectedCategoryCount: number;
  selectedOptionCount: number;
  requiredCategoryCount: number;
  selectionTimestamp: string;
  selection_timestamp: string;
};
