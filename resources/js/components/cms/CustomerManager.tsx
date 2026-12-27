import { useEffect, useState } from 'react';

interface CustomerRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  tier: string;
  total_orders: number;
  total_spend: number;
}

export function CustomerManager() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('noora_token') || '';
    fetch('/api/v1/customers', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success) setCustomers(res.data || []);
        else setError(res?.message || 'Gagal memuat data pelanggan');
      })
      .catch(() => setError('Gagal terhubung ke server'));
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">Pelanggan</h2>
        <p className="text-xs text-zinc-500">Data pelanggan (CRM), tier loyalitas, dan ringkasan transaksi.</p>
      </div>
      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-zinc-50 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Kontak</th>
              <th className="px-4 py-3">Tier</th>
              <th className="px-4 py-3">Total Order</th>
              <th className="px-4 py-3">Total Belanja</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-xs text-zinc-400">Belum ada data pelanggan.</td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-xs text-zinc-600">
                    <div>{c.email}</div>
                    <div>{c.phone}</div>
                  </td>
                  <td className="px-4 py-3">{c.tier}</td>
                  <td className="px-4 py-3">{c.total_orders}</td>
                  <td className="px-4 py-3">Rp {c.total_spend.toLocaleString('id-ID')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
