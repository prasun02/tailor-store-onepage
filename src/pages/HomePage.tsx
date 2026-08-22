import { Banknote, CalendarCheck, CheckCircle2, Home, Search, Scissors, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { appBrand } from '../app/brand';
import { PageScaffold } from '../components/PageScaffold';
import { useShop } from '../features/shop/shopContext';
import type { ShopRole } from '../types/database';
import {
  ORDER_ENTRY_ROLES,
  PAYMENT_ROLES,
  SEARCH_DELIVERY_ROLES,
  hasAnyRole,
} from '../utils/authorization';

type QuickAction = {
  label: string;
  description: string;
  to: string;
  icon: LucideIcon;
  allowedRoles: ReadonlyArray<ShopRole>;
};

const quickActions: QuickAction[] = [
  {
    label: 'New Order',
    description: 'Start customer and garment entry',
    to: '/orders/new',
    icon: Scissors,
    allowedRoles: ORDER_ENTRY_ROLES,
  },
  {
    label: 'Ready Product',
    description: 'Find and deliver ready customer garments',
    to: '/token-search',
    icon: Search,
    allowedRoles: SEARCH_DELIVERY_ROLES,
  },
  {
    label: 'Today Delivery',
    description: 'Open the current delivery queue',
    to: '/deliveries',
    icon: CalendarCheck,
    allowedRoles: SEARCH_DELIVERY_ROLES,
  },
  {
    label: 'Due Payments',
    description: 'Review balances awaiting payment',
    to: '/payments',
    icon: Banknote,
    allowedRoles: PAYMENT_ROLES,
  },
];

export function HomePage() {
  const { currentRole, currentShop } = useShop();
  const visibleActions = quickActions.filter((action) => hasAnyRole(currentRole, action.allowedRoles));

  return (
    <PageScaffold title={appBrand.name} description="Tailoring Order & Production Desk" icon={Home}>
      <section className="software-panel" aria-labelledby="home-quick-actions">
        <h2 id="home-quick-actions" className="software-panel-title">Quick actions</h2>
        <div className="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-4">
          {visibleActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="group flex min-h-20 items-start gap-3 border border-[var(--panel-border)] bg-white p-3 text-left hover:border-[var(--section-heading)] hover:bg-slate-50"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-brand-200 bg-brand-50 text-brand-800">
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
                <span>
                  <strong className="block text-sm font-semibold text-brand-900">{action.label}</strong>
                  <span className="mt-1 block text-xs leading-4 text-slate-600">{action.description}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="software-panel" aria-labelledby="home-system-status">
        <h2 id="home-system-status" className="software-panel-title">System status</h2>
        <div className="grid gap-px bg-[var(--panel-border)] sm:grid-cols-3">
          <StatusItem icon={CheckCircle2} label="Workspace" value="Ready for data entry" />
          <StatusItem icon={ShieldCheck} label="Access" value={currentRole ? currentRole[0].toUpperCase() + currentRole.slice(1) : 'No active role'} />
          <StatusItem icon={Home} label="Shop" value={currentShop?.name ?? 'Active shop'} />
        </div>
      </section>
    </PageScaffold>
  );
}

function StatusItem({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 bg-white p-3">
      <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-700" />
      <div>
        <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-0.5 text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  );
}
