import { AdminWorkspace } from '../components/cms/AdminWorkspace';
import type { AdminMenuKey } from '../components/cms/AdminSidebarLayout';
import { CustomerWorkspace, type CustomerMenuKey } from '../components/customer/CustomerWorkspace';

interface DashboardUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function Dashboard({
  user,
  section = 'dashboard',
}: {
  user: DashboardUser;
  section?: string;
}) {
  if (user.role !== 'admin') {
    return <CustomerWorkspace user={user} activeMenu={section as CustomerMenuKey} />;
  }

  return <AdminWorkspace activeMenu={section as AdminMenuKey} />;
}
