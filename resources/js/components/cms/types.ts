export type SectionType =
  | 'HeroBanner'
  | 'Heading'
  | 'Paragraph'
  | 'Button'
  | 'Image'
  | 'Badge'
  | 'Divider'
  | 'Promo Box'
  | 'ProductGrid'
  | 'FAQ'
  | 'Testimonial'
  | 'RichText';

export interface PageSection {
  id: string;
  type: SectionType;
  text?: string;
  props?: Record<string, any>;
}

export interface ProductItem {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface StoreTheme {
  primary_color: string;
  accent_color: string;
  bg_color: string;
  surface_color: string;
  text_color: string;
  font_pair: string;
}

export interface NavbarLink {
  id: string;
  label: string;
  href: string;
}

export type BrandDisplayMode = 'text' | 'icon' | 'both' | 'image' | 'image_text';

export interface NavbarData {
  showAnnouncement: boolean;
  announcementText: string;
  announcementBgColor?: string;
  bgColor?: string;
  textColor?: string;
  brandDisplay?: BrandDisplayMode;
  brandIcon?: string;
  brandLogoUrl?: string;
  links: NavbarLink[];
}

export interface NavbarPreset {
  id: string;
  name: string;
  config: NavbarData;
}

export const DEFAULT_NAVBAR_DATA: NavbarData = {
  showAnnouncement: false,
  announcementText: 'Gratis Ongkir Min. Belanja Rp 150.000',
  brandDisplay: 'text',
  brandIcon: 'store',
  brandLogoUrl: '',
  links: [
    { id: '1', label: 'Beranda', href: '/' },
    { id: '2', label: 'Katalog', href: '/katalog' },
  ],
};

export function parseNavbarPresets(raw?: string): NavbarPreset[] {
  if (!raw || raw === '{}') {
    return [{ id: 'default', name: 'Navbar Utama', config: DEFAULT_NAVBAR_DATA }];
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.presets) && parsed.presets.length > 0) {
      return parsed.presets;
    }
    if (Array.isArray(parsed?.links)) {
      return [{ id: 'default', name: 'Navbar Utama', config: parsed }];
    }
  } catch {
    // ignore invalid json
  }
  return [{ id: 'default', name: 'Navbar Utama', config: DEFAULT_NAVBAR_DATA }];
}
