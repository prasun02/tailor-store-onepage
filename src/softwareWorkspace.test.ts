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
      '--app-bg: #E9EEF2',
      '--panel-bg: #FFFFFF',
      '--panel-muted: #F6F8FA',
      '--border: #B8C4CC',
      '--border-soft: #D5DDE3',
      '--sidebar-bg: #05343A',
      '--topbar-bg: #073B42',
      '--primary: #07545B',
      '--primary-hover: #053F45',
      '--text-main: #17212B',
      '--text-muted: #52616F',
      '--input-bg: #FFFFFF',
      '--table-header: #EEF3F6',
    ];

    tokens.forEach((token) => expect(css).toContain(token));
    expect(css).toContain('[data-software-shell] main');
    expect(css).toContain('min-width: 0');
  });

  it('keeps the New Order workspace as six named software sections', () => {
    const source = readFileSync(join(process.cwd(), 'src/pages/NewOrderPage.tsx'), 'utf8');
    [
      'Customer Info',
      'Garment + Design Model',
      'Design Details',
      'Measurement + Fabric',
      'Payment + Delivery',
      'Preview + Confirm',
    ].forEach((section) => expect(source).toContain(`'${section}'`));
    expect(source).toContain('data-testid="new-order-software-toolbar"');
    expect(source).toContain('data-testid="compact-order-panel"');
    expect(source).toContain('data-testid="order-action-bar"');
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