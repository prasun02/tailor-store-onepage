import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ShopRole } from '../types/database';
import { HomePage } from './HomePage';

const mocks = vi.hoisted(() => ({
  currentRole: 'owner' as ShopRole,
}));

vi.mock('../features/shop/shopContext', () => ({
  useShop: () => ({
    currentRole: mocks.currentRole,
    currentShop: { name: 'Faabrico Gulshan' },
  }),
}));

describe('HomePage', () => {
  beforeEach(() => {
    mocks.currentRole = 'owner';
  });

  it('shows the compact software landing actions and system status', () => {
    render(<HomePage />, { wrapper: MemoryRouter });

    expect(screen.getByRole('heading', { name: 'Faabrico' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /New Order/i })).toHaveAttribute('href', '/orders/new');
    expect(screen.getByRole('link', { name: /Search \/ Delivery/i })).toHaveAttribute('href', '/token-search');
    expect(screen.getByRole('link', { name: /Today Delivery/i })).toHaveAttribute('href', '/deliveries');
    expect(screen.getByRole('link', { name: /Due Payments/i })).toHaveAttribute('href', '/payments');
    expect(screen.getByRole('heading', { name: 'System status' })).toBeInTheDocument();
  });

  it('hides payment administration from regular order staff', () => {
    mocks.currentRole = 'staff';
    render(<HomePage />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: /New Order/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Search \/ Delivery/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Today Delivery/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Due Payments/i })).not.toBeInTheDocument();
  });
});
