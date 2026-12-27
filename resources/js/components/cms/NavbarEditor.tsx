import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, PanelTop, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { BRAND_ICONS, NavbarBrand } from './NavbarBrand';
import {
  DEFAULT_NAVBAR_DATA,
  parseNavbarPresets,
  type BrandDisplayMode,
  type NavbarData,
  type NavbarLink,
  type NavbarPreset,
  type StoreTheme,
} from './types';

export function NavbarEditor({
  theme,
  onPresetsChange,
}: {
  theme: StoreTheme;
  onPresetsChange?: (presets: NavbarPreset[]) => void;
}) {
  const [presets, setPresets] = useState<NavbarPreset[]>([
    { id: 'default', name: 'Navbar Utama', config: DEFAULT_NAVBAR_DATA },
  ]);
  const [activeId, setActiveId] = useState('default');
  const [newPresetName, setNewPresetName] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newHref, setNewHref] = useState('');
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch('/api/v1/storefront/config')
      .then((r) => r.json())
      .then((res) => {
        const loaded = parseNavbarPresets(res?.data?.navbar?.config_json);
        setPresets(loaded);
        setActiveId(loaded[0].id);
        onPresetsChange?.(loaded);
      })
      .catch(() => {});
  }, []);

  const currentPreset = presets.find((p) => p.id === activeId) || presets[0];
  const navbar = currentPreset.config;

  const updateCurrentConfig = (updater: (prev: NavbarData) => NavbarData) => {
    setPresets((prev) =>
      prev.map((p) => (p.id === currentPreset.id ? { ...p, config: updater(p.config) } : p))
    );
  };

  const addPreset = () => {
    if (!newPresetName.trim()) return;
    const id = `nav_${Date.now()}`;
    const next: NavbarPreset[] = [
      ...presets,
      { id, name: newPresetName.trim(), config: { ...DEFAULT_NAVBAR_DATA, links: [...DEFAULT_NAVBAR_DATA.links] } },
    ];
    setPresets(next);
    setActiveId(id);
    setNewPresetName('');
    onPresetsChange?.(next);
  };

  const deletePreset = (id: string) => {
    if (presets.length <= 1 || id === 'default') return;
    const next = presets.filter((p) => p.id !== id);
    setPresets(next);
    if (activeId === id) setActiveId(next[0].id);
    onPresetsChange?.(next);
  };

  const addLink = () => {
    if (!newLabel.trim() || !newHref.trim()) return;
    const item: NavbarLink = {
      id: String(Date.now()),
      label: newLabel.trim(),
      href: newHref.trim().startsWith('/') ? newHref.trim() : `/${newHref.trim()}`,
    };
    updateCurrentConfig((prev) => ({ ...prev, links: [...prev.links, item] }));
    setNewLabel('');
    setNewHref('');
  };

  const moveLink = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= navbar.links.length) return;
    const next = [...navbar.links];
    [next[idx], next[target]] = [next[target], next[idx]];
    updateCurrentConfig((prev) => ({ ...prev, links: next }));
  };

  const removeLink = (id: string) => {
    updateCurrentConfig((prev) => ({ ...prev, links: prev.links.filter((l) => l.id !== id) }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = localStorage.getItem('noora_token') || '';
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/v1/media/upload', {
      method: 'POST',
      credentials: 'same-origin',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const json = await res.json();
    if (json?.success && json?.data?.url) {
      updateCurrentConfig((p) => ({ ...p, brandLogoUrl: json.data.url }));
      setMsg('Logo berhasil diupload!');
    } else {
      setMsg(json?.message || 'Gagal upload logo');
    }
  };

  const saveNavbar = async () => {
    setMsg('');
    const token = localStorage.getItem('noora_token') || '';
    const res = await fetch('/api/v1/storefront/config', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ navbar_config_json: JSON.stringify({ presets }) }),
    });
    const json = await res.json();
    if (json?.success) {
      onPresetsChange?.(presets);
      setMsg('Semua preset navbar berhasil disimpan!');
      setOpen(false);
    } else {
      setMsg(json?.message || 'Gagal menyimpan navbar');
    }
  };

  return (
    <>
      <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5">
        <div className="flex items-center gap-2 text-xs">
          <PanelTop className="h-4 w-4 text-zinc-600" />
          <span className="font-semibold text-zinc-800">Kelola Navbar</span>
          <span className="text-zinc-400">({presets.length} pilihan navbar)</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setMsg('');
            setOpen(true);
          }}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
        >
          Kelola & Edit Navbar
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-900">Kelola Pilihan Navbar</h3>
                <p className="text-xs text-zinc-500">Buat beberapa preset navbar berbeda untuk tiap halaman website.</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Preset Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {presets.map((p) => (
                  <div key={p.id} className="inline-flex items-center">
                    <button
                      type="button"
                      onClick={() => setActiveId(p.id)}
                      className={`rounded-lg px-2.5 py-1 font-medium ${
                        currentPreset.id === p.id
                          ? 'bg-zinc-900 text-white'
                          : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
                      }`}
                    >
                      {p.name}
                    </button>
                    {p.id !== 'default' && (
                      <button
                        type="button"
                        onClick={() => deletePreset(p.id)}
                        className="ml-0.5 p-1 text-zinc-400 hover:text-red-500"
                        title="Hapus preset"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <input
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  placeholder="Nama navbar baru..."
                  className="w-36 rounded-lg border border-zinc-200 bg-white px-2 py-1"
                />
                <button
                  type="button"
                  onClick={addPreset}
                  className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2.5 py-1 font-semibold text-white"
                >
                  <Plus className="h-3 w-3" />
                  Tambah
                </button>
              </div>
            </div>

            {/* Live Preview */}
            <div className="overflow-hidden rounded-xl border border-zinc-200">
              {navbar.showAnnouncement && navbar.announcementText && (
                <div
                  className="px-3 py-1.5 text-center text-[11px] font-medium text-white"
                  style={{ backgroundColor: navbar.announcementBgColor || theme.accent_color }}
                >
                  {navbar.announcementText}
                </div>
              )}
              <div
                className="flex items-center justify-between px-4 py-3 text-xs"
                style={{
                  backgroundColor: navbar.bgColor || theme.surface_color,
                  color: navbar.textColor || theme.text_color,
                }}
              >
                <span style={{ color: navbar.textColor || theme.primary_color }}>
                  <NavbarBrand
                    storeName="Brand Store"
                    display={navbar.brandDisplay}
                    iconKey={navbar.brandIcon}
                    logoUrl={navbar.brandLogoUrl}
                    size="sm"
                  />
                </span>
                <div className="flex items-center gap-4">
                  {navbar.links.map((l) => (
                    <span key={l.id}>{l.label}</span>
                  ))}
                  <span
                    className="rounded px-2.5 py-1 text-[11px] font-medium text-white"
                    style={{ backgroundColor: theme.primary_color }}
                  >
                    Account
                  </span>
                </div>
              </div>
            </div>

            {msg && <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{msg}</div>}

            <div className="grid gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs sm:grid-cols-4">
              <div>
                <label className="mb-1 block font-medium text-zinc-700">Background Navbar</label>
                <input
                  type="color"
                  value={navbar.bgColor || theme.surface_color}
                  onChange={(e) => updateCurrentConfig((p) => ({ ...p, bgColor: e.target.value }))}
                  className="h-8 w-full cursor-pointer rounded border border-zinc-200 bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-700">Warna Teks</label>
                <input
                  type="color"
                  value={navbar.textColor || theme.text_color}
                  onChange={(e) => updateCurrentConfig((p) => ({ ...p, textColor: e.target.value }))}
                  className="h-8 w-full cursor-pointer rounded border border-zinc-200 bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-700">Warna Announcement</label>
                <input
                  type="color"
                  value={navbar.announcementBgColor || theme.accent_color}
                  onChange={(e) => updateCurrentConfig((p) => ({ ...p, announcementBgColor: e.target.value }))}
                  className="h-8 w-full cursor-pointer rounded border border-zinc-200 bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-zinc-700">Tampilan Brand</label>
                <select
                  value={navbar.brandDisplay || 'text'}
                  onChange={(e) =>
                    updateCurrentConfig((p) => ({ ...p, brandDisplay: e.target.value as BrandDisplayMode }))
                  }
                  className="h-8 w-full rounded border border-zinc-200 bg-white px-2"
                >
                  <option value="text">Nama Brand</option>
                  <option value="icon">Icon Saja</option>
                  <option value="both">Icon + Nama</option>
                  <option value="image">Image Logo Saja</option>
                  <option value="image_text">Image Logo + Nama</option>
                </select>
              </div>
            </div>

            {(navbar.brandDisplay === 'icon' || navbar.brandDisplay === 'both') && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-xs">
                <span className="font-medium text-zinc-700">Pilih Icon:</span>
                {Object.entries(BRAND_ICONS).map(([key, { label, icon: Icon }]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => updateCurrentConfig((p) => ({ ...p, brandIcon: key }))}
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 ${
                      (navbar.brandIcon || 'store') === key
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}

            {(navbar.brandDisplay === 'image' || navbar.brandDisplay === 'image_text') && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-xs">
                <span className="font-medium text-zinc-700">Logo Image:</span>
                <input
                  value={navbar.brandLogoUrl || ''}
                  onChange={(e) => updateCurrentConfig((p) => ({ ...p, brandLogoUrl: e.target.value }))}
                  placeholder="URL gambar logo atau upload..."
                  className="flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 font-medium hover:bg-zinc-100">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5">
                <label className="inline-flex items-center gap-1.5 font-medium text-zinc-700">
                  <input
                    type="checkbox"
                    checked={navbar.showAnnouncement}
                    onChange={(e) => updateCurrentConfig((p) => ({ ...p, showAnnouncement: e.target.checked }))}
                  />
                  Announcement Bar:
                </label>
                <input
                  value={navbar.announcementText}
                  onChange={(e) => updateCurrentConfig((p) => ({ ...p, announcementText: e.target.value }))}
                  placeholder="Teks pengumuman..."
                  className="flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5"
                />
              </div>

              <div className="space-y-1.5">
                <p className="font-semibold text-zinc-700">Komponen Menu Links:</p>
                {navbar.links.map((l, idx) => (
                  <div key={l.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveLink(idx, -1)}
                      className="rounded border border-zinc-200 p-1 text-zinc-500 hover:bg-zinc-100"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLink(idx, 1)}
                      className="rounded border border-zinc-200 p-1 text-zinc-500 hover:bg-zinc-100"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <input
                      value={l.label}
                      onChange={(e) =>
                        updateCurrentConfig((p) => ({
                          ...p,
                          links: p.links.map((x) => (x.id === l.id ? { ...x, label: e.target.value } : x)),
                        }))
                      }
                      className="w-36 rounded-lg border border-zinc-200 px-2.5 py-1.5"
                    />
                    <input
                      value={l.href}
                      onChange={(e) =>
                        updateCurrentConfig((p) => ({
                          ...p,
                          links: p.links.map((x) => (x.id === l.id ? { ...x, href: e.target.value } : x)),
                        }))
                      }
                      className="flex-1 rounded-lg border border-zinc-200 px-2.5 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => removeLink(l.id)}
                      className="rounded p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                <div className="flex items-center gap-1.5 pt-2">
                  <input
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Label (misal: Promo)"
                    className="w-40 rounded-lg border border-zinc-200 px-2.5 py-1.5"
                  />
                  <input
                    value={newHref}
                    onChange={(e) => setNewHref(e.target.value)}
                    placeholder="URL (misal: /promo)"
                    className="flex-1 rounded-lg border border-zinc-200 px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={addLink}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-semibold hover:bg-zinc-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-zinc-100 pt-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={saveNavbar}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                <Save className="h-3.5 w-3.5" />
                Simpan Navbar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
