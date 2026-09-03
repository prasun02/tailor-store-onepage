import {
  BarChart3,
  Banknote,
  ClipboardList,
  Gauge,
  Home,
  PackageCheck,
  Search,
  Scissors,
  Settings,
  Shirt,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import type { ShopRole } from '../types/database';
import {
  BUSINESS_MANAGEMENT_ROLES,
  DASHBOARD_ROLES,
  HOME_ROLES,
  ORDER_ENTRY_ROLES,
  PAYMENT_ROLES,
  PRODUCTION_ROLES,
  REPORT_ROLES,
  SEARCH_DELIVERY_ROLES,
  SETTINGS_ROLES,
  hasAnyRole,
} from '../utils/authorization';

export type NavigationItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  allowedRoles: ShopRole[];
};

export const appNavigation: NavigationItem[] = [
  { to: '/home', label: 'Home', icon: Home, allowedRoles: HOME_ROLES },
  { to: '/orders/new', label: 'New Order', icon: Scissors, allowedRoles: ORDER_ENTRY_ROLES },
  { to: '/token-search', label: 'Ready Product', icon: Search, allowedRoles: SEARCH_DELIVERY_ROLES },
  { to: '/customers', label: 'Total Customers', icon: UsersRound, allowedRoles: BUSINESS_MANAGEMENT_ROLES },
  { to: '/orders', label: 'Orders', icon: ClipboardList, allowedRoles: BUSINESS_MANAGEMENT_ROLES },
  { to: '/production', label: 'Production', icon: Shirt, allowedRoles: PRODUCTION_ROLES },
  { to: '/payments', label: 'Payments', icon: Banknote, allowedRoles: PAYMENT_ROLES },
  { to: '/reports', label: 'Reports', icon: BarChart3, allowedRoles: REPORT_ROLES },
  { to: '/settings', label: 'Settings', icon: Settings, allowedRoles: SETTINGS_ROLES },
  { to: '/dashboard', label: 'Dashboard', icon: Gauge, allowedRoles: DASHBOARD_ROLES },
];

export const deliveryNavigationItem: NavigationItem = { to: '/deliveries', label: 'Delivery Queue', icon: PackageCheck, allowedRoles: SEARCH_DELIVERY_ROLES };

export function navigationForRole(role: ShopRole | null | undefined): NavigationItem[] {
  return appNavigation.filter((item) => hasAnyRole(role, item.allowedRoles));
}

export const appLogoIcon = Scissors;
