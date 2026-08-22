import { describe, expect, it } from 'vitest';
import { toCsv } from './csvExport';

describe('toCsv', () => {
  it('exports headers and safely escapes commas, quotes, and new lines', () => {
    expect(toCsv(['Customer', 'Due'], [['Rahim, Jr.', 700], ['"Nila"\nAkter', 0]])).toBe(
      'Customer,Due\r\n"Rahim, Jr.",700\r\n"""Nila""\nAkter",0',
    );
  });
});
