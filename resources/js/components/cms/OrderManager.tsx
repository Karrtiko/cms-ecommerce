import { useEffect, useState } from 'react';

interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  address: string;
  total: number;
  status: string;
  courier?: string;
  tracking_number?: string;
}

export function OrderManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = () => {
    const token = localStorage.getItem('noora_token') || '';
    setLoading(true);
    fetch('/api/v1/orders', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success) {
          setOrders(res.data || []);
          setError('');
        } else {
          setError(res?.message || 'Gagal memuat pesanan (pastikan login sebagai admin)');
        }
      })
      .catch(() => setError('Gagal terhubung ke server'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateOrder = async (id: number, status: string, courier?: string, tracking_number?: string) => {
    const token = localStorage.getItem('noora_token') || '';
    const res = await fetch(`/api/v1/orders/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, courier, tracking_number }),
    });
    const json = await res.json();
    if (json?.success) {
      loadOrders();
    } else {
      alert(json?.message || 'Gagal memperbarui status');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">Pesanan</h2>
        <p className="text-xs text-zinc-500">Pantau pesanan masuk dari WhatsApp dan perbarui status pengiriman.</p>
      </div>

      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-zinc-50 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Kode Order</th>
              <th className="px-4 py-3">Pelanggan</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Kurir & Resi</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-xs text-zinc-400">Memuat data pesanan...</td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-xs text-zinc-400">Belum ada pesanan masuk.</td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-semibold">{o.order_code}</td>
                  <td className="px-4 py-3">
                    <div>{o.customer_name}</div>
                    <div className="text-xs text-zinc-500">{o.customer_phone}</div>
                  </td>
                  <td className="px-4 py-3 font-medium">Rp {o.total.toLocaleString('id-ID')}</td>
                  <td className="px-4 py-3 text-xs">
                    <div>{o.courier || '-'}</div>
                    <input
                      defaultValue={o.tracking_number || ''}
                      placeholder="Input resi & Enter"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          updateOrder(o.id, o.status, o.courier, (e.target as HTMLInputElement).value);
                        }
                      }}
                      className="mt-1 w-36 rounded border px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateOrder(o.id, e.target.value, o.courier, o.tracking_number)}
                      className="rounded border px-2 py-1 text-xs"
                    >
                      <option value="Menunggu Konfirmasi WA">Menunggu Konfirmasi WA</option>
                      <option value="Diproses">Diproses</option>
                      <option value="Dikirim">Dikirim</option>
                      <option value="Selesai">Selesai</option>
                      <option value="Dibatalkan">Dibatalkan</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
