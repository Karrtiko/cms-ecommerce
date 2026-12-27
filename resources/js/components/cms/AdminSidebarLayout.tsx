import { useEffect, useState, type ReactNode } from 'react';
import { LayoutTemplate, Package, ShoppingCart, Shield, Users, LogOut } from 'lucide-react';

export type AdminMenuKey = 'pages' | 'products' | 'orders' | 'users' | 'customers';

interface AdminSidebarLayoutProps {
  activeMenu: AdminMenuKey;
  onSelectMenu: (menu: AdminMenuKey) => void;
  children: ReactNode;
}

const MENU_ITEMS: { key: AdminMenuKey; label: string; icon: typeof LayoutTemplate }[] = [
  { key: 'pages', label: 'Halaman web', icon: LayoutTemplate },
  { key: 'products', label: 'Produk', icon: Package },
  { key: 'orders', label: 'Pesanan', icon: ShoppingCart },
  { key: 'users', label: 'User', icon: Shield },
  { key: 'customers', label: 'Pelanggan', icon: Users },
];

/**
 * Inset sidebar layout (sidebar-08 style) for the Admin workspace.
 */
export function AdminSidebarLayout({ activeMenu, onSelectMenu, children }: AdminSidebarLayoutProps) {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('noora_token');
    if (!token) return;
    fetch('/api/v1/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res?.data) setUser(res.data);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem('noora_token');
    if (token) {
      await fetch('/api/v1/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      localStorage.removeItem('noora_token');
    }
    window.location.href = '/';
  };

  const initials = (user?.name || 'AD')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-zinc-100 text-zinc-900">
      <aside className="flex w-64 shrink-0 flex-col justify-between p-3">
        <div>
          <div className="flex items-center justify-between px-3 py-2">
            <div>
              <p className="text-sm font-bold tracking-tight text-zinc-900">CMS Studio</p>
              <p className="text-[11px] text-zinc-500">Admin Workspace</p>
            </div>
          </div>

          <nav className="mt-4 space-y-1">
            {MENU_ITEMS.map(({ key, label, icon: Icon }) => {
              const active = activeMenu === key;
              return (
                <button
                  key={key}
                  onClick={() => onSelectMenu(key)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-zinc-900 text-white shadow-xs'
                      : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-zinc-200 pt-3">
          <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 hover:bg-zinc-200/70">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-zinc-900">{user?.name || 'Admin'}</p>
                <p className="truncate text-[11px] text-zinc-500">{user?.email || 'admin@example.com'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="rounded p-1 text-zinc-500 hover:bg-zinc-300/60 hover:text-zinc-900"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-3 pl-0">
        <div className="min-h-full rounded-xl border border-zinc-200 bg-white p-6 shadow-xs">
          <div className="mx-auto max-w-5xl">{children}</div>
        </div>
      </main>
    </div>
  );
}
