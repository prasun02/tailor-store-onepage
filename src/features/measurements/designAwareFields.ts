import { styleValuesFromDesignSnapshot } from '../design-selection/designSelectionUtils';
import type { MeasurementField } from './types';

export type DesignMeasurementSection = {
  title: string;
  fields: MeasurementField[];
};

export function measurementFieldIsRelevant(field: MeasurementField, designSnapshot: unknown): boolean {
  const styleValues = styleValuesFromDesignSnapshot(designSnapshot);
  const selectedSleeve = displayValue(styleValues.sleeve_type ?? styleValues.sleeve_cuff_style).toLowerCase();
  const selectedCuff = displayValue(styleValues.cuff_type).toLowerCase();
  const token = normalizedToken(`${field.field_key} ${field.label}`);
  const hidesWristAndCuff = selectedSleeve.includes('short sleeve')
    || selectedSleeve.includes('half sleeve')
    || selectedSleeve.includes('sleeveless');
  const needsFrenchCuffMeasurement = selectedCuff.includes('french cuff');

  if (hidesWristAndCuff && !needsFrenchCuffMeasurement && (token.includes('wrist') || token.includes('cuff'))) {
    return false;
  }

  return true;
}

export function relevantMeasurementFields(fields: MeasurementField[], designSnapshot: unknown): MeasurementField[] {
  return fields.filter((field) => measurementFieldIsRelevant(field, designSnapshot));
}

export function measurementSectionsForGarment(
  garmentName: string,
  fields: MeasurementField[],
): DesignMeasurementSection[] {
  const normalizedGarment = garmentName.toLowerCase();

  if (normalizedGarment.includes('suit') || normalizedGarment.includes('blazer')) {
    const trouserFields = fields.filter(isTrouserField);
    const trouserFieldIds = new Set(trouserFields.map((field) => field.id));
    const jacketFields = fields.filter((field) => !trouserFieldIds.has(field.id));

    return [
      { title: 'Jacket Measurements', fields: jacketFields },
      { title: 'Trouser Measurements', fields: trouserFields },
    ].filter((section) => section.fields.length > 0);
  }

  if (normalizedGarment.includes('pant') || normalizedGarment.includes('trouser')) {
    return [{ title: 'Trouser Measurements', fields }];
  }

  if (normalizedGarment.includes('panjabi') || normalizedGarment.includes('punjabi') || normalizedGarment.includes('kurta')) {
    return [{ title: 'Panjabi Measurements', fields }];
  }

  return [{ title: 'Garment Measurements', fields }];
}

function isTrouserField(field: MeasurementField): boolean {
  const token = normalizedToken(`${field.field_key} ${field.label}`);
  return [
    'trouser',
    'pant',
    'inseam',
    'outseam',
    'thigh',
    'knee',
    'bottom',
    'rise',
  ].some((hint) => token.includes(hint));
}

function normalizedToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '_');
}

function displayValue(value: unknown): string {
  if (Array.isArray(value)) return value.map(displayValue).filter(Boolean).join(' ');
  if (typeof value === 'string') return value;
  return '';
}
