# Platform E-Commerce & Visual CMS Studio

> **Status Proyek:** 🚧 **Masih dalam Proses Pengembangan (In Development)**

Platform E-Commerce modular (*multi-niche*) yang dilengkapi **Visual Page Builder CMS**, **Multi-Navbar Manager**, **Katalog & Checkout WhatsApp**, serta **Dashboard Admin & Pelanggan** berbasis Role-Based Access Control (RBAC).

---

## Tech Stack

- **Backend:** [Laravel Go](https://laravel.com/go) (`go.laravel.com`)
- **Database:** SQLite
- **Frontend:** Inertia.js + React + TypeScript + Tailwind CSS v4 + Lucide Icons

---

## Fitur Utama

### 1. Visual CMS Page Builder (`/dashboard/pages`)
- **3-Pane Visual Editor** dengan *Drag & Drop* komponen ke kanvas dan *Viewport Switcher* (**Desktop / Tablet / Mobile**).
- **12 Komponen Siap Pakai:** `Hero Banner`, `Heading`, `Paragraph`, `Button (CTA)`, `Image`, `Badge`, `Divider`, `Promo Box`, `Product Grid`, `FAQ`, `Testimonial`, dan `Rich Text`.
- **Multi-Page & Draft/Publish:** Tambah, edit, dan hapus halaman dinamis (`/{slug}`) dengan alur **Simpan (Draft)** dan **Publish** terpisah serta peringatan sebelum berpindah/menghapus halaman.
- **Proteksi Reserved Slugs:** Validasi di backend dan frontend agar CMS tidak menimpa route sistem (`/dashboard`, `/admin`, `/api`, `/account`).
- **Storefront Theme & Brand Identity:** Ubah nama store serta warna tema (*Primary* & *Accent*) langsung dari dashboard.

### 2. Multi-Navbar & Announcement Manager
- Buat dan kelola beberapa preset navbar berbeda, lalu pilih preset navbar per halaman.
- Kustomisasi warna navbar, *Announcement Bar*, urutan *Menu Links*, serta pilihan tampilan brand (**Nama Brand**, **Icon**, atau **Upload Image Logo**).

### 3. E-Commerce & WhatsApp Checkout (`/katalog`)
- Katalog produk dengan filter kategori, pencarian, dan keranjang belanja.
- Checkout menghasilkan kode order unik, memotong stok dalam *database transaction*, dan menyusun format pesan otomatis ke `wa.me`.

### 4. Autentikasi & Dashboard Berbasis Role (`/account` & `/dashboard`)
- Halaman autentikasi terpadu (`/account`) untuk **Login** dan **Register** (dengan cookie `HttpOnly` terenkripsi).
- **Dashboard Admin (`/dashboard/*`):** Kelola **Halaman web**, **Produk**, **Pesanan**, **User**, dan **Pelanggan**.
- **Dashboard Customer (`/dashboard/*`):** **Ringkasan**, **Pesanan Saya**, **Keranjang**, **Wishlist**, **Alamat Pengiriman** (CRUD + label custom), dan **Pengaturan Akun**.
