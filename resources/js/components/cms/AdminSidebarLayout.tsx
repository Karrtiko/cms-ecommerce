import type { ReactNode } from 'react';
import {
  LayoutDashboard,
  LayoutTemplate,
  Package,
  ShoppingCart,
  Shield,
  Users,
} from 'lucide-react';
import { SidebarLayout, type SidebarMenuItem } from './SidebarLayout';

export type AdminMenuKey = 'dashboard' | 'pages' | 'product' | 'orders' | 'users' | 'customers';

const ADMIN_MENU_ITEMS: SidebarMenuItem[] = [
  { key: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { key: 'pages', label: 'Halaman web', href: '/dashboard/pages', icon: LayoutTemplate },
  { key: 'product', label: 'Produk', href: '/dashboard/product', icon: Package },
  { key: 'orders', label: 'Pesanan', href: '/dashboard/orders', icon: ShoppingCart },
  { key: 'users', label: 'User', href: '/dashboard/users', icon: Shield },
  { key: 'customers', label: 'Pelanggan', href: '/dashboard/customers', icon: Users },
];

export function AdminSidebarLayout({
  activeMenu,
  children,
}: {
  activeMenu: AdminMenuKey;
  children: ReactNode;
}) {
  return (
    <SidebarLayout
      title="Dashboard"
      subtitle="Admin Workspace"
      items={ADMIN_MENU_ITEMS}
      activeKey={activeMenu}
    >
      {children}
    </SidebarLayout>
  );
}
