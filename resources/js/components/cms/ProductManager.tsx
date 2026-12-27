import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ProductItem } from './types';

export function ProductManager() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Umum');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [msg, setMsg] = useState('');

  const loadProducts = () => {
    fetch('/api/v1/products')
      .then((r) => r.json())
      .then((res) => setProducts(res?.data || []))
      .catch(() => setProducts([]));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const token = localStorage.getItem('noora_token') || '';
    const res = await fetch('/api/v1/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name,
        category,
        price: Number(price),
        stock: Number(stock),
        colors_json: '["Default"]',
      }),
    });
    const json = await res.json();
    if (json?.success) {
      setName('');
      setPrice('');
      setMsg('Produk berhasil ditambahkan!');
      loadProducts();
    } else {
      setMsg(json?.message || 'Gagal menambah produk');
    }
  };

  const handleDelete = async (id: number) => {
    const token = localStorage.getItem('noora_token') || '';
    await fetch(`/api/v1/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadProducts();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold">Kelola Produk</h2>
        <p className="text-xs text-slate-500">Tambah atau hapus produk yang tampil di katalog.</p>
      </div>

      {msg && <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{msg}</div>}

      <form onSubmit={handleAdd} className="grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-5">
        <input
          required
          placeholder="Nama Produk"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          required
          placeholder="Kategori"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        />
        <input
          required
          type="number"
          placeholder="Harga"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Tambah
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Harga</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-400">
                  Belum ada produk.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-slate-500">{p.category}</td>
                  <td className="px-4 py-3">Rp {p.price.toLocaleString('id-ID')}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="rounded p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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
