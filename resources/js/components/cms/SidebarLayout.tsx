import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, LogOut, PanelLeftClose, PanelLeftOpen, type LucideIcon } from 'lucide-react';

export interface SidebarMenuItem {
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

interface SidebarLayoutProps {
  title: string;
  subtitle: string;
  items: SidebarMenuItem[];
  activeKey: string;
  children: ReactNode;
}

/**
 * Shared collapsible inset sidebar layout (sidebar-08 style) for Admin & Customer workspaces.
 */
export function SidebarLayout({ title, subtitle, items, activeKey, children }: SidebarLayoutProps) {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [storeName, setStoreName] = useState('Brand Store');
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    fetch('/api/v1/public/globals')
      .then((r) => r.json())
      .then((res) => {
        const item = (res?.data || []).find((g: { setting_key: string; value_json: string }) => g.setting_key === 'site_identity');
        if (item?.value_json) {
          const parsed = JSON.parse(item.value_json);
          if (parsed?.store_name) setStoreName(parsed.store_name);
        }
      })
      .catch(() => {});

    const token = localStorage.getItem('noora_token');
    fetch('/api/v1/auth/me', {
      credentials: 'same-origin',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res?.data) setUser(res.data);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem('noora_token');
    await fetch('/api/v1/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    localStorage.removeItem('noora_token');
    window.location.href = '/account';
  };

  const initials = (user?.name || 'US')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-zinc-100 text-zinc-900">
      {!collapsed && (
        <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col justify-between p-3">
          <div className="flex min-h-0 flex-1 flex-col">
            <a
              href="/"
              className="mb-2 flex shrink-0 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{storeName}</span>
            </a>
            <div className="flex shrink-0 items-center justify-between px-3 py-2">
              <div>
                <p className="text-sm font-bold tracking-tight text-zinc-900">{title}</p>
                <p className="text-[11px] text-zinc-500">{subtitle}</p>
              </div>
              <button
                onClick={() => setCollapsed(true)}
                title="Sembunyikan Sidebar"
                className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>

            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto pr-1">
              {items.map(({ key, label, href, icon: Icon }) => {
                const active = activeKey === key;
                return (
                  <a
                    key={key}
                    href={href}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-zinc-900 text-white shadow-xs'
                        : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="shrink-0 border-t border-zinc-200 pt-3">
            <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 hover:bg-zinc-200/70">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold text-white">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-900">{user?.name || 'User'}</p>
                  <p className="truncate text-[11px] text-zinc-500">{user?.email || ''}</p>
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
      )}

      <main className={`flex-1 p-3 ${collapsed ? '' : 'pl-0'}`}>
        <div className="min-h-full rounded-xl border border-zinc-200 bg-white p-6 shadow-xs">
          {collapsed && (
            <div className="mb-4 flex items-center gap-2 border-b border-zinc-100 pb-3">
              <button
                onClick={() => setCollapsed(false)}
                title="Tampilkan Sidebar"
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
              >
                <PanelLeftOpen className="h-4 w-4" />
                <span>Menu</span>
              </button>
            </div>
          )}
          <div className="w-full">{children}</div>
        </div>
      </main>
    </div>
  );
}
