import type { ComponentType } from 'react';
import { AdminSidebarLayout, type AdminMenuKey } from './AdminSidebarLayout';
import { PageManager } from './PageManager';
import { ProductManager } from './ProductManager';
import { OrderManager } from './OrderManager';
import { UserManager } from './UserManager';
import { CustomerManager } from './CustomerManager';

function DashboardHome() {
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">Dashboard</h1>
      <p className="text-sm text-zinc-500">
        Pilih menu di sidebar untuk mengelola halaman website, produk, pesanan, user, dan pelanggan.
      </p>
    </div>
  );
}

const SECTION_COMPONENTS: Record<AdminMenuKey, ComponentType> = {
  dashboard: DashboardHome,
  pages: PageManager,
  product: ProductManager,
  orders: OrderManager,
  users: UserManager,
  customers: CustomerManager,
};

export function AdminWorkspace({ activeMenu }: { activeMenu: AdminMenuKey }) {
  const Section = SECTION_COMPONENTS[activeMenu] || DashboardHome;

  return (
    <AdminSidebarLayout activeMenu={activeMenu}>
      <Section />
    </AdminSidebarLayout>
  );
}
