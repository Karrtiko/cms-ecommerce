import type { ReactNode } from 'react';
import type { PageSection, StoreTheme } from './types';

type ComponentRenderer = (section: PageSection, theme: StoreTheme) => ReactNode;

const REGISTRY: Record<string, ComponentRenderer> = {
  Heading: (s) => (
    <h1 className="max-w-2xl text-4xl font-bold leading-tight md:text-5xl">{s.text || s.props?.text}</h1>
  ),
  Paragraph: (s) => (
    <p className="max-w-xl text-base opacity-80">{s.text || s.props?.text}</p>
  ),
  Button: (s, theme) => (
    <a
      href={s.props?.href || '/katalog'}
      className="inline-block rounded-lg px-6 py-3 text-sm font-semibold text-white"
      style={{ backgroundColor: theme.primary_color }}
    >
      {s.text || s.props?.label}
    </a>
  ),
  'Promo Box': (s, theme) => (
    <div
      className="rounded-xl p-4 text-sm font-semibold text-white"
      style={{ backgroundColor: theme.accent_color }}
    >
      {s.text || s.props?.text}
    </div>
  ),
  HeroBanner: (s, theme) => (
    <div className="space-y-4 py-4">
      <h1 className="max-w-2xl text-4xl font-bold leading-tight md:text-5xl">
        {s.props?.headline || s.text || 'Koleksi Terbaru'}
      </h1>
      {s.props?.subheadline && <p className="max-w-xl text-base opacity-80">{s.props.subheadline}</p>}
      {s.props?.cta?.label && (
        <a
          href={s.props.cta.href || '/katalog'}
          className="inline-block rounded-lg px-6 py-3 text-sm font-semibold text-white"
          style={{ backgroundColor: theme.primary_color }}
        >
          {s.props.cta.label}
        </a>
      )}
    </div>
  ),
  ProductGrid: (s) => (
    <div className="py-2">
      <h2 className="mb-3 text-xl font-bold">{s.props?.title || s.text || 'Produk Pilihan'}</h2>
      <p className="text-xs opacity-70">
        Menampilkan produk kategori: {s.props?.category_slug || 'semua'} (limit {s.props?.limit || 8})
      </p>
    </div>
  ),
  RichText: (s) => (
    <div className="prose max-w-none text-sm opacity-90">{s.props?.content_text || s.text}</div>
  ),
};

export function renderCmsSection(section: PageSection, theme: StoreTheme): ReactNode {
  const renderer = REGISTRY[section.type];
  if (!renderer) {
    return null;
  }
  return <div key={section.id}>{renderer(section, theme)}</div>;
}
