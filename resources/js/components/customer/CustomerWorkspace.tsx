import { useState, type ComponentType } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  Heart,
  MapPin,
  UserCog,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { SidebarLayout, type SidebarMenuItem } from '../cms/SidebarLayout';

export type CustomerMenuKey = 'dashboard' | 'pesanan' | 'keranjang' | 'wishlist' | 'alamat' | 'profil';

export interface CustomerUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

const CUSTOMER_MENU_ITEMS: SidebarMenuItem[] = [
  { key: 'dashboard', label: 'Ringkasan', href: '/dashboard', icon: LayoutDashboard },
  { key: 'pesanan', label: 'Pesanan Saya', href: '/dashboard/pesanan', icon: ShoppingBag },
  { key: 'keranjang', label: 'Keranjang', href: '/dashboard/keranjang', icon: ShoppingCart },
  { key: 'wishlist', label: 'Wishlist', href: '/dashboard/wishlist', icon: Heart },
  { key: 'alamat', label: 'Alamat Pengiriman', href: '/dashboard/alamat', icon: MapPin },
  { key: 'profil', label: 'Pengaturan Akun', href: '/dashboard/profil', icon: UserCog },
];

function CustomerSummary({ user }: { user: CustomerUser }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Halo, {user.name}</h1>
        <p className="text-xs text-zinc-500">Ringkasan aktivitas belanja dan status pesanan kamu.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 p-4">
          <p className="text-xs text-zinc-500">Pesanan Aktif</p>
          <p className="mt-1 text-2xl font-bold">0</p>
        </div>
        <div className="rounded-xl border border-zinc-200 p-4">
          <p className="text-xs text-zinc-500">Total Transaksi</p>
          <p className="mt-1 text-2xl font-bold">Rp 0</p>
        </div>
        <div className="rounded-xl border border-zinc-200 p-4">
          <p className="text-xs text-zinc-500">Shortcut</p>
          <a href="/katalog" className="mt-2 inline-block text-xs font-semibold underline">
            Belanja di Katalog →
          </a>
        </div>
      </div>
    </div>
  );
}

function CustomerOrders() {
  const [filter, setFilter] = useState('Semua');
  const statuses = ['Semua', 'Menunggu Konfirmasi WA', 'Diproses', 'Dikirim', 'Selesai'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Pesanan Saya</h2>
          <p className="text-xs text-zinc-500">Pantau semua transaksi dan lanjutkan konfirmasi via WhatsApp.</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="rounded-xl border border-zinc-200 p-8 text-center text-xs text-zinc-500">
        Belum ada pesanan pada status "{filter}".{' '}
        <a href="/katalog" className="font-semibold text-zinc-900 underline">Mulai belanja</a>
      </div>
    </div>
  );
}

function CustomerCart() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">Keranjang</h2>
        <p className="text-xs text-zinc-500">Ringkasan item sebelum checkout ke WhatsApp.</p>
      </div>
      <div className="rounded-xl border border-zinc-200 p-8 text-center text-xs text-zinc-500">
        Keranjang belanja dikelola di halaman katalog.{' '}
        <a href="/katalog" className="font-semibold text-zinc-900 underline">Buka Katalog →</a>
      </div>
    </div>
  );
}

function CustomerWishlist() {
  const [items, setItems] = useState<{ id: string; name: string }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('customer_wishlist') || '[]');
    } catch {
      return [];
    }
  });

  const remove = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    localStorage.setItem('customer_wishlist', JSON.stringify(next));
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">Wishlist</h2>
        <p className="text-xs text-zinc-500">Daftar produk yang disimpan untuk dibeli nanti.</p>
      </div>
      {items.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 p-8 text-center text-xs text-zinc-500">
          Wishlist masih kosong.
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.id} className="flex items-center justify-between rounded-xl border border-zinc-200 p-3 text-sm">
              <span>{it.name}</span>
              <button onClick={() => remove(it.id)} className="text-red-500 hover:text-red-700">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface AddressItem {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  detail: string;
}

const ADDRESS_LABELS = ['Rumah', 'Kos/Kontrakan', 'Kantor', 'Toko', 'Lainnya'];

function CustomerAddresses() {
  const [addresses, setAddresses] = useState<AddressItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('customer_addresses') || '[]');
    } catch {
      return [];
    }
  });
  const [selectedLabel, setSelectedLabel] = useState('Rumah');
  const [customLabel, setCustomLabel] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [detail, setDetail] = useState('');

  const [editId, setEditId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('Rumah');
  const [editCustomLabel, setEditCustomLabel] = useState('');
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDetail, setEditDetail] = useState('');

  const startEdit = (a: AddressItem) => {
    setEditId(a.id);
    const isPreset = ADDRESS_LABELS.slice(0, -1).includes(a.label);
    setEditLabel(isPreset ? a.label : 'Lainnya');
    setEditCustomLabel(isPreset ? '' : a.label);
    setEditName(a.recipientName);
    setEditPhone(a.phone);
    setEditDetail(a.detail);
  };

  const addAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const finalLabel = selectedLabel === 'Lainnya' ? customLabel.trim() || 'Lainnya' : selectedLabel;
    if (!recipientName.trim() || !phone.trim() || !detail.trim()) return;
    const next: AddressItem[] = [
      ...addresses,
      {
        id: String(Date.now()),
        label: finalLabel,
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        detail: detail.trim(),
      },
    ];
    setAddresses(next);
    localStorage.setItem('customer_addresses', JSON.stringify(next));
    setSelectedLabel('Rumah');
    setCustomLabel('');
    setRecipientName('');
    setPhone('');
    setDetail('');
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    const finalLabel = editLabel === 'Lainnya' ? editCustomLabel.trim() || 'Lainnya' : editLabel;
    if (!editName.trim() || !editPhone.trim() || !editDetail.trim()) return;
    const next = addresses.map((a) =>
      a.id === editId
        ? {
            ...a,
            label: finalLabel,
            recipientName: editName.trim(),
            phone: editPhone.trim(),
            detail: editDetail.trim(),
          }
        : a
    );
    setAddresses(next);
    localStorage.setItem('customer_addresses', JSON.stringify(next));
    setEditId(null);
  };

  const remove = (id: string) => {
    const next = addresses.filter((a) => a.id !== id);
    setAddresses(next);
    localStorage.setItem('customer_addresses', JSON.stringify(next));
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold">Alamat Pengiriman</h2>
        <p className="text-xs text-zinc-500">Simpan alamat agar saat checkout WhatsApp tidak perlu mengetik ulang.</p>
      </div>
      <form onSubmit={addAddress} className="space-y-3 rounded-xl border border-zinc-200 p-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Label Alamat</label>
            <select
              value={selectedLabel}
              onChange={(e) => setSelectedLabel(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            >
              {ADDRESS_LABELS.map((lbl) => (
                <option key={lbl} value={lbl}>{lbl}</option>
              ))}
            </select>
          </div>
          {selectedLabel === 'Lainnya' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">Label Custom</label>
              <input
                required
                placeholder="Misal: Rumah Orang Tua"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Nama Lengkap</label>
            <input
              required
              placeholder="Nama penerima"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">Nomor Telp</label>
            <input
              required
              placeholder="0812xxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">Alamat Lengkap</label>
          <textarea
            required
            rows={2}
            placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kota, kode pos..."
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4" />
          Simpan Alamat
        </button>
      </form>

      <div className="space-y-2">
        {addresses.map((a) => (
          <div key={a.id} className="flex items-start justify-between rounded-xl border border-zinc-200 p-4 text-sm">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-800">
                  {a.label}
                </span>
                <span className="font-semibold">{a.recipientName}</span>
                <span className="text-xs text-zinc-500">({a.phone})</span>
              </div>
              <p className="text-xs text-zinc-600">{a.detail}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => startEdit(a)}
                title="Edit alamat"
                className="text-zinc-500 hover:text-zinc-900"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => remove(a.id)}
                title="Hapus alamat"
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold">Edit Alamat Pengiriman</h3>
              <button
                type="button"
                onClick={() => setEditId(null)}
                className="text-sm text-zinc-400 hover:text-zinc-700"
              >
                ✕
              </button>
            </div>
            <form onSubmit={saveEdit} className="space-y-3 text-sm">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">Label Alamat</label>
                <select
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                >
                  {ADDRESS_LABELS.map((lbl) => (
                    <option key={lbl} value={lbl}>{lbl}</option>
                  ))}
                </select>
              </div>
              {editLabel === 'Lainnya' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">Label Custom</label>
                  <input
                    required
                    value={editCustomLabel}
                    onChange={(e) => setEditCustomLabel(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">Nama Lengkap</label>
                <input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">Nomor Telp</label>
                <input
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">Alamat Lengkap</label>
                <textarea
                  required
                  rows={2}
                  value={editDetail}
                  onChange={(e) => setEditDetail(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditId(null)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function CustomerProfile({ user }: { user: CustomerUser }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [waPhone, setWaPhone] = useState(() => localStorage.getItem('customer_wa') || '');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    localStorage.setItem('customer_wa', waPhone);
    const token = localStorage.getItem('noora_token') || '';
    const res = await fetch('/api/v1/auth/profile', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ name, email, password }),
    });
    const json = await res.json();
    setMsg(json?.success ? 'Profil berhasil diperbarui!' : json?.message || 'Gagal memperbarui profil');
    setPassword('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold">Pengaturan Akun</h2>
        <p className="text-xs text-zinc-500">Ubah nama, nomor WhatsApp aktif, email, dan password.</p>
      </div>
      {msg && <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{msg}</div>}
      <form onSubmit={saveProfile} className="max-w-md space-y-3 text-sm">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">Nama</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">Nomor WhatsApp Aktif</label>
          <input
            placeholder="0812xxxxxxxx"
            value={waPhone}
            onChange={(e) => setWaPhone(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">Password Baru (opsional)</label>
          <input
            type="password"
            placeholder="Kosongkan jika tidak ingin ganti"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2"
          />
        </div>
        <button type="submit" className="rounded-lg bg-zinc-900 px-5 py-2 text-xs font-semibold text-white">
          Simpan Perubahan
        </button>
      </form>
    </div>
  );
}

const CUSTOMER_SECTIONS: Record<CustomerMenuKey, ComponentType<{ user: CustomerUser }>> = {
  dashboard: CustomerSummary,
  pesanan: CustomerOrders,
  keranjang: CustomerCart,
  wishlist: CustomerWishlist,
  alamat: CustomerAddresses,
  profil: CustomerProfile,
};

export function CustomerWorkspace({
  user,
  activeMenu,
}: {
  user: CustomerUser;
  activeMenu: CustomerMenuKey;
}) {
  const Section = CUSTOMER_SECTIONS[activeMenu] || CustomerSummary;

  return (
    <SidebarLayout
      title="Dashboard"
      subtitle="Akun Pelanggan"
      items={CUSTOMER_MENU_ITEMS}
      activeKey={activeMenu}
    >
      <Section user={user} />
    </SidebarLayout>
  );
}
