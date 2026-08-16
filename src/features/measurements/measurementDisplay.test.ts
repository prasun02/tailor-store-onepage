import { describe, expect, it } from 'vitest';
import {
  buildMeasurementSnapshot,
  convertMeasurementValue,
  convertMeasurementValues,
  formatMeasurementUnit,
  formatMeasurementValue,
  measurementDisplayEntries,
  measurementUnitName,
} from './measurementDisplay';

describe('measurement unit display and conversion', () => {
  it('uses one-decimal precision when converting between inches and centimeters', () => {
    expect(convertMeasurementValue(40, 'inch', 'cm')).toBe(101.6);
    expect(convertMeasurementValue(102, 'cm', 'inch')).toBe(40.2);
    expect(convertMeasurementValues({ chest: '40', note: 'relaxed' }, 'inch', 'cm')).toEqual({
      chest: 101.6,
      note: 'relaxed',
    });
  });

  it('uses short units for values and plural units for explanatory copy', () => {
    expect(formatMeasurementUnit('inch')).toBe('in');
    expect(formatMeasurementUnit('centimeters')).toBe('cm');
    expect(formatMeasurementValue(29, 'inch')).toBe('29 in');
    expect(formatMeasurementValue(73.7, 'cm')).toBe('73.7 cm');
    expect(measurementUnitName('inch')).toBe('inches');
    expect(measurementUnitName('cm')).toBe('centimeters');
  });

  it('creates immutable self-describing entries and reads them for summaries and print', () => {
    const snapshot = buildMeasurementSnapshot(
      { chest: 40, shirt_length: 29 },
      'inch',
      { chest: 'Body Chest', shirt_length: 'Shirt Length' },
    );

    expect(snapshot).toEqual({
      chest: { fieldKey: 'chest', label: 'Body Chest', value: 40, unit: 'inches' },
      shirt_length: { fieldKey: 'shirt_length', label: 'Shirt Length', value: 29, unit: 'inches' },
    });
    expect(measurementDisplayEntries(snapshot)).toEqual([
      { key: 'chest', label: 'Body Chest', value: '40 in' },
      { key: 'shirt_length', label: 'Shirt Length', value: '29 in' },
    ]);
    expect(measurementDisplayEntries(
      { chest: 40, keyMeasurements: [{ label: 'Waist', value: 34 }] },
      'inch',
    )).toEqual([
      { key: 'chest', label: 'Chest', value: '40 in' },
      { key: 'keyMeasurements', label: 'Key Measurements', value: 'Waist: 34 in' },
    ]);
  });
});