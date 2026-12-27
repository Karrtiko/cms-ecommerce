import { useState } from 'react';
import { AdminSidebarLayout, type AdminMenuKey } from './AdminSidebarLayout';
import { PageManager } from './PageManager';
import { ProductManager } from './ProductManager';
import { OrderManager } from './OrderManager';
import { UserManager } from './UserManager';
import { CustomerManager } from './CustomerManager';

export function AdminWorkspace({ initialMenu }: { initialMenu: AdminMenuKey }) {
  const [menu, setMenu] = useState<AdminMenuKey>(initialMenu);

  return (
    <AdminSidebarLayout activeMenu={menu} onSelectMenu={setMenu}>
      {menu === 'pages' && <PageManager />}
      {menu === 'products' && <ProductManager />}
      {menu === 'orders' && <OrderManager />}
      {menu === 'users' && <UserManager />}
      {menu === 'customers' && <CustomerManager />}
    </AdminSidebarLayout>
  );
}
