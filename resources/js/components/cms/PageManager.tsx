import { useEffect, useState } from 'react';
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  FileText,
  Globe,
  GripVertical,
  Grid,
  HelpCircle,
  Image as ImageIcon,
  Megaphone,
  Minus,
  Monitor,
  MousePointerClick,
  Plus,
  Quote,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  Tag,
  Trash2,
  Type,
  type LucideIcon,
} from 'lucide-react';
import { renderCmsSection } from './ComponentRegistry';
import { NavbarEditor } from './NavbarEditor';
import type { NavbarPreset, PageSection, SectionType, StoreTheme } from './types';

type Viewport = 'desktop' | 'tablet' | 'mobile';

const PALETTE_ITEMS: { type: SectionType; label: string; icon: LucideIcon }[] = [
  { type: 'HeroBanner', label: 'Hero Banner', icon: Sparkles },
  { type: 'Heading', label: 'Heading', icon: Type },
  { type: 'Paragraph', label: 'Paragraph', icon: AlignLeft },
  { type: 'Button', label: 'Button (CTA)', icon: MousePointerClick },
  { type: 'Image', label: 'Image', icon: ImageIcon },
  { type: 'Badge', label: 'Badge', icon: Tag },
  { type: 'Divider', label: 'Divider', icon: Minus },
  { type: 'Promo Box', label: 'Promo Box', icon: Megaphone },
  { type: 'ProductGrid', label: 'Product Grid', icon: Grid },
  { type: 'FAQ', label: 'FAQ', icon: HelpCircle },
  { type: 'Testimonial', label: 'Testimonial', icon: Quote },
  { type: 'RichText', label: 'Rich Text', icon: FileText },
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
    case 'Image':
      return { id, type, props: { url: '', alt: 'Gambar Produk' } };
    case 'Badge':
      return { id, type, text: 'New Arrival' };
    case 'Divider':
      return { id, type };
    case 'ProductGrid':
      return { id, type, props: { title: 'Produk Pilihan', category_slug: 'semua', limit: 8 } };
    case 'FAQ':
      return { id, type, props: { question: 'Bagaimana cara pemesanan?', answer: 'Pilih produk di katalog lalu konfirmasi via WhatsApp.' } };
    case 'Testimonial':
      return { id, type, props: { quote: 'Kualitas bahan sangat nyaman dan pengiriman cepat!', author: 'Alya, Bandung' } };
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
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedType, setDraggedType] = useState<SectionType | null>(null);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [pendingSwitchSlug, setPendingSwitchSlug] = useState<string | null>(null);
  const [pendingDeleteSlug, setPendingDeleteSlug] = useState<string | null>(null);
  const [navbarPresets, setNavbarPresets] = useState<NavbarPreset[]>([
    { id: 'default', name: 'Navbar Utama', config: { showAnnouncement: false, announcementText: '', links: [] } },
  ]);
  const [navbarId, setNavbarId] = useState('default');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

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
      .catch(() => {});

    fetch('/api/v1/storefront/config')
      .then((r) => r.json())
      .then((res) => {
        if (res?.data?.theme) setTheme(res.data.theme);
      })
      .catch(() => {});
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
          setIsPublished(res.data.is_published ?? true);
          setNavbarId(res.data.navbar_id || 'default');
        }
        setIsDirty(false);
      })
      .catch(() => {});
  }, [slug]);

  const switchPage = (targetSlug: string) => {
    if (targetSlug === slug) return;
    if (isDirty || !isPublished) {
      setPendingSwitchSlug(targetSlug);
      return;
    }
    setErrorMsg('');
    setStatusMsg('');
    setSlug(targetSlug);
  };

  const addSection = (type: SectionType, insertAt?: number) => {
    const item = createDefaultSection(type);
    setSections((prev) => {
      if (insertAt === undefined) return [...prev, item];
      const next = [...prev];
      next.splice(insertAt, 0, item);
      return next;
    });
    setSelectedId(item.id);
    setIsDirty(true);
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    setSections(next);
    setIsDirty(true);
  };

  const handleDropOnBlock = (targetIndex: number) => {
    if (draggedType) {
      addSection(draggedType, targetIndex);
      setDraggedType(null);
      return;
    }
    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      const next = [...sections];
      const [moved] = next.splice(draggedIndex, 1);
      next.splice(targetIndex, 0, moved);
      setSections(next);
      setIsDirty(true);
    }
    setDraggedIndex(null);
  };

  const handleDropOnCanvas = () => {
    if (draggedType) {
      addSection(draggedType);
      setDraggedType(null);
    }
    setDraggedIndex(null);
  };

  const removeSection = (id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(null);
    setIsDirty(true);
  };

  const selected = sections.find((s) => s.id === selectedId) || null;

  const updateSelected = (updater: (s: PageSection) => PageSection) => {
    if (!selectedId) return;
    setSections((prev) => prev.map((s) => (s.id === selectedId ? updater(s) : s)));
    setIsDirty(true);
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
    const clean = newPageSlug.trim().toLowerCase().replace(/^\/+|\/+$/g, '').replace(/\s+/g, '-');
    if (!clean) return;
    if (isReservedSlug(clean)) {
      setErrorMsg(`Slug "${clean}" adalah route sistem (seperti dashboard/admin) dan dilarang dibuat atau diedit oleh CMS.`);
      return;
    }
    const token = localStorage.getItem('noora_token') || '';
    const initialSections: PageSection[] = [{ id: String(Date.now()), type: 'Heading', text: `Halaman ${clean}` }];
    const res = await fetch(`/api/v1/pages/${clean}`, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ title: clean, sections_json: JSON.stringify(initialSections), is_published: true }),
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

  const savePage = async (publish: boolean): Promise<boolean> => {
    const cleanSlug = slug.trim().replace(/^\/+|\/+$/g, '') || 'home';
    if (isReservedSlug(cleanSlug)) {
      setErrorMsg(`Slug "${cleanSlug}" adalah route sistem (reserved) dan dilarang dikelola oleh CMS.`);
      return false;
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
            navbar_id: navbarId,
            is_published: publish,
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
        setIsDirty(false);
        setIsPublished(publish);
        loadPagesList();
        setStatusMsg(
          publish
            ? `Halaman "/${cleanSlug === 'home' ? '' : cleanSlug}" berhasil di-publish!`
            : `Halaman "/${cleanSlug === 'home' ? '' : cleanSlug}" tersimpan sebagai Draft.`
        );
        return true;
      }
      setErrorMsg(json?.message || 'Gagal menyimpan');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const canvasWidth =
    viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-2xl' : 'w-full';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h2 className="text-lg font-bold">Page Builder ({slug === 'home' ? '/' : `/${slug}`})</h2>
            <p className="text-xs text-zinc-500">Drag & drop komponen ke kanvas untuk menyusun halaman website.</p>
          </div>
          {saving ? (
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              Menyimpan...
            </span>
          ) : isDirty ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              Belum Disimpan (Pending)
            </span>
          ) : isPublished ? (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
              Tersimpan · Published
            </span>
          ) : (
            <span className="rounded-full bg-zinc-200 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700">
              Tersimpan · Draft
            </span>
          )}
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
                className={`rounded-md p-1.5 ${
                  viewport === vp ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => savePage(false)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Simpan Halaman
          </button>
          <button
            type="button"
            onClick={() => savePage(true)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
          >
            <Globe className="h-4 w-4" />
            Publish
          </button>
        </div>
      </div>

      {errorMsg && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{errorMsg}</div>}
      {statusMsg && <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">{statusMsg}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {pages.map((p) => (
            <div key={p.slug} className="inline-flex items-center">
              <button
                type="button"
                onClick={() => switchPage(p.slug)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  slug === p.slug ? 'bg-zinc-900 text-white' : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {p.slug === 'home' ? '/ (Home)' : `/${p.slug}`}
              </button>
              {p.slug !== 'home' && (
                <button
                  type="button"
                  onClick={() => setPendingDeleteSlug(p.slug)}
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

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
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
        <div className="flex items-center gap-2 border-l border-zinc-200 pl-3">
          <label className="text-xs font-semibold text-zinc-700">Navbar Halaman Ini:</label>
          <select
            value={navbarId}
            onChange={(e) => {
              setNavbarId(e.target.value);
              setIsDirty(true);
            }}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium"
          >
            {navbarPresets.map((np) => (
              <option key={np.id} value={np.id}>
                {np.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <NavbarEditor theme={theme} onPresetsChange={setNavbarPresets} />

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Pane: Draggable Component Palette with Icons */}
        <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 lg:col-span-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Komponen (Drag / Klik)</p>
          <div className="grid grid-cols-1 gap-1.5">
            {PALETTE_ITEMS.map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                type="button"
                draggable
                onDragStart={() => {
                  setDraggedType(type);
                  setDraggedIndex(null);
                }}
                onDragEnd={() => setDraggedType(null)}
                onClick={() => addSection(type)}
                className="flex w-full cursor-grab items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-xs font-medium hover:bg-zinc-100 active:cursor-grabbing"
              >
                <span className="inline-flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 text-zinc-600" />
                  <span>{label}</span>
                </span>
                <GripVertical className="h-3.5 w-3.5 text-zinc-300" />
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

        {/* Center Pane: Drag & Drop Live Preview Canvas */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnCanvas}
          className="rounded-xl border border-zinc-200 bg-zinc-100 p-4 lg:col-span-6"
        >
          <div
            className={`mx-auto min-h-[420px] rounded-xl border border-zinc-200 p-6 shadow-xs transition-all space-y-3 ${canvasWidth}`}
            style={{ backgroundColor: theme.surface_color, color: theme.text_color }}
          >
            {sections.length === 0 ? (
              <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-zinc-300 text-center text-xs text-zinc-400">
                Seret (drag) atau klik komponen di panel kiri ke sini.
              </div>
            ) : (
              sections.map((s, idx) => {
                const isSelected = s.id === selectedId;
                return (
                  <div
                    key={s.id}
                    draggable
                    onDragStart={(e) => {
                      e.stopPropagation();
                      setDraggedIndex(idx);
                      setDraggedType(null);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDropOnBlock(idx);
                    }}
                    onClick={() => setSelectedId(s.id)}
                    className={`group relative cursor-grab rounded-lg p-2 transition-all active:cursor-grabbing ${
                      isSelected ? 'ring-2 ring-zinc-900 bg-zinc-50/40' : 'hover:ring-1 hover:ring-zinc-300'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between text-[10px] text-zinc-400">
                      <span className="inline-flex items-center gap-1 font-semibold uppercase">
                        <GripVertical className="h-3 w-3" />
                        {s.type}
                      </span>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button type="button" onClick={() => moveSection(idx, -1)} className="rounded p-0.5 hover:bg-zinc-200 text-zinc-600" title="Naik">
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button type="button" onClick={() => moveSection(idx, 1)} className="rounded p-0.5 hover:bg-zinc-200 text-zinc-600" title="Turun">
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button type="button" onClick={() => removeSection(s.id)} className="rounded p-0.5 hover:bg-red-100 text-red-500" title="Hapus">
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
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, headline: e.target.value } }))}
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Subheadline</label>
                      <textarea
                        rows={2}
                        value={selected.props?.subheadline || ''}
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, subheadline: e.target.value } }))}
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
                            props: { ...s.props, cta: { ...s.props?.cta, label: e.target.value, href: s.props?.cta?.href || '/katalog' } },
                          }))
                        }
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                  </>
                ) : selected.type === 'Image' ? (
                  <>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">URL Gambar</label>
                      <input
                        value={selected.props?.url || ''}
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, url: e.target.value } }))}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Alt Text</label>
                      <input
                        value={selected.props?.alt || ''}
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, alt: e.target.value } }))}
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
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, title: e.target.value } }))}
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Kategori</label>
                      <input
                        value={selected.props?.category_slug || 'semua'}
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, category_slug: e.target.value } }))}
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                  </>
                ) : selected.type === 'FAQ' ? (
                  <>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Pertanyaan</label>
                      <input
                        value={selected.props?.question || ''}
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, question: e.target.value } }))}
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Jawaban</label>
                      <textarea
                        rows={3}
                        value={selected.props?.answer || ''}
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, answer: e.target.value } }))}
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                  </>
                ) : selected.type === 'Testimonial' ? (
                  <>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Kutipan</label>
                      <textarea
                        rows={2}
                        value={selected.props?.quote || ''}
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, quote: e.target.value } }))}
                        className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-medium text-zinc-700">Nama Pelanggan</label>
                      <input
                        value={selected.props?.author || ''}
                        onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, author: e.target.value } }))}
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
                      onChange={(e) => updateSelected((s) => ({ ...s, props: { ...s.props, content_text: e.target.value } }))}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                    />
                  </div>
                ) : selected.type === 'Divider' ? (
                  <p className="text-zinc-400">Garis pemisah horizontal tidak memiliki properti teks.</p>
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

      {pendingDeleteSlug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-zinc-900">Hapus Halaman?</h3>
            <p className="text-xs text-zinc-600">
              Apakah kamu yakin ingin menghapus halaman <strong>/{pendingDeleteSlug}</strong>? Tindakan ini tidak
              dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteSlug(null)}
                className="rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = pendingDeleteSlug;
                  setPendingDeleteSlug(null);
                  await deletePage(target);
                }}
                className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingSwitchSlug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-zinc-900">Halaman Belum Di-publish</h3>
            <p className="text-xs text-zinc-600">
              {isDirty
                ? 'Perubahan pada halaman ini belum disimpan & di-publish.'
                : 'Halaman ini masih berstatus Draft.'}{' '}
              Apakah ingin mem-publish halaman ini sekalian sebelum pindah ke{' '}
              <strong>/{pendingSwitchSlug === 'home' ? '' : pendingSwitchSlug}</strong>?
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingSwitchSlug(null)}
                className="rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pendingSwitchSlug;
                  setPendingSwitchSlug(null);
                  setIsDirty(false);
                  setErrorMsg('');
                  setStatusMsg('');
                  setSlug(target);
                }}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
              >
                Nanti Saja
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = pendingSwitchSlug;
                  const ok = await savePage(true);
                  if (ok) {
                    setPendingSwitchSlug(null);
                    setSlug(target);
                  }
                }}
                className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Publish Sekalian
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
