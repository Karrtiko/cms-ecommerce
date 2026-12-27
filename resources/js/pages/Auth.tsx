import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type AuthMode = 'login' | 'register';

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function Auth({
  initialMode = 'login',
  user = null,
}: {
  initialMode?: AuthMode;
  user?: AuthUser | null;
}) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    const token = localStorage.getItem('noora_token') || '';
    await fetch('/api/v1/auth/logout', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    localStorage.removeItem('noora_token');
    window.location.href = '/account';
  };

  if (user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-zinc-900">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-sm font-bold text-white">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-lg font-bold">{user.name}</h1>
            <p className="text-xs text-zinc-500">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-zinc-100 px-3 py-0.5 text-xs font-medium capitalize">
              Role: {user.role}
            </span>
          </div>
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            Dashboard Admin hanya dapat diakses oleh akun dengan role <strong>admin</strong>.
          </p>
          <div className="flex gap-3 pt-2 text-sm">
            <a
              href="/katalog"
              className="flex-1 rounded-lg border border-zinc-200 py-2 font-medium hover:bg-zinc-50"
            >
              Ke Katalog
            </a>
            <button
              onClick={handleLogout}
              className="flex-1 rounded-lg bg-zinc-900 py-2 font-medium text-white hover:bg-zinc-800"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const payload = mode === 'register' ? { name, email, password } : { email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json?.success && json?.data?.token) {
        localStorage.setItem('noora_token', json.data.token);
        window.location.href = '/dashboard';
      } else {
        setError(json?.message || 'Autentikasi gagal');
      }
    } catch {
      setError('Gagal terhubung ke server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-zinc-900">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs">
        <div className="mb-6 text-center">
          <a href="/" className="text-xl font-bold tracking-tight text-zinc-900">
            Brand Store
          </a>
          <p className="mt-1 text-xs text-zinc-500">
            {mode === 'login' ? 'Masuk ke Akun Anda' : 'Buat Akun Baru'}
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-lg bg-zinc-100 p-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-md py-2 transition-colors ${
              mode === 'login' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-md py-2 transition-colors ${
              mode === 'register' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Nama Lengkap</label>
              <input
                required
                placeholder="Nama Lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 outline-none focus:border-zinc-900"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Email</label>
            <input
              required
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 outline-none focus:border-zinc-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Password</label>
            <div className="relative">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 pr-10 outline-none focus:border-zinc-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-zinc-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-zinc-900 py-2.5 font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
          >
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <a href="/" className="text-xs text-zinc-500 hover:text-zinc-900 hover:underline">
            ← Kembali ke Storefront
          </a>
        </div>
      </div>
    </div>
  );
}
