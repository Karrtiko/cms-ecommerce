import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import type { PageSection, SectionType } from './types';

const SECTION_TYPES: SectionType[] = ['Heading', 'Paragraph', 'Button', 'Promo Box'];
const RESERVED_SLUGS = ['admin', 'api', 'login', 'logout', 'register'];

function isReservedSlug(slug: string): boolean {
  const normalized = slug.trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  return RESERVED_SLUGS.some((r) => normalized === r || normalized.startsWith(`${r}/`));
}

export function PageManager() {
  const [slug, setSlug] = useState('home');
  const [sections, setSections] = useState<PageSection[]>([
    { id: '1', type: 'Heading', text: 'Koleksi Terbaru Brand Anda' },
    { id: '2', type: 'Paragraph', text: 'Temukan produk pilihan dengan kualitas terbaik.' },
    { id: '3', type: 'Button', text: 'Lihat Katalog' },
  ]);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const cleanSlug = slug.trim().replace(/^\/+|\/+$/g, '') || 'home';
    fetch(`/api/v1/pages/${cleanSlug}`)
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res?.data?.sections_json) {
          const parsed = JSON.parse(res.data.sections_json);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSections(parsed);
          }
        }
      })
      .catch(() => {});
  }, [slug]);

  const addSection = (type: SectionType) => {
    setSections((prev) => [...prev, { id: String(Date.now()), type, text: `${type} Baru` }]);
  };

  const updateText = (id: string, text: string) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, text } : s)));
  };

  const removeSection = (id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
  };

  const savePage = async () => {
    const cleanSlug = slug.trim().replace(/^\/+|\/+$/g, '') || 'home';
    if (isReservedSlug(cleanSlug)) {
      setStatusMsg(`Slug "${cleanSlug}" adalah route sistem (reserved) dan dilarang dikelola oleh CMS.`);
      return;
    }
    setSaving(true);
    setStatusMsg('');
    const token = localStorage.getItem('noora_token') || '';
    try {
      const res = await fetch(`/api/v1/pages/${cleanSlug}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: cleanSlug === 'home' ? 'Beranda' : cleanSlug,
          sections_json: JSON.stringify(sections),
          is_published: true,
        }),
      });
      const json = await res.json();
      setStatusMsg(json?.success ? 'Halaman disimpan ke database (JSON)!' : json?.message || 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Kelola Halaman Website</h2>
          <p className="text-xs text-slate-500">Struktur halaman disimpan sebagai JSON ke database SQLite.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="Slug (misal: home, promo)"
            className="rounded-lg border bg-white px-3 py-2 text-xs"
          />
          <button
            onClick={savePage}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Menyimpan...' : 'Simpan Halaman'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">{statusMsg}</div>
      )}

      <div className="flex flex-wrap gap-2">
        {SECTION_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => addSection(type)}
            className="inline-flex items-center gap-1 rounded-lg border bg-white px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            {type}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {sections.map((s) => (
          <div key={s.id} className="flex items-center gap-3 rounded-xl border bg-white p-3">
            <span className="w-24 shrink-0 rounded bg-slate-100 px-2 py-1 text-center text-xs font-semibold text-slate-600">
              {s.type}
            </span>
            <input
              value={s.text}
              onChange={(e) => updateText(s.id, e.target.value)}
              className="flex-1 rounded-lg border px-3 py-1.5 text-sm"
            />
            <button
              onClick={() => removeSection(s.id)}
              className="rounded p-1.5 text-red-500 hover:bg-red-50"
              title="Hapus blok"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
