/// <reference types="node" />

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtInGarmentDesignModels } from './features/design-models/garmentDesignModels';

describe('compact software workspace contract', () => {
  it('defines the centralized old-ERP palette', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/index.css'), 'utf8');
    const tokens = [
      '--app-bg: #ECEFF2',
      '--panel-bg: #FFFFFF',
      '--panel-muted: #F3F5F6',
      '--border: #B9C5CC',
      '--border-soft: #D5DDE3',
      '--panel-border: #B9C5CC',
      '--input-border: #AEB8BF',
      '--section-heading: #08636B',
      '--warning-bg: #FFF4D6',
      '--error-bg: #FFECEC',
      '--sidebar-bg: #063F46',
      '--topbar-bg: #06464D',
      '--primary: #0B4F57',
      '--primary-hover: #063F46',
      '--text-main: #17212B',
      '--text-muted: #52616F',
      '--input-bg: #FFFFFF',
      '--table-header: #EEF3F6',
    ];

    tokens.forEach((token) => expect(css).toContain(token));
    expect(css).toContain('[data-software-shell] main');
    expect(css).toContain('min-width: 0');
    expect(css).toContain('.software-page-header');
    expect(css).toContain('.software-panel-title');
    expect(css).toContain('.software-form-grid');
  });

  it('keeps the New Order workspace as one page with seven named software sections', () => {
    const source = readFileSync(join(process.cwd(), 'src/pages/NewOrderPage.tsx'), 'utf8');
    [
      'Garment Selection',
      'Measurement',
      'Notes & Design',
      'Contact Details',
      'Payment & Delivery',
      'Preview',
      'Confirm',
    ].forEach((section) => expect(source).toContain(`'${section}'`));
    expect(source).toContain('data-testid="new-order-software-toolbar"');
    expect(source).toContain('data-testid="one-page-order-entry"');
    expect(source).toContain('data-testid={`order-section-${number}`}');
    expect(source).toContain('data-testid="notes-design-columns"');
    expect(source).toContain('data-testid="order-action-bar"');
    expect(source).toContain('Customer ID:');
    expect(source).toContain('Clear Draft');
    expect(source).toContain('Customer Details');
    expect(source).toContain('Item Details');
    expect(source).toContain('Payment & Delivery');
  });

  it('defines an isolated one-page A4 agreement and one-page print-copy contract', () => {
    const source = readFileSync(join(process.cwd(), 'src/pages/NewOrderPage.tsx'), 'utf8');
    const css = readFileSync(join(process.cwd(), 'src/styles/index.css'), 'utf8');
    const printCss = readFileSync(join(process.cwd(), 'src/features/printing/printStyles.css'), 'utf8');

    expect(source).toContain('data-testid="final-a4-agreement"');
    expect(source).toContain('data-a4-page-count="1"');
    expect(source).toContain('Print Agreement / Order Sheet');
    expect(css).toContain('.agreement-sheet');
    expect(css).toContain('width: 210mm');
    expect(css).toContain('height: 297mm');
    expect(printCss).toContain('size: A4 portrait');
    expect(printCss).toContain('.print-document');
    expect(printCss).not.toMatch(/aside,\s*\n\s*nav,\s*\n\s*header/);
  });
  it('maps every design model to a distinct local image that exists under public', () => {
    const models = Object.values(builtInGarmentDesignModels).flat();
    const paths = models.map((model) => model.previewImage);

    expect(models).toHaveLength(16);
    expect(new Set(paths).size).toBe(16);
    paths.forEach((path) => {
      expect(path).toMatch(/^\/design-assets\/(shirt|suit|pant|panjabi)\/models\/[a-z0-9-]+\.jpg$/);
      expect(path).not.toContain('/public/');
      expect(existsSync(join(process.cwd(), 'public', path.replace(/^\//, ''))), path).toBe(true);
    });
    const hashes = paths.map((path) => createHash('sha256')
      .update(readFileSync(join(process.cwd(), 'public', path.replace(/^\//, ''))))
      .digest('hex'));
    expect(new Set(hashes).size).toBe(16);
  });
});
