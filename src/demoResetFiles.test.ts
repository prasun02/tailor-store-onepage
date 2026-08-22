import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('customer demo reset files', () => {
  it('provides the manual reset SQL and preserves access/configuration tables by allowlist', () => {
    const sqlPath = resolve(process.cwd(), 'supabase/manual/reset_customer_demo_data.sql');
    expect(existsSync(sqlPath)).toBe(true);

    const sql = readFileSync(sqlPath, 'utf8');
    expect(sql).toContain("'customers'");
    expect(sql).toContain("'payments'");
    expect(sql).toContain("NOTIFY pgrst, 'reload schema';");
    expect(sql).not.toMatch(/truncate table[^;]*(shops|shop_members|garment_types)/i);
  });
});
