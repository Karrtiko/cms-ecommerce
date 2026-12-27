import { useEffect, useState } from 'react';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  colors_json: string;
  image_url?: string;
}

interface CartItem {
  product: Product;
  color: string;
  qty: number;
}

const CATEGORIES = ['Semua', 'Pashmina', 'Segi Empat', 'Bergo', 'Inner'];

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState('Semua');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [courier, setCourier] = useState('SiCepat REG');
  const [submitting, setSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState<{ order_code: string; whatsapp_url: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'Semua') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());

    fetch(`/api/v1/products?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => setProducts(res?.data || []))
      .catch(() => setProducts([]));
  }, [category, search]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { product, color: 'Default', qty: 1 }];
    });
  };

  const total = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          address,
          courier,
          items: cart.map((c) => ({
            product_id: c.product.id,
            color: c.color,
            qty: c.qty,
          })),
        }),
      });
      const json = await res.json();
      if (json?.success && json?.data) {
        setOrderResult({
          order_code: json.data.order.order_code,
          whatsapp_url: json.data.whatsapp_url,
        });
        setCart([]);
      } else {
        alert(json?.message || 'Gagal membuat pesanan');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900">
      <header className="border-b bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <a href="/" className="text-xl font-bold text-[#8B5A2B]">Brand Store</a>
          <div className="flex gap-4 text-sm font-medium">
            <a href="/" className="hover:underline">Beranda</a>
            <a href="/admin/orders" className="hover:underline">Dashboard Admin</a>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                    category === cat ? 'bg-[#8B5A2B] text-white' : 'bg-white text-slate-700 border'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Cari produk..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border bg-white px-3 py-1.5 text-sm"
            />
          </div>

          {products.length === 0 ? (
            <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">
              Belum ada produk di katalog. Tambahkan produk melalui API atau Dashboard Admin.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {products.map((p) => (
                <div key={p.id} className="rounded-xl border bg-white p-4">
                  <div className="mb-3 flex items-start justify-between">
                    <div>
                      <span className="text-xs font-medium text-[#D97757]">{p.category}</span>
                      <h3 className="font-semibold">{p.name}</h3>
                    </div>
                    <span className="text-xs text-slate-500">Stok: {p.stock}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#8B5A2B]">Rp {p.price.toLocaleString('id-ID')}</span>
                    <button
                      onClick={() => addToCart(p)}
                      disabled={p.stock <= 0}
                      className="rounded-lg bg-[#8B5A2B] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                    >
                      + Keranjang
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="rounded-xl border bg-white p-5 h-fit">
          <h2 className="text-lg font-bold">Checkout WhatsApp</h2>
          <div className="mt-4 space-y-2 border-b pb-4 text-sm">
            {cart.length === 0 ? (
              <p className="text-slate-500">Keranjang masih kosong.</p>
            ) : (
              cart.map((c) => (
                <div key={c.product.id} className="flex justify-between">
                  <span>{c.product.name} x{c.qty}</span>
                  <span className="font-medium">Rp {(c.product.price * c.qty).toLocaleString('id-ID')}</span>
                </div>
              ))
            )}
            <div className="flex justify-between pt-2 font-bold">
              <span>Total</span>
              <span>Rp {total.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <form onSubmit={handleCheckout} className="mt-4 space-y-3 text-sm">
            <input
              required
              placeholder="Nama Lengkap"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
            />
            <input
              required
              placeholder="No. WhatsApp (08xxx)"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
            />
            <textarea
              required
              placeholder="Alamat Pengiriman Lengkap"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
              rows={2}
            />
            <select
              value={courier}
              onChange={(e) => setCourier(e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
            >
              <option value="SiCepat REG">SiCepat REG</option>
              <option value="J&T Express">J&T Express</option>
              <option value="JNE REG">JNE REG</option>
            </select>
            <button
              type="submit"
              disabled={submitting || cart.length === 0}
              className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? 'Memproses...' : 'Pesan via WhatsApp'}
            </button>
          </form>

          {orderResult && (
            <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
              <p className="font-semibold">Pesanan {orderResult.order_code} tersimpan!</p>
              <a
                href={orderResult.whatsapp_url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block font-bold underline"
              >
                Buka WhatsApp Sekarang →
              </a>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
