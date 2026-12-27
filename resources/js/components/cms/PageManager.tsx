import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { renderCmsSection } from './ComponentRegistry';
import { NavbarEditor } from './NavbarEditor';
import type { PageSection, SectionType, StoreTheme } from './types';

type Viewport = 'desktop' | 'tablet' | 'mobile';

const SECTION_TYPES: SectionType[] = [
  'HeroBanner',
  'Heading',
  'Paragraph',
  'Button',
  'Promo Box',
  'ProductGrid',
  'RichText',
];

const RESERVED_SLUGS = ['admin', 'api', 'account', 'dashboard', 'login', 'logout', 'register'];

function isReservedSlug(slug: string): boolean {
  const normalized = slug.trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  return RESERVED_SLUGS.some((r) => normalized === r || normalized.startsWith(`${r}/`));
}

function createDefaultSection(type: SectionType): PageSection {
  const id = String(Date.now());
  switch (type) {
    case 'HeroBanner':
      return {
        id,
        type,
        props: {
          headline: 'Koleksi Terbaru Brand Anda',
          subheadline: 'Desain pilihan dengan kualitas terbaik untuk aktivitas harian.',
          cta: { label: 'Lihat Katalog', href: '/katalog' },
        },
      };
    case 'Button':
      return { id, type, text: 'Belanja Sekarang', props: { label: 'Belanja Sekarang', href: '/katalog' } };
    case 'ProductGrid':
      return { id, type, props: { title: 'Produk Pilihan', category_slug: 'semua', limit: 8 } };
    case 'RichText':
      return { id, type, props: { content_text: 'Tuliskan cerita atau informasi tentang toko Anda di sini.' } };
    default:
      return { id, type, text: `${type} Baru` };
  }
}

export function PageManager() {
  const [slug, setSlug] = useState('home');
  const [pages, setPages] = useState<{ slug: string; title: string }[]>([{ slug: 'home', title: 'Beranda' }]);
  const [newPageSlug, setNewPageSlug] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [storeName, setStoreName] = useState('Brand Store');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [theme, setTheme] = useState<StoreTheme>({
    primary_color: '#8B5A2B',
    accent_color: '#D97757',
    bg_color: '#FAF8F5',
    surface_color: '#FFFFFF',
    text_color: '#1F2937',
    font_pair: 'Sans',
  });
  const [sections, setSections] = useState<PageSection[]>([
    {
      id: '1',
      type: 'HeroBanner',
      props: {
        headline: 'Produk Pilihan untuk Aktivitas Harian',
        subheadline: 'Pesan langsung melalui katalog dan konfirmasi mudah via WhatsApp.',
        cta: { label: 'Lihat Katalog Produk', href: '/katalog' },
      },
    },
  ]);
  const [selectedId, setSelectedId] = useState<string | null>('1');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadPagesList = () => {
    fetch('/api/v1/pages')
      .then((r) => r.json())
      .then((res) => {
        const list = (res?.data || []) as { slug: string; title: string }[];
        const hasHome = list.some((p) => p.slug === 'home');
        setPages(hasHome ? list : [{ slug: 'home', title: 'Beranda' }, ...list]);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadPagesList();
    fetch('/api/v1/public/globals')
      .then((r) => r.json())
      .then((res) => {
        const item = (res?.data || []).find(
          (g: { setting_key: string; value_json: string }) => g.setting_key === 'site_identity'
        );
        if (item?.value_json) {
          const parsed = JSON.parse(item.value_json);
          if (parsed?.store_name) setStoreName(parsed.store_name);
        }
      })
      .catch(() => { });

    fetch('/api/v1/storefront/config')
      .then((r) => r.json())
      .then((res) => {
        if (res?.data?.theme) setTheme(res.data.theme);
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    const cleanSlug = slug.trim().replace(/^\/+|\/+$/g, '') || 'home';
    fetch(`/api/v1/pages/${cleanSlug}`)
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res?.data?.sections_json) {
          const parsed = JSON.parse(res.data.sections_json);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSections(parsed);
            setSelectedId(parsed[0].id);
          }
        }
      })
      .catch(() => { });
  }, [slug]);

  const addSection = (type: SectionType) => {
    const item = createDefaultSection(type);
    setSections((prev) => [...prev, item]);
    setSelectedId(item.id);
  };

    const moveSection = (index: number, dir: -1 | 1) => {
      const target = index + dir;
      if (target < 0 || target >= sections.length) return;
      const next = [...sections];
      [next[index], next[target]] = [next[target], next[index]];
      setSections(next);
    };

    const removeSection = (id: string) => {
      setSections((prev) => prev.filter((s) => s.id !== id));
      if (selectedId === id) setSelectedId(null);
    };

    const selected = sections.find((s) => s.id === selectedId) || null;

    const updateSelected = (updater: (s: PageSection) => PageSection) => {
      if (!selectedId) return;
      setSections((prev) => prev.map((s) => (s.id === selectedId ? updater(s) : s)));
    };

    const saveStoreName = async () => {
      const token = localStorage.getItem('noora_token') || '';
      const res = await fetch('/api/v1/admin/globals/site_identity', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ value_json: JSON.stringify({ store_name: storeName }) }),
      });
      const json = await res.json();
      setStatusMsg(json?.success ? 'Nama store berhasil diperbarui!' : json?.message || 'Gagal menyimpan nama store');
    };

    const createNewPage = async (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMsg('');
      setStatusMsg('');
      const clean = newPageSlug
        .trim()
        .toLowerCase()
        .replace(/^\/+|\/+$/g, '')
        .replace(/\s+/g, '-');
      if (!clean) return;
      if (isReservedSlug(clean)) {
        setErrorMsg(`Slug "${clean}" adalah route sistem (seperti dashboard/admin) dan dilarang dibuat atau diedit oleh CMS.`);
        return;
      }
      const token = localStorage.getItem('noora_token') || '';
      const initialSections: PageSection[] = [
        { id: String(Date.now()), type: 'Heading', text: `Halaman ${clean}` },
      ];
      const res = await fetch(`/api/v1/pages/${clean}`, {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: clean,
          sections_json: JSON.stringify(initialSections),
          is_published: true,
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setNewPageSlug('');
        setSlug(clean);
        setSections(initialSections);
        setSelectedId(initialSections[0].id);
        loadPagesList();
        setStatusMsg(`Halaman "/${clean}" berhasil dibuat!`);
      } else {
        setErrorMsg(json?.message || 'Gagal membuat halaman baru');
      }
    };

    const deletePage = async (targetSlug: string) => {
      if (targetSlug === 'home' || isReservedSlug(targetSlug)) return;
      const token = localStorage.getItem('noora_token') || '';
      const res = await fetch(`/api/v1/pages/${targetSlug}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      if (json?.success) {
        if (slug === targetSlug) setSlug('home');
        loadPagesList();
        setStatusMsg(`Halaman "/${targetSlug}" dihapus.`);
      }
    };

    const savePage = async () => {
      const cleanSlug = slug.trim().replace(/^\/+|\/+$/g, '') || 'home';
      if (isReservedSlug(cleanSlug)) {
        setErrorMsg(`Slug "${cleanSlug}" adalah route sistem (reserved) dan dilarang dikelola oleh CMS.`);
        return;
      }
      setSaving(true);
      setErrorMsg('');
      setStatusMsg('');
      const token = localStorage.getItem('noora_token') || '';
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      try {
            const [pageRes] = await Promise.all([
              fetch(`/api/v1/pages/${cleanSlug}`, {
                method: 'PUT',
                credentials: 'same-origin',
                headers,
                body: JSON.stringify({
                  title: cleanSlug === 'home' ? 'Beranda' : cleanSlug,
                  sections_json: JSON.stringify(sections),
                  is_published: true,
                }),
              }),
        fetch('/api/v1/storefront/config', {
          method: 'PUT',
          credentials: 'same-origin',
          headers,
          body: JSON.stringify({ theme }),
        }),
      ]);
  const json = await pageRes.json();
  if (json?.success) {
    loadPagesList();
    setStatusMsg(`Halaman "/${cleanSlug === 'home' ? '' : cleanSlug}" & tema disimpan!`);
  } else {
    setErrorMsg(json?.message || 'Gagal menyimpan');
  }
} finally {
  setSaving(false);
}
  };

const canvasWidth =
  viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-2xl' : 'w-full';

return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
          <div>
            <h2 className="text-lg font-bold">Page Builder ({slug === 'home' ? '/' : `/${slug}`})</h2>
            <p className="text-xs text-zinc-500">Edit tampilan halaman depan & sub-halaman secara visual (disimpan ke JSON).</p>
          </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
                {([
                  ['desktop', Monitor],
                  ['tablet', Tablet],
                  ['mobile', Smartphone],
                ] as const).map(([vp, Icon]) => (
                  <button
                    key={vp}
                    type="button"
                    onClick={() => setViewport(vp)}
                    title={vp}
                    className={`rounded-md p-1.5 ${viewport === vp ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="Slug (home, promo)"
                className="w-32 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs"
              />
              <button
                onClick={savePage}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Menyimpan...' : 'Simpan Halaman'}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{errorMsg}</div>
          )}
          {statusMsg && (
            <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">{statusMsg}</div>
          )}

          {/* Multi-Page Switcher & Create New Page */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {pages.map((p) => (
                <div key={p.slug} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setSlug(p.slug);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      slug === p.slug
                        ? 'bg-zinc-900 text-white'
                        : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    {p.slug === 'home' ? '/ (Home)' : `/${p.slug}`}
                  </button>
                  {p.slug !== 'home' && (
                    <button
                      type="button"
                      onClick={() => deletePage(p.slug)}
                      title={`Hapus /${p.slug}`}
                      className="ml-0.5 rounded p-1 text-zinc-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <form onSubmit={createNewPage} className="flex items-center gap-1.5">
              <input
                value={newPageSlug}
                onChange={(e) => setNewPageSlug(e.target.value)}
                placeholder="Slug baru (misal: promo)"
                className="w-44 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Page
              </button>
            </form>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <label className="text-xs font-semibold text-zinc-700">Nama Store:</label>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Nama Store / Brand"
              className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm"
            />
            <button
              onClick={saveStoreName}
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              Simpan Nama Store
            </button>
          </div>

          <NavbarEditor />

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Pane: Component Palette */}
        <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 lg:col-span-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Komponen</p>
          <div className="space-y-1.5">
            {SECTION_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => addSection(type)}
                className="flex w-full items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-xs font-medium hover:bg-zinc-100"
              >
                <span>{type}</span>
                <Plus className="h-3.5 w-3.5 text-zinc-400" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setSections([]);
              setSelectedId(null);
            }}
            className="mt-3 w-full rounded-lg border border-red-200 bg-white py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            Kosongkan Kanvas
          </button>
        </div>

        {/* Center Pane: Live Preview Canvas */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-100 p-4 lg:col-span-6">
          <div
            className={`mx-auto min-h-[380px] rounded-xl border border-zinc-200 p-6 shadow-xs transition-all space-y-4 ${canvasWidth}`}
            style={{ backgroundColor: theme.surface_color, color: theme.text_color }}
          >
            {sections.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-center text-xs text-zinc-400">
                Kanvas kosong. Klik komponen di panel kiri untuk menambahkan blok.
              </div>
            ) : (
              sections.map((s, idx) => {
                const isSelected = s.id === selectedId;
                return (
                  <div
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={`group relative cursor-pointer rounded-lg p-2 transition-all ${
                      isSelected ? 'ring-2 ring-zinc-900 bg-zinc-50/40' : 'hover:ring-1 hover:ring-zinc-300'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between text-[10px] text-zinc-400">
                      <span className="font-semibold uppercase">{s.type}</span>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          className="rounded p-0.5 hover:bg-zinc-200 text-zinc-600"
                          title="Naik"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          className="rounded p-0.5 hover:bg-zinc-200 text-zinc-600"
                          title="Turun"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSection(s.id)}
                          className="rounded p-0.5 hover:bg-red-100 text-red-500"
                          title="Hapus"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    {renderCmsSection(s, theme)}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Properties Inspector & Theme */}
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 lg:col-span-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Properti Blok</p>
            {!selected ? (
              <p className="mt-2 text-xs text-zinc-400">Pilih blok di kanvas untuk mengedit isinya.</p>
            ) : (
              <div className="mt-3 space-y-3 text-xs">
                {selected.type === 'HeroBanner' ? (
                  <>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Headline</label>
                      <input
                        value={selected.props?.headline || ''}
                        onChange={(e) =>
                          updateSelected((s) => ({
                            ...s,
                            props: { ...s.props, headline: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Subheadline</label>
                      <textarea
                        rows={2}
                        value={selected.props?.subheadline || ''}
                        onChange={(e) =>
                          updateSelected((s) => ({
                            ...s,
                            props: { ...s.props, subheadline: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Teks Tombol</label>
                      <input
                        value={selected.props?.cta?.label || ''}
                        onChange={(e) =>
                          updateSelected((s) => ({
                            ...s,
                            props: {
                              ...s.props,
                              cta: { ...s.props?.cta, label: e.target.value, href: s.props?.cta?.href || '/katalog' },
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                  </>
                ) : selected.type === 'ProductGrid' ? (
                  <>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Judul Grid</label>
                      <input
                        value={selected.props?.title || ''}
                        onChange={(e) =>
                          updateSelected((s) => ({ ...s, props: { ...s.props, title: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Kategori</label>
                      <input
                        value={selected.props?.category_slug || 'semua'}
                        onChange={(e) =>
                          updateSelected((s) => ({ ...s, props: { ...s.props, category_slug: e.target.value } }))
                        }
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                  </>
                ) : selected.type === 'RichText' ? (
                  <div>
                    <label className="mb-1 block font-medium text-zinc-700">Konten Teks</label>
                    <textarea
                      rows={4}
                      value={selected.props?.content_text || ''}
                      onChange={(e) =>
                        updateSelected((s) => ({ ...s, props: { ...s.props, content_text: e.target.value } }))
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block font-medium text-zinc-700">Teks</label>
                    <input
                      value={selected.text || ''}
                      onChange={(e) => updateSelected((s) => ({ ...s, text: e.target.value }))}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-zinc-200 pt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Tema Storefront</p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="mb-1 block text-zinc-600">Primary</label>
                <input
                  type="color"
                  value={theme.primary_color}
                  onChange={(e) => setTheme((t) => ({ ...t, primary_color: e.target.value }))}
                  className="h-8 w-full cursor-pointer rounded border border-zinc-200 bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-zinc-600">Accent</label>
                <input
                  type="color"
                  value={theme.accent_color}
                  onChange={(e) => setTheme((t) => ({ ...t, accent_color: e.target.value }))}
                  className="h-8 w-full cursor-pointer rounded border border-zinc-200 bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
            );
}
