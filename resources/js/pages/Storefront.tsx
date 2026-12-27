import { useEffect, useState } from 'react';
import { NavbarBrand } from '../components/cms/NavbarBrand';
import { renderCmsSection } from '../components/cms/ComponentRegistry';
import {
  DEFAULT_NAVBAR_DATA,
  parseNavbarPresets,
  type NavbarData,
  type NavbarPreset,
  type PageSection,
  type StoreTheme,
} from '../components/cms/types';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function Storefront({ slug = 'home' }: { slug?: string }) {
  const [theme, setTheme] = useState<StoreTheme>({
    primary_color: '#8B5A2B',
    accent_color: '#D97757',
    bg_color: '#FAF8F5',
    surface_color: '#FFFFFF',
    text_color: '#1F2937',
    font_pair: 'Sans',
  });
  const [sections, setSections] = useState<PageSection[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [storeName, setStoreName] = useState('Brand Store');
  const [navbarPresets, setNavbarPresets] = useState<NavbarPreset[]>([
    { id: 'default', name: 'Navbar Utama', config: DEFAULT_NAVBAR_DATA },
  ]);
  const [pageNavbarId, setPageNavbarId] = useState('default');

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
    if (token) {
      fetch('/api/v1/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((res) => {
          if (res?.success && res?.data) setUser(res.data);
          else localStorage.removeItem('noora_token');
        })
        .catch(() => {});
    }

    fetch('/api/v1/storefront/config')
      .then((r) => r.json())
      .then((res) => {
        if (res?.data?.theme) {
          setTheme(res.data.theme);
        }
        const loaded = parseNavbarPresets(res?.data?.navbar?.config_json);
        setNavbarPresets(loaded);
      })
      .catch(() => {});

    fetch(`/api/v1/pages/${slug}`)
      .then((r) => {
        if (r.status === 404 && slug !== 'home') {
          setNotFound(true);
          return null;
        }
        return r.json();
      })
      .then((res) => {
        if (res?.success && res?.data?.sections_json) {
          const parsed = JSON.parse(res.data.sections_json);
          if (Array.isArray(parsed)) setSections(parsed);
          if (res.data.navbar_id) setPageNavbarId(res.data.navbar_id);
        }
      })
      .catch(() => {});
  }, [slug]);

  const handleLogout = async () => {
    const token = localStorage.getItem('noora_token');
    if (token) {
      await fetch('/api/v1/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      localStorage.removeItem('noora_token');
    }
    setUser(null);
  };

  const navbar: NavbarData =
    (navbarPresets.find((p) => p.id === pageNavbarId) || navbarPresets[0])?.config || DEFAULT_NAVBAR_DATA;

  return (
    <div
      className="min-h-screen transition-colors"
      style={{ backgroundColor: theme.bg_color, color: theme.text_color }}
    >
      {navbar.showAnnouncement && navbar.announcementText && (
        <div
          className="px-4 py-2 text-center text-xs font-medium text-white"
          style={{ backgroundColor: navbar.announcementBgColor || theme.accent_color }}
        >
          {navbar.announcementText}
        </div>
      )}
      <header
        className="sticky top-0 z-20 border-b border-black/10 px-6 py-4 backdrop-blur"
        style={{
          backgroundColor: navbar.bgColor || theme.surface_color,
          color: navbar.textColor || theme.text_color,
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <a
            href="/"
            className="text-xl"
            style={{ color: navbar.textColor || theme.primary_color }}
          >
            <NavbarBrand
              storeName={storeName}
              display={navbar.brandDisplay}
              iconKey={navbar.brandIcon}
              logoUrl={navbar.brandLogoUrl}
            />
          </a>
          <nav className="flex items-center gap-4 text-sm font-medium">
            {navbar.links.map((l) => (
              <a key={l.id} href={l.href} className="hover:opacity-75">
                {l.label}
              </a>
            ))}
            {user ? (
              <>
                <a
                  href="/dashboard"
                  className="rounded-md px-3 py-1.5 text-white"
                  style={{ backgroundColor: theme.primary_color }}
                >
                  Dashboard
                </a>
                <button onClick={handleLogout} className="text-xs opacity-70 hover:opacity-100">
                  Logout ({user.name})
                </button>
              </>
            ) : (
              <a
                href="/account"
                className="rounded-md px-4 py-1.5 text-white"
                style={{ backgroundColor: theme.primary_color }}
              >
                Account
              </a>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16">
        <section
          className="rounded-2xl border border-black/10 p-10 md:p-16 space-y-5"
          style={{ backgroundColor: theme.surface_color }}
        >
          {notFound ? (
            <div className="py-12 text-center">
              <h1 className="text-3xl font-bold">404 - Halaman Tidak Ditemukan</h1>
              <p className="mt-2 text-sm opacity-75">Halaman "{slug}" belum tersedia di CMS.</p>
              <a
                href="/"
                className="mt-6 inline-block rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
                style={{ backgroundColor: theme.primary_color }}
              >
                Kembali ke Beranda
              </a>
            </div>
          ) : sections.length > 0 ? (
            sections.map((s) => renderCmsSection(s, theme))
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: theme.accent_color }}>
                Koleksi Terbaru
              </p>
              <h1 className="max-w-2xl text-4xl font-bold leading-tight md:text-5xl">
                Produk Pilihan untuk Aktivitas Harian hingga Acara Spesial
              </h1>
              <p className="max-w-xl text-base opacity-80">
                Pesan langsung melalui katalog dan konfirmasi mudah via WhatsApp.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <a
                  href="/katalog"
                  className="rounded-lg px-6 py-3 text-sm font-semibold text-white"
                  style={{ backgroundColor: theme.primary_color }}
                >
                  Lihat Katalog Produk
                </a>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
