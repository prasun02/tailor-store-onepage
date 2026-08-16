import type { MeasurementUnit } from '../../types/database';
import { displayEntries, labelFromKey, type DisplayEntry } from '../orders/orderDisplayUtils';

export type MeasurementSnapshotUnit = 'inches' | 'centimeters';

export type MeasurementSnapshotEntry = {
  fieldKey: string;
  label: string;
  value: unknown;
  unit: MeasurementSnapshotUnit;
};

export function formatMeasuredBy(userId: string | null | undefined): string {
  return userId ? `User ${userId.slice(0, 8)}` : 'Not recorded';
}

export function sortedValueKeys(...valueObjects: Record<string, unknown>[]): string[] {
  return Array.from(new Set(valueObjects.flatMap((valueObject) => Object.keys(valueObject)))).sort((left, right) => left.localeCompare(right));
}

export function formatMeasurementUnit(unit: MeasurementUnit | MeasurementSnapshotUnit): 'in' | 'cm' {
  return normalizeMeasurementUnit(unit) === 'cm' ? 'cm' : 'in';
}

export function measurementUnitName(unit: MeasurementUnit | MeasurementSnapshotUnit): MeasurementSnapshotUnit {
  return normalizeMeasurementUnit(unit) === 'cm' ? 'centimeters' : 'inches';
}

export function formatMeasurementValue(value: unknown, unit: MeasurementUnit | MeasurementSnapshotUnit): string {
  const displayValue = measurementValueText(value);
  return displayValue ? `${displayValue} ${formatMeasurementUnit(unit)}` : '';
}

export function convertMeasurementValue(value: number, fromUnit: MeasurementUnit, toUnit: MeasurementUnit): number {
  if (fromUnit === toUnit) return roundMeasurement(value);
  return roundMeasurement(fromUnit === 'inch' ? value * 2.54 : value / 2.54);
}

export function convertMeasurementValues(
  values: Record<string, unknown>,
  fromUnit: MeasurementUnit,
  toUnit: MeasurementUnit,
): Record<string, unknown> {
  if (fromUnit === toUnit) return { ...values };

  return Object.fromEntries(Object.entries(values).map(([key, value]) => {
    const numericValue = measurementNumber(value);
    return [key, numericValue === null ? value : convertMeasurementValue(numericValue, fromUnit, toUnit)];
  }));
}

export function buildMeasurementSnapshot(
  values: Record<string, unknown>,
  unit: MeasurementUnit,
  labels: Record<string, string> = {},
): Record<string, MeasurementSnapshotEntry> {
  return Object.fromEntries(Object.entries(values).map(([fieldKey, value]) => [
    fieldKey,
    {
      fieldKey,
      label: labels[fieldKey] ?? labelFromKey(fieldKey),
      value,
      unit: measurementUnitName(unit),
    },
  ]));
}

export function measurementDisplayEntries(
  values: Record<string, unknown>,
  fallbackUnit?: MeasurementUnit,
): DisplayEntry[] {
  return Object.entries(values).flatMap(([key, rawValue]) => {
    const snapshotEntry = measurementSnapshotEntry(rawValue);

    if (snapshotEntry) {
      const displayValue = formatMeasurementValue(snapshotEntry.value, snapshotEntry.unit);
      return displayValue
        ? [{ key: snapshotEntry.fieldKey, label: snapshotEntry.label, value: displayValue }]
        : [];
    }

    return displayEntries({ [key]: rawValue }).map((entry) => ({
      ...entry,
      value: fallbackUnit ? formatMeasurementValue(entry.value, fallbackUnit) : entry.value,
    }));
  });
}
function measurementSnapshotEntry(value: unknown): MeasurementSnapshotEntry | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;

  const record = value as Record<string, unknown>;
  const fieldKey = typeof record.fieldKey === 'string' ? record.fieldKey : '';
  const label = typeof record.label === 'string' ? record.label : '';
  const unit = record.unit === 'centimeters' || record.unit === 'inches' ? record.unit : null;

  return fieldKey && label && unit
    ? { fieldKey, label, value: record.value, unit }
    : null;
}

function normalizeMeasurementUnit(unit: MeasurementUnit | MeasurementSnapshotUnit): MeasurementUnit {
  return unit === 'cm' || unit === 'centimeters' ? 'cm' : 'inch';
}

function measurementNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value !== 'string' || !value.trim()) return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function measurementValueText(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value)) return String(roundMeasurement(value));
  if (typeof value === 'string') return value.trim();
  return '';
}

function roundMeasurement(value: number): number {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}
