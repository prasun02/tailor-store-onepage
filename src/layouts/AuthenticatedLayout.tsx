import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { appBrand } from '../app/brand';
import { BrandMark } from '../components/BrandMark';
import { GlobalOrderSearch } from '../components/GlobalOrderSearch';
import { useAuth } from '../features/auth/authContext';
import { useShop } from '../features/shop/shopContext';
import { resolveShopBrand, useShopBrand } from '../features/printing/useShopBrand';
import type { ShopBrand } from '../features/printing/printModel';
import { navigationForRole, type NavigationItem } from '../routes/navigation';
import { cn } from '../utils/cn';

export function AuthenticatedLayout() {
  const { signOut, user } = useAuth();
  const { currentRole, currentShop, currentShopId, hasMultipleShops, memberships, setCurrentShopId } = useShop();
  const brandQuery = useShopBrand(currentShopId, currentShop);
  const shellBrand = resolveShopBrand(brandQuery.data, currentShop);
  const navigationItems = navigationForRole(currentRole);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <div data-software-shell className="min-h-screen min-w-0 bg-[var(--app-bg)] text-slate-950 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)]">
      <aside className="no-print sticky top-0 hidden h-screen min-w-0 flex-col border-r border-slate-700 bg-[var(--sidebar-bg)] px-2 py-2.5 text-white lg:flex">
        <BrandLockup brand={shellBrand} />
        <nav className="mt-2 flex-1 space-y-0.5 overflow-y-auto pb-2" aria-label="Main navigation">
          {navigationItems.map((item) => (
            <DesktopNavItem key={item.to} item={item} />
          ))}
        </nav>
        <BusinessInfo email={user?.email} brand={shellBrand} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-700 bg-[var(--topbar-bg)] text-white no-print lg:static">
          <div className="flex min-h-12 items-center gap-2 px-3 lg:px-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileNavOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-brand-50 shadow-sm transition hover:bg-white/15 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu aria-hidden="true" className="h-5 w-5" />
              </button>
              <div className="lg:hidden">
                <BrandLockup compact brand={shellBrand} />
              </div>
              <div className="hidden min-w-0 items-center gap-3 text-sm text-brand-100 lg:flex">
                <Menu aria-hidden="true" className="h-4 w-4 flex-none text-accent-500" />
                {hasMultipleShops ? (
                  <select
                    aria-label="Select shop"
                    value={currentShopId ?? ''}
                    onChange={(event) => setCurrentShopId(event.target.value)}
                    className="min-h-8 rounded-sm border border-white/20 bg-brand-800 px-2 text-xs font-medium text-white outline-none focus:border-white/50"
                  >
                    {memberships.map((membership) => (
                      <option key={membership.shop_id} value={membership.shop_id}>
                        {resolveShopBrand(null, membership.shop).name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="flex min-w-0 items-center gap-2 text-xs text-brand-50">
                    <strong className="truncate font-semibold">{shellBrand.name}</strong>
                    <span className="hidden border-l border-white/20 pl-2 text-brand-100 xl:inline">{shellBrand.phone ?? 'No phone set'}</span>
                  </span>
                )}
              </div>
            </div>
            <GlobalOrderSearch />
            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden max-w-56 truncate border-l border-white/20 px-2 text-xs text-brand-50 sm:block">
                {user?.email ?? 'Signed out'}
              </span>
              {user ? (
                <button
                  type="button"
                  title="Sign out"
                  onClick={() => void signOut()}
                  className="flex h-8 w-8 items-center justify-center rounded-sm border border-white/20 bg-white/5 text-brand-50 hover:bg-white/10 focus:outline-none focus:ring-1 focus:ring-white/50"
                >
                  <LogOut aria-hidden="true" className="h-5 w-5" />
                </button>
              ) : null}
            </div>
          </div>
        </header>

        <main className="w-full min-w-0 overflow-x-hidden px-2.5 py-3 sm:px-3 lg:px-4">
          <Outlet />
        </main>
      </div>

      {isMobileNavOpen ? (
        <div className="no-print fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <button type="button" className="absolute inset-0 bg-slate-950/55" aria-label="Close navigation" onClick={() => setIsMobileNavOpen(false)} />
          <aside className="relative flex h-full w-[min(17rem,88vw)] flex-col border-r border-slate-700 bg-[var(--sidebar-bg)] px-3 py-3 text-white">
            <div className="flex items-start justify-between gap-3">
              <BrandLockup brand={shellBrand} />
              <button type="button" onClick={() => setIsMobileNavOpen(false)} title="Close navigation" className="flex h-10 w-10 items-center justify-center rounded-lg text-brand-100 hover:bg-white/10">
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-2 flex-1 space-y-0.5 overflow-y-auto pb-2" aria-label="Mobile main navigation">
              {navigationItems.map((item) => (
                <DesktopNavItem key={item.to} item={item} onNavigate={() => setIsMobileNavOpen(false)} />
              ))}
            </nav>
            <BusinessInfo email={user?.email} brand={shellBrand} inline />
          </aside>
        </div>
      ) : null}
    </div>
  );
}

function BrandLockup({ brand, compact = false }: { brand: ShopBrand; compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex min-w-0 items-center gap-3">
        <BrandMark name={brand.name} logoUrl={brand.logo_url} compact className="bg-brand-800" />
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-2">
      <BrandMark name={brand.name} logoUrl={brand.logo_url} className="min-w-0 w-full bg-brand-800" />
      <div className="min-w-0">
        <p className="text-lg font-semibold leading-6 text-white">{brand.name}</p>
        <p className="mt-0.5 text-xs leading-5 text-brand-100">{appBrand.subtitle}</p>
      </div>
    </div>
  );
}

function BusinessInfo({ email, brand, inline = false }: { email?: string | null; brand: ShopBrand; inline?: boolean }) {
  return (
    <div className={cn('min-w-0 rounded-sm border border-white/10 bg-white/5 p-2 text-[0.7rem] text-brand-100', inline ? 'mt-auto' : 'mt-auto')}>
      <p className="text-[11px] font-semibold uppercase text-accent-100">Signed in</p>
      <p className="mt-0.5 truncate font-semibold leading-4 text-white">{email ?? 'Signed out'}</p>
      <div className="mt-2 min-w-0 border-t border-white/10 pt-2">
        <p className="font-semibold leading-5 text-brand-50">{brand.phone}</p>
        <p className="mt-0.5 truncate leading-4 text-brand-100">{brand.address}</p>
        <p className="mt-1 text-[10px] font-semibold text-accent-100">{appBrand.timezoneCurrency}</p>
      </div>
    </div>
  );
}

function DesktopNavItem({ item, onNavigate }: { item: NavigationItem; onNavigate?: () => void }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex min-h-9 items-center gap-2 rounded-sm border border-transparent px-2.5 text-sm font-medium',
          isActive
            ? 'border-slate-300 bg-white text-brand-900'
            : 'text-brand-100 hover:border-white/10 hover:bg-white/10 hover:text-white',
        )
      }
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
      {item.label}
    </NavLink>
  );
}

