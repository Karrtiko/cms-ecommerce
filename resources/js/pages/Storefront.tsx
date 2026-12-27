import { useEffect, useState } from 'react';
import { renderCmsSection } from '../components/cms/ComponentRegistry';
import type { PageSection, StoreTheme } from '../components/cms/types';

interface ThemeConfig {
  primary_color: string;
  accent_color: string;
  bg_color: string;
  surface_color: string;
  text_color: string;
  font_pair: string;
}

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
  const [authModal, setAuthModal] = useState<'login' | 'register' | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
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
        }
      })
      .catch(() => {});
  }, [slug]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = authModal === 'register' ? '/api/v1/auth/register' : '/api/v1/auth/login';
    const payload = authModal === 'register' ? { name, email, password } : { email, password };
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (json?.success && json?.data?.token) {
      localStorage.setItem('noora_token', json.data.token);
      setUser(json.data.user);
      setAuthModal(null);
      window.location.href = '/admin/orders';
    } else {
      setAuthError(json?.message || 'Autentikasi gagal');
    }
  };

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

  return (
    <div
      className="min-h-screen transition-colors"
      style={{ backgroundColor: theme.bg_color, color: theme.text_color }}
    >
      <header
        className="sticky top-0 z-20 border-b border-black/10 px-6 py-4 backdrop-blur"
        style={{ backgroundColor: theme.surface_color }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <a href="/" className="text-xl font-bold tracking-tight" style={{ color: theme.primary_color }}>
            Brand Store
          </a>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <a href="/" className="hover:opacity-75">Beranda</a>
            <a href="/katalog" className="hover:opacity-75">Katalog</a>
            {user ? (
              <>
                <a href="/admin/builder" className="rounded-md border px-3 py-1.5 hover:bg-black/5">
                  CMS Studio
                </a>
                <a
                  href="/admin/orders"
                  className="rounded-md px-3 py-1.5 text-white"
                  style={{ backgroundColor: theme.primary_color }}
                >
                  Dashboard Admin
                </a>
                <button onClick={handleLogout} className="text-xs opacity-70 hover:opacity-100">
                  Logout ({user.name})
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setAuthModal('login')}
                  className="rounded-md border px-3 py-1.5 hover:bg-black/5"
                >
                  Login
                </button>
                <button
                  onClick={() => setAuthModal('register')}
                  className="rounded-md px-3 py-1.5 text-white"
                  style={{ backgroundColor: theme.primary_color }}
                >
                  Register
                </button>
              </>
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

      {authModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 text-slate-900 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold capitalize">{authModal}</h2>
              <button onClick={() => setAuthModal(null)} className="text-sm text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>
            {authError && (
              <div className="mb-3 rounded bg-red-50 p-2 text-xs text-red-600">{authError}</div>
            )}
            <form onSubmit={handleAuth} className="space-y-3 text-sm">
              {authModal === 'register' && (
                <input
                  required
                  placeholder="Nama Lengkap"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2"
                />
              )}
              <input
                required
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border px-3 py-2"
              />
              <input
                required
                type="password"
                placeholder="Password (min 6 karakter)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border px-3 py-2"
              />
              <button
                type="submit"
                className="w-full rounded-lg py-2.5 font-semibold text-white"
                style={{ backgroundColor: theme.primary_color }}
              >
                {authModal === 'register' ? 'Daftar Sekarang' : 'Masuk ke Dashboard'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
