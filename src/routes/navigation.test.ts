import { describe, expect, it } from 'vitest';
import { appNavigation, navigationForRole } from './navigation';

describe('appNavigation', () => {
  it('uses the shorter professional sidebar menu with Dashboard last', () => {
    expect(appNavigation.map((item) => item.label)).toEqual([
      'Home',
      'New Order',
      'Ready Product',
      'Customers',
      'Orders',
      'Production',
      'Payments',
      'Reports',
      'Settings',
      'Dashboard',
    ]);
  });

  it('keeps setup screens out of the top-level sidebar', () => {
    const labels = appNavigation.map((item) => item.label);

    expect(labels).not.toContain('Design Library');
    expect(labels).not.toContain('Measurements');
    expect(labels[labels.length - 1]).toBe('Dashboard');
  });

  it('shows only Home, New Order, and Ready Product for regular order staff', () => {
    expect(navigationForRole('staff').map((item) => item.label)).toEqual([
      'Home',
      'New Order',
      'Ready Product',
    ]);
  });

  it('shows full owner administration including Settings and Dashboard', () => {
    expect(navigationForRole('owner').map((item) => item.label)).toEqual([
      'Home',
      'New Order',
      'Ready Product',
      'Customers',
      'Orders',
      'Production',
      'Payments',
      'Reports',
      'Settings',
      'Dashboard',
    ]);
  });

  it('keeps managers focused on operational business sections', () => {
    expect(navigationForRole('manager').map((item) => item.label)).toEqual([
      'Home',
      'New Order',
      'Ready Product',
      'Customers',
      'Orders',
      'Production',
      'Payments',
      'Reports',
    ]);
  });

  it('keeps production roles away from payments, reports, settings, and dashboard', () => {
    expect(navigationForRole('tailor').map((item) => item.label)).toEqual([
      'Home',
      'Ready Product',
      'Production',
    ]);
  });

  it('does not use the dashboard count label in the sidebar', () => {
    expect(appNavigation.map((item) => item.label)).not.toContain('Total Customers');
  });
});
