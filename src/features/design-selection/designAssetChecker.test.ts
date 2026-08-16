/// <reference types="node" />

import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('design asset checker', () => {
  it('audits every catalog and model image without missing files', () => {
    const result = spawnSync(
      process.execPath,
      [join(process.cwd(), 'scripts', 'check-design-assets.mjs')],
      { cwd: process.cwd(), encoding: 'utf8' },
    );

    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toMatch(/Design assets required: \d+/);
    expect(result.stdout).toMatch(/Design assets found: \d+/);
    expect(result.stdout).toMatch(/Design assets missing: 0/);
    expect(result.stdout).toMatch(/Design assets unused: \d+/);
    expect(result.stdout).toMatch(/waistcoat: 39/);
  });
});
